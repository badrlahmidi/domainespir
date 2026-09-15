-- =====================================================
-- MIGRATION: Synchronisation clients <-> medical_visits
-- Date: 2026-01-19
-- Objectifs:
--   1. Réinitialiser converted_to_client/converted_at/client_id sur
--      medical_visits quand le client lié est supprimé (aujourd'hui
--      seul client_id repassait à NULL via la FK ON DELETE SET NULL,
--      la visite restait bloquée en "convertie" sans client).
--   2. Garantir que clients.pv_type et medical_visits.pv_type acceptent
--      exactement les mêmes 5 types (Pharmacie, Parapharmacie,
--      Grossiste Pharmacie, Grossiste Parapharmacie, Divers), utilisés
--      à l'identique dans VisitForm.tsx et ClientForm.tsx, pour que la
--      conversion visite -> client ne soit jamais rejetée par une
--      contrainte CHECK trop restrictive.
-- Idempotent: peut être rejouée sans risque.
-- =====================================================

BEGIN;

-- =====================================================
-- ÉTAPE 1: Reset automatique de la conversion à la suppression du client
-- =====================================================

CREATE OR REPLACE FUNCTION reset_visit_conversion_on_client_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE medical_visits
  SET
    converted_to_client = false,
    converted_at = NULL,
    client_id = NULL
  WHERE client_id = OLD.id;

  RETURN OLD;
END;
$$;

COMMENT ON FUNCTION reset_visit_conversion_on_client_delete() IS
'Quand un client est supprimé, réinitialise converted_to_client/converted_at/client_id
sur la visite d''origine afin qu''elle puisse à nouveau être convertie (ou reste cohérente
avec l''absence de client lié).';

DROP TRIGGER IF EXISTS trigger_reset_visit_conversion_on_client_delete ON clients;

CREATE TRIGGER trigger_reset_visit_conversion_on_client_delete
  AFTER DELETE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION reset_visit_conversion_on_client_delete();

-- =====================================================
-- ÉTAPE 2: Alignement des types PV entre visites et clients
-- =====================================================

ALTER TABLE clients DROP CONSTRAINT IF EXISTS clients_pv_type_check;

ALTER TABLE clients ADD CONSTRAINT clients_pv_type_check
  CHECK (pv_type IN (
    'Pharmacie',
    'Parapharmacie',
    'Grossiste Pharmacie',
    'Grossiste Parapharmacie',
    'Divers'
  ));

ALTER TABLE medical_visits DROP CONSTRAINT IF EXISTS medical_visits_pv_type_check;

ALTER TABLE medical_visits ADD CONSTRAINT medical_visits_pv_type_check
  CHECK (pv_type IN (
    'Pharmacie',
    'Parapharmacie',
    'Grossiste Pharmacie',
    'Grossiste Parapharmacie',
    'Divers'
  ));

-- =====================================================
-- ÉTAPE 3: Récapitulatif
-- =====================================================

DO $$
DECLARE
  orphaned_conversions INTEGER;
BEGIN
  -- Corrige aussi les visites déjà orphelines (client supprimé avant cette migration)
  UPDATE medical_visits
  SET converted_to_client = false, converted_at = NULL, client_id = NULL
  WHERE converted_to_client = true
    AND (client_id IS NULL OR NOT EXISTS (SELECT 1 FROM clients c WHERE c.id = medical_visits.client_id));

  GET DIAGNOSTICS orphaned_conversions = ROW_COUNT;

  RAISE NOTICE '==============================================';
  RAISE NOTICE '✅ Migration terminée avec succès!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Trigger créé: trigger_reset_visit_conversion_on_client_delete';
  RAISE NOTICE 'Contraintes pv_type alignées sur clients ET medical_visits (5 types)';
  RAISE NOTICE 'Visites déjà orphelines corrigées: %', orphaned_conversions;
  RAISE NOTICE '==============================================';
END $$;

COMMIT;
