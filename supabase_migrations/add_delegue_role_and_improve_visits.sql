-- Migration: Ajouter le rôle "Délégué" et améliorer la structure des visites médicales
-- Date: 2025-12-25
-- Description: 
--   1. Ajouter "Délégué" comme rôle possible dans profiles
--   2. Modifier medical_visits pour lier à un delegate_id (profile)
--   3. Ajouter des colonnes pour la conversion en client
--   4. Mettre en place les RLS (Row Level Security)

-- ============================================
-- 1. Modifier la table profiles pour ajouter le rôle Délégué
-- ============================================

-- Ajouter les colonnes manquantes si elles n'existent pas déjà
DO $$ 
BEGIN
  -- Vérifier si la colonne assigned_cities existe
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'assigned_cities'
  ) THEN
    ALTER TABLE profiles ADD COLUMN assigned_cities text[];
  END IF;

  -- Vérifier si la colonne assigned_client_types existe
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'assigned_client_types'
  ) THEN
    ALTER TABLE profiles ADD COLUMN assigned_client_types text[];
  END IF;
END $$;

-- Note: Le rôle "Délégué" sera ajouté manuellement via l'interface Supabase
-- ou en mettant à jour directement les valeurs dans la colonne role


-- ============================================
-- 2. Modifier la table medical_visits
-- ============================================

-- Ajouter delegate_id comme clé étrangère vers profiles
ALTER TABLE medical_visits 
ADD COLUMN IF NOT EXISTS delegate_id uuid REFERENCES profiles(id) ON DELETE SET NULL;

-- Ajouter des colonnes pour la conversion en client
ALTER TABLE medical_visits 
ADD COLUMN IF NOT EXISTS converted_to_client boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS converted_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS client_id integer REFERENCES clients(id) ON DELETE SET NULL;

-- Ajouter des colonnes manquantes pour les informations de la visite
ALTER TABLE medical_visits 
ADD COLUMN IF NOT EXISTS city text,
ADD COLUMN IF NOT EXISTS address text,
ADD COLUMN IF NOT EXISTS phone text;

-- Créer un index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_medical_visits_delegate_id ON medical_visits(delegate_id);
CREATE INDEX IF NOT EXISTS idx_medical_visits_converted ON medical_visits(converted_to_client);
CREATE INDEX IF NOT EXISTS idx_medical_visits_visit_date ON medical_visits(visit_date DESC);


-- ============================================
-- 3. Row Level Security (RLS) pour medical_visits
-- ============================================

-- Activer RLS sur la table medical_visits
ALTER TABLE medical_visits ENABLE ROW LEVEL SECURITY;

-- Policy 1: Les délégués peuvent voir uniquement leurs propres visites
CREATE POLICY "Délégués peuvent voir leurs visites"
ON medical_visits
FOR SELECT
TO authenticated
USING (
  delegate_id = auth.uid()
  OR 
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('Admin', 'Responsable')
  )
);

-- Policy 2: Les délégués peuvent créer leurs propres visites
CREATE POLICY "Délégués peuvent créer des visites"
ON medical_visits
FOR INSERT
TO authenticated
WITH CHECK (
  delegate_id = auth.uid()
  OR 
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('Admin', 'Responsable', 'Délégué')
  )
);

-- Policy 3: Les délégués peuvent modifier leurs propres visites
CREATE POLICY "Délégués peuvent modifier leurs visites"
ON medical_visits
FOR UPDATE
TO authenticated
USING (
  delegate_id = auth.uid()
  OR 
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('Admin', 'Responsable')
  )
);

-- Policy 4: Seuls Admin et Responsable peuvent supprimer des visites
CREATE POLICY "Admin et Responsable peuvent supprimer"
ON medical_visits
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('Admin', 'Responsable')
  )
);


-- ============================================
-- 4. Fonction pour convertir une visite en client
-- ============================================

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
  -- Vérifier que l'utilisateur a les permissions (Admin ou Responsable)
  IF NOT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('Admin', 'Responsable')
  ) THEN
    RAISE EXCEPTION 'Permission refusée';
  END IF;

  -- Récupérer la visite
  SELECT * INTO visit_record FROM medical_visits WHERE id = visit_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Visite non trouvée';
  END IF;

  -- Vérifier si déjà converti
  IF visit_record.converted_to_client THEN
    RAISE EXCEPTION 'Cette visite a déjà été convertie en client';
  END IF;

  -- Créer le nouveau client
  INSERT INTO clients (
    name, 
    city, 
    address, 
    phone, 
    email,
    type, 
    contact_person, 
    notes,
    creation_date
  )
  VALUES (
    visit_record.pv_name,
    COALESCE(visit_record.city, ''),
    COALESCE(visit_record.address, ''),
    COALESCE(visit_record.phone, ''),
    '',
    COALESCE(visit_record.pv_type, 'Pharmacie'),
    COALESCE(visit_record.buyer_name, visit_record.dealer_name, ''),
    'Converti depuis visite du ' || TO_CHAR(visit_record.visit_date, 'DD/MM/YYYY') || E'\n' || COALESCE(visit_record.notes, ''),
    NOW()
  )
  RETURNING id INTO new_client_id;

  -- Mettre à jour la visite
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
    'message', 'Client créé avec succès'
  ) INTO result;

  RETURN result;
END;
$$;


-- ============================================
-- 5. Vue pour faciliter les requêtes
-- ============================================

CREATE OR REPLACE VIEW visits_with_delegate_info AS
SELECT 
  v.*,
  p.name as delegate_full_name,
  p.role as delegate_role
FROM medical_visits v
LEFT JOIN profiles p ON v.delegate_id = p.id;


-- ============================================
-- Notes d'implémentation
-- ============================================

-- IMPORTANT: Après avoir exécuté cette migration :
-- 
-- 1. Ajouter manuellement le rôle "Délégué" aux utilisateurs concernés via l'interface Supabase
-- 2. Mettre à jour les visites existantes pour lier delegate_id aux profiles correspondants
-- 3. Vérifier que les RLS fonctionnent correctement en testant avec différents rôles
-- 4. Mettre à jour le frontend pour utiliser delegate_id au lieu de delegate_name

COMMENT ON TABLE medical_visits IS 'Visites médicales effectuées par les délégués';
COMMENT ON COLUMN medical_visits.delegate_id IS 'Référence au profil du délégué (profiles.id)';
COMMENT ON COLUMN medical_visits.converted_to_client IS 'Indique si la visite a été convertie en client';
COMMENT ON COLUMN medical_visits.client_id IS 'Référence au client créé depuis cette visite';
