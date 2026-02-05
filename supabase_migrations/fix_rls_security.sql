-- =====================================================
-- Migration: Sécurisation des politiques RLS
-- Date: 2026-01-30
-- Version: 2.1 - Syntaxe corrigée
-- =====================================================

BEGIN;

-- =====================================================
-- 0. VÉRIFICATION DES RÔLES EXISTANTS
-- =====================================================

DO $$
DECLARE
  role_list TEXT;
BEGIN
  SELECT string_agg(DISTINCT role::TEXT, ', ' ORDER BY role::TEXT) INTO role_list FROM profiles;
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Rôles existants dans la base: %', COALESCE(role_list, 'Aucun');
  RAISE NOTICE '==============================================';
END $$;

-- =====================================================
-- 1. TABLE: clients
-- =====================================================

DROP POLICY IF EXISTS "clients_select_policy" ON clients;
DROP POLICY IF EXISTS "clients_insert_policy" ON clients;
DROP POLICY IF EXISTS "clients_update_policy" ON clients;
DROP POLICY IF EXISTS "clients_delete_policy" ON clients;
DROP POLICY IF EXISTS "Enable read for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable delete for Admin and Gérant" ON clients;

-- LECTURE: Tous les utilisateurs authentifiés
CREATE POLICY "clients_select_policy" 
ON clients FOR SELECT 
TO authenticated
USING (true);

-- INSERTION: Admin, Commercial, Délégué
CREATE POLICY "clients_insert_policy" 
ON clients FOR INSERT 
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role::TEXT IN ('Admin', 'Commercial', 'Délégué', 'Gérant', 'Responsable')
  )
);

-- MODIFICATION: Admin, Commercial, Délégué
CREATE POLICY "clients_update_policy" 
ON clients FOR UPDATE 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role::TEXT IN ('Admin', 'Commercial', 'Délégué', 'Gérant', 'Responsable')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role::TEXT IN ('Admin', 'Commercial', 'Délégué', 'Gérant', 'Responsable')
  )
);

-- SUPPRESSION: Uniquement Admin
CREATE POLICY "clients_delete_policy" 
ON clients FOR DELETE 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role::TEXT = 'Admin'
  )
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 2. TABLE: profiles
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles' AND table_schema = 'public') THEN
    DROP POLICY IF EXISTS "profiles_select_policy" ON profiles;
    DROP POLICY IF EXISTS "profiles_update_policy" ON profiles;
    DROP POLICY IF EXISTS "profiles_insert_policy" ON profiles;
    DROP POLICY IF EXISTS "Enable read for authenticated users" ON profiles;
    DROP POLICY IF EXISTS "Enable update for own profile" ON profiles;
    DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON profiles;
    DROP POLICY IF EXISTS "Users can insert their own profile." ON profiles;
    DROP POLICY IF EXISTS "Users can update own profile." ON profiles;
    
    EXECUTE 'CREATE POLICY "profiles_select_policy" ON profiles FOR SELECT TO authenticated USING (true)';
    
    EXECUTE 'CREATE POLICY "profiles_update_policy" ON profiles FOR UPDATE TO authenticated 
      USING (
        id = auth.uid() 
        OR 
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role::TEXT = ''Admin'')
      )
      WITH CHECK (
        id = auth.uid() 
        OR 
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role::TEXT = ''Admin'')
      )';
    
    EXECUTE 'ALTER TABLE profiles ENABLE ROW LEVEL SECURITY';
    
    RAISE NOTICE '✅ Politiques profiles créées';
  END IF;
END $$;

-- =====================================================
-- 3. TABLE: orders
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'orders' AND table_schema = 'public') THEN
    DROP POLICY IF EXISTS "orders_select_policy" ON orders;
    DROP POLICY IF EXISTS "orders_insert_policy" ON orders;
    DROP POLICY IF EXISTS "orders_update_policy" ON orders;
    DROP POLICY IF EXISTS "orders_delete_policy" ON orders;
    DROP POLICY IF EXISTS "Enable read for authenticated users" ON orders;
    DROP POLICY IF EXISTS "Enable insert for authenticated users" ON orders;
    DROP POLICY IF EXISTS "Enable update for authenticated users" ON orders;
    
    EXECUTE 'CREATE POLICY "orders_select_policy" ON orders FOR SELECT TO authenticated USING (true)';
    
    EXECUTE 'CREATE POLICY "orders_insert_policy" ON orders FOR INSERT TO authenticated 
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Commercial'', ''Gérant'', ''Responsable'')
        )
      )';
    
    EXECUTE 'CREATE POLICY "orders_update_policy" ON orders FOR UPDATE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Gérant'', ''Responsable'', ''Commercial'')
        )
      )
      WITH CHECK (true)';
    
    EXECUTE 'CREATE POLICY "orders_delete_policy" ON orders FOR DELETE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT = ''Admin''
        )
      )';
    
    EXECUTE 'ALTER TABLE orders ENABLE ROW LEVEL SECURITY';
    
    RAISE NOTICE '✅ Politiques orders créées';
  END IF;
END $$;

-- =====================================================
-- 4. TABLE: invoices
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'invoices' AND table_schema = 'public') THEN
    DROP POLICY IF EXISTS "invoices_select_policy" ON invoices;
    DROP POLICY IF EXISTS "invoices_insert_policy" ON invoices;
    DROP POLICY IF EXISTS "invoices_update_policy" ON invoices;
    DROP POLICY IF EXISTS "invoices_delete_policy" ON invoices;
    
    EXECUTE 'CREATE POLICY "invoices_select_policy" ON invoices FOR SELECT TO authenticated USING (true)';
    
    EXECUTE 'CREATE POLICY "invoices_insert_policy" ON invoices FOR INSERT TO authenticated 
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Commercial'', ''Gérant'', ''Responsable'')
        )
      )';
    
    EXECUTE 'CREATE POLICY "invoices_update_policy" ON invoices FOR UPDATE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Gérant'', ''Responsable'')
        )
      )
      WITH CHECK (true)';
    
    EXECUTE 'CREATE POLICY "invoices_delete_policy" ON invoices FOR DELETE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT = ''Admin''
        )
      )';
    
    EXECUTE 'ALTER TABLE invoices ENABLE ROW LEVEL SECURITY';
    
    RAISE NOTICE '✅ Politiques invoices créées';
  END IF;
END $$;

-- =====================================================
-- 5. TABLE: products
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'products' AND table_schema = 'public') THEN
    DROP POLICY IF EXISTS "products_select_policy" ON products;
    DROP POLICY IF EXISTS "products_insert_policy" ON products;
    DROP POLICY IF EXISTS "products_update_policy" ON products;
    DROP POLICY IF EXISTS "products_delete_policy" ON products;
    
    EXECUTE 'CREATE POLICY "products_select_policy" ON products FOR SELECT TO authenticated USING (true)';
    
    EXECUTE 'CREATE POLICY "products_insert_policy" ON products FOR INSERT TO authenticated 
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Gérant'', ''Responsable'')
        )
      )';
    
    EXECUTE 'CREATE POLICY "products_update_policy" ON products FOR UPDATE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Gérant'', ''Responsable'', ''Logistique'')
        )
      )
      WITH CHECK (true)';
    
    EXECUTE 'CREATE POLICY "products_delete_policy" ON products FOR DELETE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT = ''Admin''
        )
      )';
    
    EXECUTE 'ALTER TABLE products ENABLE ROW LEVEL SECURITY';
    
    RAISE NOTICE '✅ Politiques products créées';
  END IF;
END $$;

-- =====================================================
-- 6. TABLE: delivery_notes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'delivery_notes' AND table_schema = 'public') THEN
    DROP POLICY IF EXISTS "delivery_notes_select_policy" ON delivery_notes;
    DROP POLICY IF EXISTS "delivery_notes_insert_policy" ON delivery_notes;
    DROP POLICY IF EXISTS "delivery_notes_update_policy" ON delivery_notes;
    DROP POLICY IF EXISTS "delivery_notes_delete_policy" ON delivery_notes;
    
    EXECUTE 'CREATE POLICY "delivery_notes_select_policy" ON delivery_notes FOR SELECT TO authenticated USING (true)';
    
    EXECUTE 'CREATE POLICY "delivery_notes_insert_policy" ON delivery_notes FOR INSERT TO authenticated 
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Commercial'', ''Logistique'', ''Gérant'')
        )
      )';
    
    EXECUTE 'CREATE POLICY "delivery_notes_update_policy" ON delivery_notes FOR UPDATE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Logistique'', ''Gérant'')
        )
      )
      WITH CHECK (true)';
    
    EXECUTE 'CREATE POLICY "delivery_notes_delete_policy" ON delivery_notes FOR DELETE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT = ''Admin''
        )
      )';
    
    EXECUTE 'ALTER TABLE delivery_notes ENABLE ROW LEVEL SECURITY';
    
    RAISE NOTICE '✅ Politiques delivery_notes créées';
  END IF;
END $$;

-- =====================================================
-- 7. TABLE: credit_notes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'credit_notes' AND table_schema = 'public') THEN
    DROP POLICY IF EXISTS "credit_notes_select_policy" ON credit_notes;
    DROP POLICY IF EXISTS "credit_notes_insert_policy" ON credit_notes;
    DROP POLICY IF EXISTS "credit_notes_update_policy" ON credit_notes;
    DROP POLICY IF EXISTS "credit_notes_delete_policy" ON credit_notes;
    
    EXECUTE 'CREATE POLICY "credit_notes_select_policy" ON credit_notes FOR SELECT TO authenticated USING (true)';
    
    EXECUTE 'CREATE POLICY "credit_notes_insert_policy" ON credit_notes FOR INSERT TO authenticated 
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Gérant'', ''Responsable'')
        )
      )';
    
    EXECUTE 'CREATE POLICY "credit_notes_update_policy" ON credit_notes FOR UPDATE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT IN (''Admin'', ''Gérant'')
        )
      )
      WITH CHECK (true)';
    
    EXECUTE 'CREATE POLICY "credit_notes_delete_policy" ON credit_notes FOR DELETE TO authenticated 
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() 
          AND role::TEXT = ''Admin''
        )
      )';
    
    EXECUTE 'ALTER TABLE credit_notes ENABLE ROW LEVEL SECURITY';
    
    RAISE NOTICE '✅ Politiques credit_notes créées';
  END IF;
END $$;

-- =====================================================
-- 8. VERIFICATION FINALE
-- =====================================================

DO $$
DECLARE
  policy_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO policy_count 
  FROM pg_policies 
  WHERE schemaname = 'public';
  
  RAISE NOTICE '==============================================';
  RAISE NOTICE '✅ MIGRATION RLS TERMINÉE';
  RAISE NOTICE 'Politiques RLS totales: %', policy_count;
  RAISE NOTICE '==============================================';
END $$;

COMMIT;
