-- =====================================================
-- RLS sur role_permissions : lecture pour tous les
-- utilisateurs connectés, écriture réservée aux Admins.
-- =====================================================
-- Prérequis : la fonction current_user_is_admin() doit
-- exister (voir fix_profiles_rls_recursion.sql).
-- =====================================================

-- Créer la fonction si elle n'existe pas (pour exécution autonome)
CREATE OR REPLACE FUNCTION public.current_user_is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role::TEXT = 'Admin'
  );
$$;

-- Activer RLS sur la table
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;

-- Supprimer les anciennes politiques si elles existent
DROP POLICY IF EXISTS "role_permissions_select" ON role_permissions;
DROP POLICY IF EXISTS "role_permissions_insert" ON role_permissions;
DROP POLICY IF EXISTS "role_permissions_update" ON role_permissions;

-- Lecture : tout utilisateur authentifié peut lire (nécessaire pour
-- afficher la matrice et pour hasPermission côté app)
CREATE POLICY "role_permissions_select"
  ON role_permissions FOR SELECT TO authenticated
  USING (true);

-- Insertion : réservée aux Admins
CREATE POLICY "role_permissions_insert"
  ON role_permissions FOR INSERT TO authenticated
  WITH CHECK (public.current_user_is_admin());

-- Mise à jour : réservée aux Admins
CREATE POLICY "role_permissions_update"
  ON role_permissions FOR UPDATE TO authenticated
  USING (public.current_user_is_admin())
  WITH CHECK (public.current_user_is_admin());
