-- =====================================================
-- MIGRATION: Restauration des clés étrangères clients
-- Date: 2025-12-29
-- Objectif: Recréer les relations entre clients et les autres tables
-- =====================================================

BEGIN;

-- =====================================================
-- ÉTAPE 1: Vérifier et ajouter la colonne client_id si manquante
-- =====================================================

-- Pour delivery_notes
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'delivery_notes' AND column_name = 'client_id'
  ) THEN
    ALTER TABLE delivery_notes ADD COLUMN client_id INTEGER;
  END IF;
END $$;

-- Pour orders
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'client_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN client_id INTEGER;
  END IF;
END $$;

-- Pour credit_notes (avoirs)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'credit_notes' AND column_name = 'client_id'
  ) THEN
    ALTER TABLE credit_notes ADD COLUMN client_id INTEGER;
  END IF;
END $$;

-- Pour invoices (factures)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'invoices' AND column_name = 'client_id'
  ) THEN
    ALTER TABLE invoices ADD COLUMN client_id INTEGER;
  END IF;
END $$;

-- =====================================================
-- ÉTAPE 2: Supprimer les anciennes contraintes si elles existent
-- =====================================================

-- Delivery notes
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'delivery_notes_client_id_fkey' 
    AND table_name = 'delivery_notes'
  ) THEN
    ALTER TABLE delivery_notes DROP CONSTRAINT delivery_notes_client_id_fkey;
  END IF;
END $$;

-- Orders
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'orders_client_id_fkey' 
    AND table_name = 'orders'
  ) THEN
    ALTER TABLE orders DROP CONSTRAINT orders_client_id_fkey;
  END IF;
END $$;

-- Credit notes
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'credit_notes_client_id_fkey' 
    AND table_name = 'credit_notes'
  ) THEN
    ALTER TABLE credit_notes DROP CONSTRAINT credit_notes_client_id_fkey;
  END IF;
END $$;

-- Invoices
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'invoices_client_id_fkey' 
    AND table_name = 'invoices'
  ) THEN
    ALTER TABLE invoices DROP CONSTRAINT invoices_client_id_fkey;
  END IF;
END $$;

-- =====================================================
-- ÉTAPE 3: Créer les nouvelles clés étrangères
-- =====================================================

-- Delivery notes → clients
ALTER TABLE delivery_notes 
ADD CONSTRAINT delivery_notes_client_id_fkey 
FOREIGN KEY (client_id) 
REFERENCES clients(id) 
ON DELETE SET NULL;

-- Orders → clients
ALTER TABLE orders 
ADD CONSTRAINT orders_client_id_fkey 
FOREIGN KEY (client_id) 
REFERENCES clients(id) 
ON DELETE SET NULL;

-- Credit notes → clients
ALTER TABLE credit_notes 
ADD CONSTRAINT credit_notes_client_id_fkey 
FOREIGN KEY (client_id) 
REFERENCES clients(id) 
ON DELETE SET NULL;

-- Invoices → clients
ALTER TABLE invoices 
ADD CONSTRAINT invoices_client_id_fkey 
FOREIGN KEY (client_id) 
REFERENCES clients(id) 
ON DELETE SET NULL;

-- =====================================================
-- ÉTAPE 4: Créer des index pour améliorer les performances
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_delivery_notes_client_id ON delivery_notes(client_id);
CREATE INDEX IF NOT EXISTS idx_orders_client_id ON orders(client_id);
CREATE INDEX IF NOT EXISTS idx_credit_notes_client_id ON credit_notes(client_id);
CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON invoices(client_id);

-- =====================================================
-- ÉTAPE 5: Rafraîchir le cache du schéma Supabase
-- =====================================================

-- Cette commande force Supabase à reconstruire son cache de schéma
NOTIFY pgrst, 'reload schema';

-- =====================================================
-- ÉTAPE 6: Récapitulatif
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '==============================================';
  RAISE NOTICE '✅ Clés étrangères restaurées avec succès!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Relations créées:';
  RAISE NOTICE '- delivery_notes.client_id → clients.id';
  RAISE NOTICE '- orders.client_id → clients.id';
  RAISE NOTICE '- credit_notes.client_id → clients.id';
  RAISE NOTICE '- invoices.client_id → clients.id';
  RAISE NOTICE '';
  RAISE NOTICE 'Index créés pour optimiser les requêtes';
  RAISE NOTICE 'Cache Supabase rafraîchi';
  RAISE NOTICE '==============================================';
END $$;

COMMIT;