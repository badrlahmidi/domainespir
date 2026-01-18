-- =====================================================
-- FIX: Permissions RLS pour table clients dans POS
-- Date: 2026-01-18
-- Problème: Les utilisateurs Commercial ne voient pas 
--           les clients dans le Point de Vente
-- =====================================================

BEGIN;

-- 1️⃣ Vérifier les politiques existantes
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'clients';

-- 2️⃣ Supprimer les anciennes politiques RLS
DROP POLICY IF EXISTS "Enable read for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable delete for Admin and Gérant" ON clients;

-- 3️⃣ Créer des nouvelles politiques RLS plus explicites

-- ✅ LECTURE: Tous les utilisateurs authentifiés peuvent lire TOUS les clients
CREATE POLICY "clients_select_policy" 
ON clients FOR SELECT 
TO authenticated
USING (true);  -- Pas de filtre, tous les clients sont visibles

-- ✅ INSERTION: Tous les utilisateurs authentifiés peuvent ajouter des clients
CREATE POLICY "clients_insert_policy" 
ON clients FOR INSERT 
TO authenticated
WITH CHECK (true);

-- ✅ MODIFICATION: Tous les utilisateurs authentifiés peuvent modifier
CREATE POLICY "clients_update_policy" 
ON clients FOR UPDATE 
TO authenticated
USING (true)
WITH CHECK (true);

-- ✅ SUPPRESSION: Uniquement Admin et Gérant
CREATE POLICY "clients_delete_policy" 
ON clients FOR DELETE 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('Admin', 'Gérant')
  )
);

-- 4️⃣ Vérifier que RLS est activé
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- 5️⃣ Vérifier les rôles Supabase
SELECT 
  rolname,
  rolsuper,
  rolinherit,
  rolcreaterole,
  rolcreatedb,
  rolcanlogin
FROM pg_roles 
WHERE rolname IN ('authenticated', 'anon', 'service_role');

-- 6️⃣ Test de requête (simule une requête depuis l'application)
-- Cette requête doit retourner TOUS les clients
SELECT COUNT(*) as total_clients FROM clients;

-- 7️⃣ Afficher un récapitulatif
DO $$
DECLARE
  client_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO client_count FROM clients;
  
  RAISE NOTICE '==============================================';
  RAISE NOTICE '✅ FIX RLS CLIENTS TERMINÉ!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Nombre total de clients: %', client_count;
  RAISE NOTICE '';
  RAISE NOTICE 'Nouvelles politiques RLS:';
  RAISE NOTICE '  - clients_select_policy: Lecture pour TOUS (authenticated)';
  RAISE NOTICE '  - clients_insert_policy: Insertion pour TOUS';
  RAISE NOTICE '  - clients_update_policy: Modification pour TOUS';
  RAISE NOTICE '  - clients_delete_policy: Suppression Admin/Gérant uniquement';
  RAISE NOTICE '';
  RAISE NOTICE 'Actions à faire:';
  RAISE NOTICE '  1. Déconnecter/reconnecter l\'utilisateur Commercial';
  RAISE NOTICE '  2. Vider le cache du navigateur (Ctrl+Shift+R)';
  RAISE NOTICE '  3. Tester le Point de Vente';
  RAISE NOTICE '==============================================';
END $$;

COMMIT;

-- 8️⃣ INSTRUCTIONS POST-MIGRATION
-- 
-- 📝 Comment exécuter ce script:
-- 1. Ouvrir Supabase Dashboard > SQL Editor
-- 2. Coller ce script complet
-- 3. Exécuter
-- 4. Reconnecter l'utilisateur Commercial dans l'application
-- 5. Recharger la page du Point de Vente (Ctrl+Shift+R)
--
-- 🔍 Débogage supplémentaire:
-- Si le problème persiste, vérifier dans la console navigateur:
-- - Erreurs Supabase (401, 403)
-- - Token d'authentification valide
-- - Requête SQL générée par le ClientContext