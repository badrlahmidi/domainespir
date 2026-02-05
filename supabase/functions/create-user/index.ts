/**
 * Edge Function: create-user
 *
 * Crée un nouvel utilisateur avec un profil associé.
 *
 * SÉCURITÉ:
 * - Requiert authentification Admin
 * - Validation robuste du mot de passe
 * - Rate limiting
 * - CORS restreint
 * - Audit logging
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  getCorsHeaders,
  verifyAdminAuth,
  validatePassword,
  checkRateLimit,
  getClientIP,
  jsonResponse,
  errorResponse,
  successResponse,
  logAuditEvent,
} from '../_shared/security.ts';

// Liste des rôles valides
const VALID_ROLES = [
  'Commercial',
  'Délégué',
  'Reception',
  'Logistique',
  'Gérant',
  'Admin',
  'Responsable',
  'Livreur',
  'Validateur',
];

serve(async req => {
  const corsHeaders = getCorsHeaders(req);

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // Obtenir l'IP pour le rate limiting et l'audit
  const clientIP = getClientIP(req);

  // =============================================
  // 1. RATE LIMITING
  // =============================================
  const rateLimit = checkRateLimit(`create-user:${clientIP}`, 10, 60); // 10 requêtes/minute

  if (!rateLimit.allowed) {
    logAuditEvent({
      timestamp: new Date().toISOString(),
      action: 'CREATE_USER_RATE_LIMITED',
      ip: clientIP,
      success: false,
      details: { resetIn: rateLimit.resetIn },
    });

    return errorResponse(
      `Trop de requêtes. Réessayez dans ${rateLimit.resetIn} secondes.`,
      429,
      req
    );
  }

  // =============================================
  // 2. VÉRIFICATION AUTHENTIFICATION ADMIN
  // =============================================
  const authResult = await verifyAdminAuth(req, ['Admin']);

  if (!authResult.success) {
    logAuditEvent({
      timestamp: new Date().toISOString(),
      action: 'CREATE_USER_AUTH_FAILED',
      ip: clientIP,
      success: false,
      details: { error: authResult.error },
    });

    return errorResponse(authResult.error!, authResult.status!, req);
  }

  try {
    const { name, email, password, role, assignedCities, assignedClientTypes } =
      await req.json();

    // =============================================
    // 3. VALIDATIONS DES CHAMPS REQUIS
    // =============================================

    // Champs requis
    if (!name || !email || !password || !role) {
      return errorResponse(
        'Les champs name, email, password et role sont requis',
        400,
        req
      );
    }

    // Validation du nom
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      return errorResponse('Le nom ne peut pas être vide', 400, req);
    }

    if (trimmedName.length > 100) {
      return errorResponse(
        'Le nom ne peut pas dépasser 100 caractères',
        400,
        req
      );
    }

    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return errorResponse("Format d'email invalide", 400, req);
    }

    if (email.length > 255) {
      return errorResponse(
        "L'email ne peut pas dépasser 255 caractères",
        400,
        req
      );
    }

    // Validation du rôle
    if (!VALID_ROLES.includes(role)) {
      return errorResponse(
        `Le rôle doit être l'un des suivants: ${VALID_ROLES.join(', ')}`,
        400,
        req
      );
    }

    // =============================================
    // 4. VALIDATION DU MOT DE PASSE (RENFORCÉE)
    // =============================================
    const passwordValidation = validatePassword(password);

    if (!passwordValidation.valid) {
      return jsonResponse(
        {
          error: 'Mot de passe invalide',
          details: passwordValidation.errors,
        },
        400,
        req
      );
    }

    // =============================================
    // 5. CRÉATION DE L'UTILISATEUR
    // =============================================

    // Créer un client Supabase avec les privilèges admin
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Créer l'utilisateur dans auth.users
    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email: email.toLowerCase().trim(),
        password: password,
        email_confirm: true,
      });

    if (authError) {
      console.error('Erreur création auth user:', authError);

      // Log de l'échec
      logAuditEvent({
        timestamp: new Date().toISOString(),
        action: 'CREATE_USER_AUTH_FAILED',
        userId: authResult.userId,
        userRole: authResult.userRole,
        ip: clientIP,
        success: false,
        details: { email, error: authError.message },
      });

      // Message d'erreur spécifique pour email déjà utilisé
      if (authError.message.includes('already registered')) {
        return errorResponse('Cet email est déjà utilisé', 400, req);
      }

      return errorResponse(authError.message, 400, req);
    }

    if (!authData.user) {
      return errorResponse("Impossible de créer l'utilisateur", 500, req);
    }

    // =============================================
    // 6. CRÉATION DU PROFIL
    // =============================================

    const profileData: Record<string, unknown> = {
      id: authData.user.id,
      name: trimmedName,
      role: role,
      email: authData.user.email ?? email.toLowerCase().trim(),
    };

    // Ajouter les champs optionnels s'ils sont fournis
    if (assignedCities && Array.isArray(assignedCities)) {
      // Sanitize: enlever les valeurs vides et limiter la longueur
      profileData.assigned_cities = assignedCities
        .filter(
          (city: unknown) => typeof city === 'string' && city.trim().length > 0
        )
        .slice(0, 50); // Maximum 50 villes
    }

    if (assignedClientTypes && Array.isArray(assignedClientTypes)) {
      profileData.assigned_client_types = assignedClientTypes
        .filter(
          (type: unknown) => typeof type === 'string' && type.trim().length > 0
        )
        .slice(0, 20); // Maximum 20 types
    }

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert(profileData);

    if (profileError) {
      console.error('Erreur création profil:', profileError);

      // Si la création du profil échoue, supprimer l'utilisateur auth créé
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);

      logAuditEvent({
        timestamp: new Date().toISOString(),
        action: 'CREATE_USER_PROFILE_FAILED',
        userId: authResult.userId,
        userRole: authResult.userRole,
        targetId: authData.user.id,
        ip: clientIP,
        success: false,
        details: { error: profileError.message },
      });

      return errorResponse(
        'Erreur lors de la création du profil utilisateur',
        500,
        req
      );
    }

    // =============================================
    // 7. SUCCÈS - LOG ET RÉPONSE
    // =============================================

    logAuditEvent({
      timestamp: new Date().toISOString(),
      action: 'CREATE_USER_SUCCESS',
      userId: authResult.userId,
      userRole: authResult.userRole,
      targetId: authData.user.id,
      ip: clientIP,
      success: true,
      details: {
        newUserEmail: email,
        newUserRole: role,
        newUserName: trimmedName,
      },
    });

    return successResponse(
      {
        message: `Utilisateur "${trimmedName}" créé avec succès`,
        user: {
          id: authData.user.id,
          email: authData.user.email,
          name: trimmedName,
          role: role,
        },
      },
      req
    );
  } catch (error) {
    console.error('Erreur serveur:', error);

    logAuditEvent({
      timestamp: new Date().toISOString(),
      action: 'CREATE_USER_SERVER_ERROR',
      userId: authResult.userId,
      userRole: authResult.userRole,
      ip: clientIP,
      success: false,
      details: {
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    });

    return errorResponse('Erreur interne du serveur', 500, req);
  }
});
