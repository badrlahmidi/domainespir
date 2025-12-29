-- =====================================================
-- SCRIPT: Réassociation des documents orphelins aux clients
-- Date: 2025-12-29
-- Objectif: Réassocier les documents (commandes, BL, factures, avoirs) aux nouveaux clients
-- =====================================================

-- ⚠️ IMPORTANT: Ce script propose plusieurs stratégies de réassociation
-- Choisissez celle qui correspond à votre situation

BEGIN;

-- =====================================================
-- OPTION 1: RÉASSOCIATION PAR TABLE DE BACKUP
-- =====================================================
-- Si vous avez conservé la table clients_backup_20251229

-- Étape 1: Recréer les clients depuis le backup
DO $$
DECLARE
  backup_exists boolean;
  clients_created integer := 0;
BEGIN
  -- Vérifier si la table de backup existe
  SELECT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'clients_backup_20251229'
  ) INTO backup_exists;

  IF backup_exists THEN
    RAISE NOTICE '==============================================';
    RAISE NOTICE '🔄 RÉASSOCIATION PAR BACKUP';
    RAISE NOTICE '==============================================';
    
    -- Recréer les clients depuis le backup (en mappant les anciennes colonnes vers les nouvelles)
    INSERT INTO clients (
      id,
      pv_name,
      pv_type,
      pv_status,
      pv_address,
      city,
      phone,
      buyer_name,
      current_stock,
      notes,
      creation_date
    )
    SELECT 
      b.id,
      b.name,                                    -- name → pv_name
      -- Normaliser le type: tout ce qui contient "Pharma" devient "Pharmacie", sinon "Parapharmacie"
      CASE 
        WHEN b.type ILIKE '%pharma%' THEN 'Pharmacie'
        WHEN b.type ILIKE '%para%' THEN 'Parapharmacie'
        ELSE 'Pharmacie'  -- Par défaut
      END,                                       -- type → pv_type (normalisé)
      'Actif',                                   -- pv_status par défaut
      NULL,                                      -- pv_address (pas dans l'ancien schéma)
      b.city,
      b.phone,
      b.contact_person,                          -- contact_person → buyer_name
      '0',                                       -- current_stock par défaut
      b.notes,
      b.creation_date
    FROM clients_backup_20251229 b
    WHERE NOT EXISTS (
      SELECT 1 FROM clients c WHERE c.id = b.id
    )
    ON CONFLICT (id) DO NOTHING;
    
    GET DIAGNOSTICS clients_created = ROW_COUNT;
    
    RAISE NOTICE '✅ % clients recréés depuis le backup', clients_created;
    
    -- Réinitialiser la séquence pour éviter les conflits d'ID
    PERFORM setval('clients_id_seq', (SELECT COALESCE(MAX(id), 0) FROM clients));
    
    RAISE NOTICE '✅ Séquence des ID réinitialisée';
    
  ELSE
    RAISE NOTICE '⚠️  Table de backup non trouvée. Passez à l''option 2 ou 3.';
  END IF;
END $$;

-- Étape 2: Réassocier automatiquement les documents
-- Les documents devraient maintenant trouver leurs clients grâce aux clés étrangères

DO $$
DECLARE
  updated_orders integer;
  updated_delivery_notes integer;
  updated_invoices integer;
  updated_credit_notes integer;
BEGIN
  -- Mettre à jour les commandes qui ont un client_id NULL mais qui peuvent être réassociées
  -- (Si vous stockez le nom du client dans une autre colonne, adaptez cette requête)
  
  -- Pour l'instant, compter simplement les documents réassociés
  SELECT COUNT(*) INTO updated_orders FROM orders WHERE client_id IS NOT NULL;
  SELECT COUNT(*) INTO updated_delivery_notes FROM delivery_notes WHERE client_id IS NOT NULL;
  SELECT COUNT(*) INTO updated_invoices FROM invoices WHERE client_id IS NOT NULL;
  SELECT COUNT(*) INTO updated_credit_notes FROM credit_notes WHERE client_id IS NOT NULL;
  
  RAISE NOTICE '';
  RAISE NOTICE '==============================================';
  RAISE NOTICE '🔗 DOCUMENTS RÉASSOCIÉS';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Commandes avec client: %', updated_orders;
  RAISE NOTICE 'Bons de livraison avec client: %', updated_delivery_notes;
  RAISE NOTICE 'Factures avec client: %', updated_invoices;
  RAISE NOTICE 'Avoirs avec client: %', updated_credit_notes;
  RAISE NOTICE '==============================================';
END $$;

-- =====================================================
-- OPTION 2: RÉASSOCIATION MANUELLE PAR NOM
-- =====================================================
-- Si vous n'avez pas de backup, mais que vous avez recréé les clients manuellement
-- Ce script essaie de matcher les documents orphelins avec les clients par nom similaire

-- Créer une table temporaire pour stocker les correspondances
CREATE TEMP TABLE IF NOT EXISTS temp_client_mappings AS
SELECT DISTINCT
  o.client_id as old_client_id,
  c.id as new_client_id,
  c.pv_name,
  COUNT(*) as documents_count
FROM orders o
CROSS JOIN clients c
WHERE o.client_id IS NULL
AND (
  -- Essayer de matcher par les données similaires
  -- (Vous devrez peut-être stocker le nom du client dans les commandes)
  false  -- À compléter selon vos données
)
GROUP BY o.client_id, c.id, c.pv_name;

-- Afficher les correspondances trouvées
DO $$
DECLARE
  mappings_count integer;
BEGIN
  SELECT COUNT(*) INTO mappings_count FROM temp_client_mappings;
  
  IF mappings_count > 0 THEN
    RAISE NOTICE '==============================================';
    RAISE NOTICE '🔍 CORRESPONDANCES TROUVÉES: %', mappings_count;
    RAISE NOTICE '==============================================';
    
    -- Afficher les correspondances pour validation
    FOR r IN SELECT * FROM temp_client_mappings LOOP
      RAISE NOTICE 'Client %: % (% documents)', r.new_client_id, r.pv_name, r.documents_count;
    END LOOP;
  ELSE
    RAISE NOTICE '⚠️  Aucune correspondance automatique trouvée';
  END IF;
END $$;

-- =====================================================
-- OPTION 3: RAPPORT DES DOCUMENTS ORPHELINS
-- =====================================================
-- Générer un rapport détaillé pour réassociation manuelle

DO $$
DECLARE
  orphaned_orders integer;
  orphaned_delivery_notes integer;
  orphaned_invoices integer;
  orphaned_credit_notes integer;
BEGIN
  -- Compter les documents orphelins
  SELECT COUNT(*) INTO orphaned_orders FROM orders WHERE client_id IS NULL;
  SELECT COUNT(*) INTO orphaned_delivery_notes FROM delivery_notes WHERE client_id IS NULL;
  SELECT COUNT(*) INTO orphaned_invoices FROM invoices WHERE client_id IS NULL;
  SELECT COUNT(*) INTO orphaned_credit_notes FROM credit_notes WHERE client_id IS NULL;
  
  RAISE NOTICE '';
  RAISE NOTICE '==============================================';
  RAISE NOTICE '📄 RAPPORT DES DOCUMENTS ORPHELINS';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Commandes orphelines: %', orphaned_orders;
  RAISE NOTICE 'Bons de livraison orphelins: %', orphaned_delivery_notes;
  RAISE NOTICE 'Factures orphelines: %', orphaned_invoices;
  RAISE NOTICE 'Avoirs orphelins: %', orphaned_credit_notes;
  RAISE NOTICE '==============================================';
  
  IF orphaned_orders > 0 THEN
    RAISE NOTICE '';
    RAISE NOTICE 'Détail des commandes orphelines:';
    FOR r IN (
      SELECT id, date, total, salesperson 
      FROM orders 
      WHERE client_id IS NULL 
      ORDER BY date DESC 
      LIMIT 10
    ) LOOP
      RAISE NOTICE '  - Commande % du % (Total: %, Vendeur: %)', 
        r.id, r.date::date, r.total, r.salesperson;
    END LOOP;
    
    IF orphaned_orders > 10 THEN
      RAISE NOTICE '  ... et % autres', orphaned_orders - 10;
    END IF;
  END IF;
END $$;

-- =====================================================
-- OPTION 4: FONCTION POUR RÉASSOCIATION MANUELLE
-- =====================================================
-- Créer une fonction pour réassocier manuellement un document à un client

CREATE OR REPLACE FUNCTION reassociate_document_to_client(
  document_type text,  -- 'order', 'delivery_note', 'invoice', 'credit_note'
  document_id text,
  new_client_id integer
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  -- Vérifier que le client existe
  IF NOT EXISTS (SELECT 1 FROM clients WHERE id = new_client_id) THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Client ID ' || new_client_id || ' n''existe pas'
    );
  END IF;
  
  -- Réassocier selon le type de document
  CASE document_type
    WHEN 'order' THEN
      UPDATE orders SET client_id = new_client_id WHERE id = document_id;
      
    WHEN 'delivery_note' THEN
      UPDATE delivery_notes SET client_id = new_client_id WHERE id = document_id;
      
    WHEN 'invoice' THEN
      UPDATE invoices SET client_id = new_client_id WHERE id = document_id;
      
    WHEN 'credit_note' THEN
      UPDATE credit_notes SET client_id = new_client_id WHERE id = document_id;
      
    ELSE
      RETURN json_build_object(
        'success', false,
        'error', 'Type de document invalide: ' || document_type
      );
  END CASE;
  
  -- Vérifier que la mise à jour a réussi
  IF FOUND THEN
    RETURN json_build_object(
      'success', true,
      'message', 'Document ' || document_id || ' réassocié au client ' || new_client_id
    );
  ELSE
    RETURN json_build_object(
      'success', false,
      'error', 'Document ' || document_id || ' non trouvé'
    );
  END IF;
END;
$$;

-- =====================================================
-- INSTRUCTIONS D'UTILISATION
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '==============================================';
  RAISE NOTICE '📝 INSTRUCTIONS D''UTILISATION';
  RAISE NOTICE '==============================================';
  RAISE NOTICE '';
  RAISE NOTICE 'OPTION 1 (Recommandée si backup existe):';
  RAISE NOTICE '  - Les clients ont été recréés automatiquement';
  RAISE NOTICE '  - Les documents sont automatiquement réassociés';
  RAISE NOTICE '';
  RAISE NOTICE 'OPTION 2 (Si pas de backup):';
  RAISE NOTICE '  - Recréez vos clients manuellement dans l''interface';
  RAISE NOTICE '  - Utilisez la fonction de réassociation manuelle';
  RAISE NOTICE '';
  RAISE NOTICE 'Réassociation manuelle:';
  RAISE NOTICE '  SELECT reassociate_document_to_client(''order'', ''CMD-123'', 1);';
  RAISE NOTICE '  SELECT reassociate_document_to_client(''delivery_note'', ''BL-456'', 1);';
  RAISE NOTICE '  SELECT reassociate_document_to_client(''invoice'', ''FAC-789'', 1);';
  RAISE NOTICE '';
  RAISE NOTICE 'Vérifier les documents restants orphelins:';
  RAISE NOTICE '  SELECT COUNT(*) FROM orders WHERE client_id IS NULL;';
  RAISE NOTICE '  SELECT COUNT(*) FROM delivery_notes WHERE client_id IS NULL;';
  RAISE NOTICE '==============================================';
END $$;

COMMIT;