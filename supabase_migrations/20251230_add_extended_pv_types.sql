-- =====================================================
-- MIGRATION: Ajout des nouveaux types PV étendus
-- Date: 2025-12-30
-- Objectif: Ajouter Grossiste Pharmacie, Grossiste Parapharmacie et Divers
-- =====================================================

BEGIN;

-- Supprimer l'ancienne contrainte CHECK sur pv_type
ALTER TABLE clients DROP CONSTRAINT IF EXISTS clients_pv_type_check;

-- Ajouter la nouvelle contrainte avec les types étendus
ALTER TABLE clients ADD CONSTRAINT clients_pv_type_check 
  CHECK (pv_type IN (
    'Pharmacie', 
    'Parapharmacie',
    'Grossiste Pharmacie',
    'Grossiste Parapharmacie',
    'Divers'
  ));

-- Faire de même pour medical_visits si nécessaire
ALTER TABLE medical_visits DROP CONSTRAINT IF EXISTS medical_visits_pv_type_check;

ALTER TABLE medical_visits ADD CONSTRAINT medical_visits_pv_type_check 
  CHECK (pv_type IN (
    'Pharmacie', 
    'Parapharmacie',
    'Grossiste Pharmacie',
    'Grossiste Parapharmacie',
    'Divers'
  ));

-- Afficher un message de confirmation
DO $$
BEGIN
  RAISE NOTICE '==============================================';
  RAISE NOTICE '✅ Migration terminée avec succès!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Nouveaux types PV ajoutés:';
  RAISE NOTICE '  - Grossiste Pharmacie';
  RAISE NOTICE '  - Grossiste Parapharmacie';
  RAISE NOTICE '  - Divers';
  RAISE NOTICE '==============================================';
END $$;

COMMIT;
