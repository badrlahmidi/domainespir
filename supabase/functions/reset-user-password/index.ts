/**
 * Edge Function: reset-user-password
 *
 * Réinitialise le mot de passe d'un utilisateur existant.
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

serve(async req => {
  const corsHeaders = getCorsHeaders(req);

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // Obtenir l'IP pour le rate limiting et l'audit
  const clientIP = getClientIP(req);

  // =============================================
  // 1. RATE LIMITING (plus strict pour les mots de passe)
  // =============================================
  const rateLimit = checkRateLimit(`reset-password:${clientIP}`, 5, 60); // 5 requêtes/minute

  if (!rateLimit.allowed) {
    logAuditEvent({
      timestamp: new Date().toISOString(),
      action: 'RESET_PASSWORD_RATE_LIMITED',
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
      action: 'RESET_PASSWORD_AUTH_FAILED',
      ip: clientIP,
      success: false,
      details: { error: authResult.error },
    });

    return errorResponse(authResult.error!, authResult.status!, req);
  }

  try {
    const { userId, newPassword } = await req.json();

    // =============================================
    // 3. VALIDATIONS DES CHAMPS REQUIS
    // =============================================

    if (!userId || !newPassword) {
      return errorResponse('userId et newPassword sont requis', 400, req);
    }

    // Validation du format UUID pour userId
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(userId)) {
      return errorResponse('Format userId invalide', 400, req);
    }

    // =============================================
    // 4. VALIDATION DU MOT DE PASSE (RENFORCÉE)
    // =============================================
    const passwordValidation = validatePassword(newPassword);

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
    // 5. VÉRIFICATION QUE L'UTILISATEUR CIBLE EXISTE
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

    // Vérifier que l'utilisateur existe et récupérer ses infos pour l'audit
    const { data: targetProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id, name, role')
      .eq('id', userId)
      .single();

    if (profileError || !targetProfile) {
      logAuditEvent({
        timestamp: new Date().toISOString(),
        action: 'RESET_PASSWORD_USER_NOT_FOUND',
        userId: authResult.userId,
        userRole: authResult.userRole,
        targetId: userId,
        ip: clientIP,
        success: false,
      });

      return errorResponse('Utilisateur introuvable', 404, req);
    }

    // =============================================
    // 6. EMPÊCHER LA MODIFICATION DU MOT DE PASSE D'UN ADMIN PAR UN AUTRE ADMIN
    // (Sécurité supplémentaire - un Admin ne peut modifier que les non-Admin)
    // Commenté car peut être trop restrictif selon les besoins
    // =============================================
    /*
    if (targetProfile.role === 'Admin' && targetProfile.id !== authResult.userId) {
      logAuditEvent({
        timestamp: new Date().toISOString(),
        action: 'RESET_PASSWORD_ADMIN_PROTECTED',
        userId: authResult.userId,
        userRole: authResult.userRole,
        targetId: userId,
        ip: clientIP,
        success: false,
      });

      return errorResponse(
        'Vous ne pouvez pas modifier le mot de passe d\'un autre administrateur',
        403,
        req
      );
    }
    */

    // =============================================
    // 7. MISE À JOUR DU MOT DE PASSE
    // =============================================

    const { error: updateError } =
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: newPassword,
      });

    if (updateError) {
      console.error('Erreur Supabase:', updateError);

      logAuditEvent({
        timestamp: new Date().toISOString(),
        action: 'RESET_PASSWORD_UPDATE_FAILED',
        userId: authResult.userId,
        userRole: authResult.userRole,
        targetId: userId,
        ip: clientIP,
        success: false,
        details: { error: updateError.message },
      });

      return errorResponse(updateError.message, 400, req);
    }

    // =============================================
    // 8. SUCCÈS - LOG ET RÉPONSE
    // =============================================

    logAuditEvent({
      timestamp: new Date().toISOString(),
      action: 'RESET_PASSWORD_SUCCESS',
      userId: authResult.userId,
      userRole: authResult.userRole,
      targetId: userId,
      ip: clientIP,
      success: true,
      details: {
        targetUserName: targetProfile.name,
        targetUserRole: targetProfile.role,
      },
    });

    return successResponse(
      {
        message: `Mot de passe de "${targetProfile.name}" modifié avec succès`,
      },
      req
    );
  } catch (error) {
    console.error('Erreur serveur:', error);

    logAuditEvent({
      timestamp: new Date().toISOString(),
      action: 'RESET_PASSWORD_SERVER_ERROR',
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
