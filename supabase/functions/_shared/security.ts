/**
 * Shared Security Utilities for Edge Functions
 *
 * Ces utilitaires fournissent:
 * - Validation des tokens d'authentification
 * - Vérification des rôles Admin
 * - Validation robuste des mots de passe
 * - Rate limiting basique
 * - Configuration CORS sécurisée
 */

import {
  createClient,
  SupabaseClient,
} from 'https://esm.sh/@supabase/supabase-js@2';

// ============================================
// CORS Configuration
// ============================================

/**
 * Domaines autorisés pour CORS
 * Configurables via variable d'environnement ALLOWED_ORIGINS
 * Format: "https://domain1.com,https://domain2.com"
 */
function getAllowedOrigins(): string[] {
  // Récupérer depuis l'environnement si disponible
  const envOrigins = Deno.env.get('ALLOWED_ORIGINS');

  if (envOrigins) {
    return envOrigins
      .split(',')
      .map(o => o.trim())
      .filter(Boolean);
  }

  // Valeurs par défaut (à personnaliser pour votre déploiement)
  return [
    // Production
    'https://domaine-spiruline.netlify.app',
    // Development
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
  ];
}

const ALLOWED_ORIGINS = getAllowedOrigins();

/**
 * Génère les headers CORS en fonction de l'origine de la requête
 */
export function getCorsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin') || '';

  // Vérifier si l'origine est autorisée
  const isAllowed = ALLOWED_ORIGINS.some(
    allowed =>
      origin === allowed ||
      // Permettre les sous-domaines netlify en dev
      (allowed.includes('netlify.app') && origin.endsWith('.netlify.app'))
  );

  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400', // 24 heures
  };
}

// ============================================
// Authentication & Authorization
// ============================================

export interface AuthResult {
  success: boolean;
  userId?: string;
  userRole?: string;
  error?: string;
  status?: number;
}

/**
 * Vérifie l'authentification et le rôle Admin de l'utilisateur
 *
 * @param request - La requête HTTP
 * @param requiredRoles - Les rôles autorisés (par défaut: ['Admin'])
 * @returns AuthResult avec les infos utilisateur ou l'erreur
 */
export async function verifyAdminAuth(
  request: Request,
  requiredRoles: string[] = ['Admin']
): Promise<AuthResult> {
  // 1. Vérifier la présence du header Authorization
  const authHeader = request.headers.get('Authorization');

  if (!authHeader) {
    return {
      success: false,
      error: "Token d'authentification manquant",
      status: 401,
    };
  }

  // 2. Extraire le token
  const token = authHeader.replace('Bearer ', '');

  if (!token || token === authHeader) {
    return {
      success: false,
      error: 'Format de token invalide',
      status: 401,
    };
  }

  // 3. Créer un client Supabase pour vérifier le token
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Variables d'environnement Supabase manquantes");
    return {
      success: false,
      error: 'Configuration serveur invalide',
      status: 500,
    };
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: { Authorization: authHeader },
    },
  });

  // 4. Vérifier le token et obtenir l'utilisateur
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.error('Erreur vérification token:', authError?.message);
    return {
      success: false,
      error: 'Token invalide ou expiré',
      status: 401,
    };
  }

  // 5. Récupérer le profil et le rôle de l'utilisateur
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    console.error('Erreur récupération profil:', profileError?.message);
    return {
      success: false,
      error: 'Profil utilisateur introuvable',
      status: 403,
    };
  }

  // 6. Vérifier que l'utilisateur a un rôle autorisé
  if (!requiredRoles.includes(profile.role)) {
    console.warn(
      `Tentative d'accès non autorisé: user=${user.id}, role=${profile.role}`
    );
    return {
      success: false,
      error: `Accès refusé. Rôle requis: ${requiredRoles.join(' ou ')}`,
      status: 403,
    };
  }

  // 7. Succès
  return {
    success: true,
    userId: user.id,
    userRole: profile.role,
  };
}

// ============================================
// Password Validation
// ============================================

export interface PasswordValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Valide un mot de passe selon les critères de sécurité
 *
 * Critères:
 * - Minimum 12 caractères
 * - Au moins une majuscule
 * - Au moins une minuscule
 * - Au moins un chiffre
 * - Au moins un caractère spécial
 */
export function validatePassword(password: string): PasswordValidationResult {
  const errors: string[] = [];

  if (!password) {
    return {
      valid: false,
      errors: ['Le mot de passe est requis'],
    };
  }

  if (password.length < 12) {
    errors.push('Le mot de passe doit contenir au moins 12 caractères');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une majuscule');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une minuscule');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins un chiffre');
  }

  if (!/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/.test(password)) {
    errors.push(
      'Le mot de passe doit contenir au moins un caractère spécial (!@#$%^&*...)'
    );
  }

  // Vérifier les mots de passe courants (liste basique)
  const commonPasswords = [
    'password123!A',
    'Password123!',
    'Admin123456!',
    'Azerty123456!',
    'Qwerty123456!',
  ];

  if (
    commonPasswords.some(common =>
      password.toLowerCase().includes(common.toLowerCase().slice(0, 8))
    )
  ) {
    errors.push('Le mot de passe est trop courant');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// ============================================
// Rate Limiting
// ============================================

// Store en mémoire pour le rate limiting (reset au redémarrage de la fonction)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetIn: number; // secondes
}

/**
 * Vérifie le rate limiting pour une requête
 *
 * @param identifier - Identifiant unique (IP, userId, etc.)
 * @param maxRequests - Nombre maximum de requêtes autorisées
 * @param windowSeconds - Durée de la fenêtre en secondes
 */
export function checkRateLimit(
  identifier: string,
  maxRequests: number = 10,
  windowSeconds: number = 60
): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const record = rateLimitStore.get(identifier);

  // Nettoyer les entrées expirées (limiter la taille du store)
  if (rateLimitStore.size > 1000) {
    for (const [key, value] of rateLimitStore) {
      if (now > value.resetTime) {
        rateLimitStore.delete(key);
      }
    }
  }

  // Nouvelle entrée ou fenêtre expirée
  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + windowMs,
    });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetIn: windowSeconds,
    };
  }

  // Vérifier si la limite est atteinte
  if (record.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetIn: Math.ceil((record.resetTime - now) / 1000),
    };
  }

  // Incrémenter le compteur
  record.count++;

  return {
    allowed: true,
    remaining: maxRequests - record.count,
    resetIn: Math.ceil((record.resetTime - now) / 1000),
  };
}

/**
 * Obtient l'IP de la requête (avec support proxy)
 */
export function getClientIP(request: Request): string {
  // Essayer les headers de proxy courants
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  const realIP = request.headers.get('x-real-ip');
  if (realIP) {
    return realIP;
  }

  // Fallback
  return 'unknown';
}

// ============================================
// Response Helpers
// ============================================

/**
 * Crée une réponse JSON avec les headers CORS
 */
export function jsonResponse(
  data: Record<string, unknown>,
  status: number,
  request: Request
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...getCorsHeaders(request),
      'Content-Type': 'application/json',
    },
  });
}

/**
 * Crée une réponse d'erreur standardisée
 */
export function errorResponse(
  error: string,
  status: number,
  request: Request
): Response {
  return jsonResponse({ error }, status, request);
}

/**
 * Crée une réponse de succès standardisée
 */
export function successResponse(
  data: Record<string, unknown>,
  request: Request
): Response {
  return jsonResponse({ success: true, ...data }, 200, request);
}

// ============================================
// Audit Logging
// ============================================

export interface AuditLogEntry {
  timestamp: string;
  action: string;
  userId?: string;
  userRole?: string;
  targetId?: string;
  ip: string;
  success: boolean;
  details?: Record<string, unknown>;
}

/**
 * Log une action pour l'audit trail
 * En production, envoyer vers un service de logging externe
 */
export function logAuditEvent(entry: AuditLogEntry): void {
  const logEntry = {
    ...entry,
    timestamp: entry.timestamp || new Date().toISOString(),
  };

  // En production, envoyer vers un service externe (Datadog, Sentry, etc.)
  // Pour l'instant, log console structuré
  console.log('[AUDIT]', JSON.stringify(logEntry));
}
