import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Liste des rôles valides
const VALID_ROLES = [
  'Commercial',
  'Délégué',
  'Reception',
  'Logistique',
  'Gérant',
  'Admin',
  'Responsable'
];

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { name, email, password, role, assignedCities, assignedClientTypes } = await req.json();
    
    // Validations des champs requis
    if (!name || !email || !password || !role) {
      return new Response(
        JSON.stringify({ error: 'Les champs name, email, password et role sont requis' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validation du nom
    if (name.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Le nom ne peut pas être vide' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validation du mot de passe
    if (password.length < 6) {
      return new Response(
        JSON.stringify({ error: 'Le mot de passe doit contenir au moins 6 caractères' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validation du rôle
    if (!VALID_ROLES.includes(role)) {
      return new Response(
        JSON.stringify({ 
          error: `Le rôle doit être l'un des suivants: ${VALID_ROLES.join(', ')}` 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validation de l'email (format basique)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ error: 'Format d\'email invalide' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }
    
    // Créer un client Supabase avec les privilèges admin
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );
    
    // Créer l'utilisateur dans auth.users
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true, // Auto-confirmer l'email
    });
    
    if (authError) {
      console.error('Erreur création auth user:', authError);
      
      // Message d'erreur spécifique pour email déjà utilisé
      if (authError.message.includes('already registered')) {
        return new Response(
          JSON.stringify({ error: 'Cet email est déjà utilisé' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
      
      return new Response(
        JSON.stringify({ error: authError.message }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (!authData.user) {
      return new Response(
        JSON.stringify({ error: 'Impossible de créer l\'utilisateur' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }
    
    // Créer le profil dans public.profiles
    const profileData: any = {
      id: authData.user.id,
      name: name.trim(),
      role: role,
    };

    // Ajouter les champs optionnels s'ils sont fournis
    if (assignedCities && Array.isArray(assignedCities)) {
      profileData.assigned_cities = assignedCities;
    }

    if (assignedClientTypes && Array.isArray(assignedClientTypes)) {
      profileData.assigned_client_types = assignedClientTypes;
    }

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert(profileData);
    
    if (profileError) {
      console.error('Erreur création profil:', profileError);
      
      // Si la création du profil échoue, supprimer l'utilisateur auth créé
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      
      return new Response(
        JSON.stringify({ error: 'Erreur lors de la création du profil utilisateur' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }
    
    // Succès
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Utilisateur "${name}" créé avec succès`,
        user: {
          id: authData.user.id,
          email: authData.user.email,
          name: name,
          role: role
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error) {
    console.error('Erreur serveur:', error);
    return new Response(
      JSON.stringify({ error: 'Erreur interne du serveur' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
