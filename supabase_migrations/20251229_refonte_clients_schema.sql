-- =====================================================
-- MIGRATION: Refonte Complète du Schéma Clients
-- Date: 2025-12-29
-- Objectif: Aligner la structure clients avec visites
-- =====================================================

-- ❗ ATTENTION: Cette migration va supprimer TOUTES les données clients existantes
-- Exécutez cette migration en connaissance de cause

BEGIN;

-- =====================================================
-- ÉTAPE 1: BACKUP (optionnel, commentez si non nécessaire)
-- =====================================================

-- Créer une table de backup avant suppression
DROP TABLE IF EXISTS clients_backup_20251229;
CREATE TABLE clients_backup_20251229 AS 
SELECT * FROM clients;

SELECT 'Backup créé: clients_backup_20251229 avec ' || COUNT(*) || ' enregistrements'
FROM clients_backup_20251229;

-- =====================================================
-- ÉTAPE 2: SUPPRESSION ANCIENNE STRUCTURE
-- =====================================================

-- Supprimer les politiques RLS existantes
DROP POLICY IF EXISTS "Enable read for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable delete for Admin and Gérant" ON clients;

-- Supprimer la table clients (et toutes ses dépendances)
DROP TABLE IF EXISTS clients CASCADE;

-- =====================================================
-- ÉTAPE 3: CRÉATION NOUVELLE STRUCTURE
-- =====================================================

CREATE TABLE clients (
  -- ==================== IDENTIFIANTS ====================
  id SERIAL PRIMARY KEY,
  creation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  origin_visit_id UUID REFERENCES medical_visits(id) ON DELETE SET NULL,
  
  -- ==================== PV INFORMATION ====================
  -- (Identique à medical_visits)
  pv_name TEXT NOT NULL,
  pv_type TEXT NOT NULL CHECK (pv_type IN ('Pharmacie', 'Parapharmacie')),
  pv_status TEXT NOT NULL CHECK (pv_status IN ('Nouveau', 'Actif', 'Dormant', 'Sans stock')),
  pv_address TEXT,
  pv_quarter TEXT,
  city TEXT,
  phone TEXT,
  
  -- ==================== ACHETEUR INFORMATION ====================
  -- (Identique à medical_visits)
  buyer_name TEXT,
  buyer_function TEXT,
  buyer_availability TEXT CHECK (buyer_availability IN ('Immédiate', 'Occupé(e)', 'Absent(e)')),
  buyer_present BOOLEAN DEFAULT false,
  
  -- ==================== DEALER INFORMATION ====================
  -- (Identique à medical_visits)
  dealer_name TEXT,
  dealer_phone TEXT,
  dealer_influence TEXT CHECK (dealer_influence IN ('Forte', 'Moyenne', 'Faible')),
  dealer_motivation TEXT CHECK (dealer_motivation IN ('Chaude', 'Tiède', 'Froide')),
  dealer_has_contract BOOLEAN DEFAULT false,
  dealer_schedule TEXT[],
  
  -- ==================== STOCK ET ACTIVATION ====================
  -- (Identique à medical_visits)
  current_stock TEXT NOT NULL CHECK (current_stock IN ('0', '1-5', '5-10', '10+')),
  photo_taken BOOLEAN DEFAULT false,
  activation_type TEXT CHECK (activation_type IN ('Pack vendu', 'Mise en place via grossiste', 'Dealer obtenu')),
  wholesaler_name TEXT,
  selected_pack JSONB,
  
  -- ==================== NOTES ====================
  -- Notes libres (PAS d'auto-génération)
  notes TEXT,
  
  -- ==================== GÉOLOCALISATION ====================
  -- (Optionnel, pour fonctionnalités futures)
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION
);

-- =====================================================
-- ÉTAPE 4: INDEX POUR PERFORMANCE
-- =====================================================

CREATE INDEX idx_clients_pv_name ON clients(pv_name);
CREATE INDEX idx_clients_city ON clients(city);
CREATE INDEX idx_clients_pv_type ON clients(pv_type);
CREATE INDEX idx_clients_pv_status ON clients(pv_status);
CREATE INDEX idx_clients_origin_visit ON clients(origin_visit_id);
CREATE INDEX idx_clients_creation_date ON clients(creation_date DESC);

-- Index de recherche textuelle
CREATE INDEX idx_clients_search ON clients USING gin(to_tsvector('french', 
  COALESCE(pv_name, '') || ' ' || 
  COALESCE(city, '') || ' ' || 
  COALESCE(buyer_name, '') || ' ' ||
  COALESCE(dealer_name, '')
));

-- =====================================================
-- ÉTAPE 5: TRIGGER POUR updated_at
-- =====================================================

CREATE OR REPLACE FUNCTION update_clients_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_clients_updated_at();

-- =====================================================
-- ÉTAPE 6: FONCTION DE CONVERSION VISITE → CLIENT
-- =====================================================

CREATE OR REPLACE FUNCTION convert_visit_to_client(visit_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  visit_record medical_visits%ROWTYPE;
  new_client_id integer;
  result json;
BEGIN
  -- Vérifier les permissions (Admin ou Gérant uniquement)
  IF NOT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('Admin', 'Gérant')
  ) THEN
    RAISE EXCEPTION 'Permission refusée. Seuls les Admins et Gérants peuvent convertir des visites.';
  END IF;

  -- Récupérer la visite
  SELECT * INTO visit_record FROM medical_visits WHERE id = visit_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Visite non trouvée avec l''ID: %', visit_id;
  END IF;

  -- Vérifier si la visite a déjà été convertie
  IF visit_record.converted_to_client THEN
    RAISE EXCEPTION 'Cette visite a déjà été convertie en client (ID: %)', visit_record.client_id;
  END IF;

  -- ✅ CONVERSION DIRECTE: Copier tous les champs de la visite vers le client
  INSERT INTO clients (
    origin_visit_id,
    pv_name,
    pv_type,
    pv_status,
    pv_address,
    pv_quarter,
    city,
    phone,
    buyer_name,
    buyer_function,
    buyer_availability,
    buyer_present,
    dealer_name,
    dealer_phone,
    dealer_influence,
    dealer_motivation,
    dealer_has_contract,
    dealer_schedule,
    current_stock,
    photo_taken,
    activation_type,
    wholesaler_name,
    selected_pack,
    notes,  -- ✅ Copier UNIQUEMENT les notes saisies (pas d'auto-génération)
    creation_date
  )
  VALUES (
    visit_record.id,
    visit_record.pv_name,
    visit_record.pv_type,
    visit_record.pv_status,
    visit_record.pv_address,
    visit_record.pv_quarter,
    visit_record.city,
    visit_record.phone,
    visit_record.buyer_name,
    visit_record.buyer_function,
    visit_record.buyer_availability,
    visit_record.buyer_present,
    visit_record.dealer_name,
    visit_record.dealer_phone,
    visit_record.dealer_influence,
    visit_record.dealer_motivation,
    visit_record.dealer_has_contract,
    visit_record.dealer_schedule,
    visit_record.current_stock,
    visit_record.photo_taken,
    visit_record.activation_type,
    visit_record.wholesaler_name,
    visit_record.selected_pack,
    visit_record.notes,  -- ✅ Notes originales UNIQUEMENT
    NOW()
  )
  RETURNING id INTO new_client_id;

  -- Marquer la visite comme convertie
  UPDATE medical_visits
  SET 
    converted_to_client = true,
    converted_at = NOW(),
    client_id = new_client_id
  WHERE id = visit_id;

  -- Retourner le résultat
  SELECT json_build_object(
    'success', true,
    'client_id', new_client_id,
    'client_name', visit_record.pv_name,
    'message', 'Client créé avec succès avec les mêmes données que la visite.'
  ) INTO result;

  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    -- En cas d'erreur, renvoyer un JSON d'erreur
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

-- =====================================================
-- ÉTAPE 7: PERMISSIONS RLS (Row Level Security)
-- =====================================================

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Lecture: Tous les utilisateurs authentifiés
CREATE POLICY "Enable read for authenticated users" 
ON clients FOR SELECT 
USING (auth.role() = 'authenticated');

-- Insertion: Tous les utilisateurs authentifiés
CREATE POLICY "Enable insert for authenticated users" 
ON clients FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

-- Modification: Tous les utilisateurs authentifiés
CREATE POLICY "Enable update for authenticated users" 
ON clients FOR UPDATE 
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- Suppression: Uniquement Admin et Gérant
CREATE POLICY "Enable delete for Admin and Gérant" 
ON clients FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('Admin', 'Gérant')
  )
);

-- =====================================================
-- ÉTAPE 8: COMMENTAIRES POUR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE clients IS 'Table des clients alignée avec la structure des visites médicales';
COMMENT ON COLUMN clients.origin_visit_id IS 'Référence vers la visite médicale d''origine (si le client a été créé depuis une conversion)';
COMMENT ON COLUMN clients.pv_name IS 'Nom du point de vente (Pharmacie/Parapharmacie)';
COMMENT ON COLUMN clients.notes IS 'Notes libres saisies manuellement (PAS d''auto-génération)';

-- =====================================================
-- ÉTAPE 9: RÉCAPITULATIF
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '==============================================';
  RAISE NOTICE '✅ Migration terminée avec succès!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Table clients recréée avec nouvelle structure';
  RAISE NOTICE 'Fonction convert_visit_to_client() mise à jour';
  RAISE NOTICE 'Permissions RLS activées';
  RAISE NOTICE '';
  RAISE NOTICE 'Prochaines étapes:';
  RAISE NOTICE '1. Mettre à jour le type Client dans types.ts';
  RAISE NOTICE '2. Refaire les formulaires clients';
  RAISE NOTICE '3. Mettre à jour ClientContext.tsx';
  RAISE NOTICE '==============================================';
END $$;

COMMIT;