-- =====================================================
-- MIGRATION: Restauration des clés étrangères clients
-- Date: 2025-12-29
-- Objectif: Recréer les relations entre clients et les autres tables
-- MISE À JOUR: Gestion des données orphelines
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
-- ÉTAPE 2: NETTOYER LES DONNÉES ORPHELINES
-- =====================================================

-- Afficher les données orphelines avant nettoyage
DO $$
DECLARE
  orphaned_delivery_notes INTEGER;
  orphaned_orders INTEGER;
  orphaned_credit_notes INTEGER;
  orphaned_invoices INTEGER;
BEGIN
  -- Compter les enregistrements orphelins
  SELECT COUNT(*) INTO orphaned_delivery_notes
  FROM delivery_notes
  WHERE client_id IS NOT NULL 
  AND NOT EXISTS (SELECT 1 FROM clients WHERE id = delivery_notes.client_id);

  SELECT COUNT(*) INTO orphaned_orders
  FROM orders
  WHERE client_id IS NOT NULL 
  AND NOT EXISTS (SELECT 1 FROM clients WHERE id = orders.client_id);

  SELECT COUNT(*) INTO orphaned_credit_notes
  FROM credit_notes
  WHERE client_id IS NOT NULL 
  AND NOT EXISTS (SELECT 1 FROM clients WHERE id = credit_notes.client_id);

  SELECT COUNT(*) INTO orphaned_invoices
  FROM invoices
  WHERE client_id IS NOT NULL 
  AND NOT EXISTS (SELECT 1 FROM clients WHERE id = invoices.client_id);

  -- Afficher le rapport
  RAISE NOTICE '==============================================';
  RAISE NOTICE '🔍 ANALYSE DES DONNÉES ORPHELINES';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Bons de livraison orphelins: %', orphaned_delivery_notes;
  RAISE NOTICE 'Commandes orphelines: %', orphaned_orders;
  RAISE NOTICE 'Avoirs orphelins: %', orphaned_credit_notes;
  RAISE NOTICE 'Factures orphelines: %', orphaned_invoices;
  RAISE NOTICE '==============================================';
END $$;

-- Nettoyer les données orphelines (mettre client_id à NULL)
UPDATE delivery_notes
SET client_id = NULL
WHERE client_id IS NOT NULL 
AND NOT EXISTS (SELECT 1 FROM clients WHERE id = delivery_notes.client_id);

UPDATE orders
SET client_id = NULL
WHERE client_id IS NOT NULL 
AND NOT EXISTS (SELECT 1 FROM clients WHERE id = orders.client_id);

UPDATE credit_notes
SET client_id = NULL
WHERE client_id IS NOT NULL 
AND NOT EXISTS (SELECT 1 FROM clients WHERE id = credit_notes.client_id);

UPDATE invoices
SET client_id = NULL
WHERE client_id IS NOT NULL 
AND NOT EXISTS (SELECT 1 FROM clients WHERE id = invoices.client_id);

-- Message de confirmation du nettoyage
DO $$
BEGIN
  RAISE NOTICE '✅ Données orphelines nettoyées (client_id mis à NULL)';
END $$;

-- =====================================================
-- ÉTAPE 3: Supprimer les anciennes contraintes si elles existent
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
-- ÉTAPE 4: Créer les nouvelles clés étrangères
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

-- Message de confirmation
DO $$
BEGIN
  RAISE NOTICE '✅ Clés étrangères créées avec succès';
END $$;

-- =====================================================
-- ÉTAPE 5: Créer des index pour améliorer les performances
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_delivery_notes_client_id ON delivery_notes(client_id);
CREATE INDEX IF NOT EXISTS idx_orders_client_id ON orders(client_id);
CREATE INDEX IF NOT EXISTS idx_credit_notes_client_id ON credit_notes(client_id);
CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON invoices(client_id);

-- Message de confirmation
DO $$
BEGIN
  RAISE NOTICE '✅ Index créés pour optimiser les performances';
END $$;

-- =====================================================
-- ÉTAPE 6: Rafraîchir le cache du schéma Supabase
-- =====================================================

-- Cette commande force Supabase à reconstruire son cache de schéma
NOTIFY pgrst, 'reload schema';

-- Message de confirmation
DO $$
BEGIN
  RAISE NOTICE '✅ Cache Supabase rafraîchi';
END $$;

-- =====================================================
-- ÉTAPE 7: Récapitulatif final
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '==============================================';
  RAISE NOTICE '🎉 MIGRATION TERMINÉE AVEC SUCCÈS!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Relations créées:';
  RAISE NOTICE '  ✓ delivery_notes.client_id → clients.id';
  RAISE NOTICE '  ✓ orders.client_id → clients.id';
  RAISE NOTICE '  ✓ credit_notes.client_id → clients.id';
  RAISE NOTICE '  ✓ invoices.client_id → clients.id';
  RAISE NOTICE '';
  RAISE NOTICE '⚠️  IMPORTANT:';
  RAISE NOTICE '  Les enregistrements avec des client_id invalides';
  RAISE NOTICE '  ont été mis à NULL (données orphelines).';
  RAISE NOTICE '';
  RAISE NOTICE 'Prochaines étapes:';
  RAISE NOTICE '  1. Rafraîchir votre application web (F5)';
  RAISE NOTICE '  2. Recréer les clients si nécessaire';
  RAISE NOTICE '  3. Réassocier les documents aux nouveaux clients';
  RAISE NOTICE '==============================================';
END $$;

COMMIT;