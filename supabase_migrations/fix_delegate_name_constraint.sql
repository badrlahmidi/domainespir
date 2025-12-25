-- Fix pour l'erreur de contrainte NOT NULL sur delegate_name
-- Ce script retire la contrainte NOT NULL de delegate_name car nous utilisons maintenant delegate_id

-- 1. Retirer la contrainte NOT NULL de delegate_name (colonne ancienne, optionnelle maintenant)
ALTER TABLE medical_visits 
ALTER COLUMN delegate_name DROP NOT NULL;

-- 2. Ajouter une contrainte CHECK pour s'assurer qu'au moins delegate_id OU delegate_name est rempli
ALTER TABLE medical_visits 
ADD CONSTRAINT check_delegate_info 
CHECK (
  delegate_id IS NOT NULL OR delegate_name IS NOT NULL
);

-- 3. Créer un index sur delegate_id pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_medical_visits_delegate_id 
ON medical_visits(delegate_id);

-- 4. Mettre à jour les visites existantes qui ont delegate_name mais pas delegate_id
-- (si vous avez des données existantes)
UPDATE medical_visits
SET delegate_id = (
  SELECT id FROM profiles 
  WHERE profiles.name = medical_visits.delegate_name 
  AND profiles.role = 'Délégué'
  LIMIT 1
)
WHERE delegate_id IS NULL AND delegate_name IS NOT NULL;

-- 5. Vérification
SELECT 
  COUNT(*) as total_visits,
  COUNT(delegate_id) as with_delegate_id,
  COUNT(delegate_name) as with_delegate_name
FROM medical_visits;
