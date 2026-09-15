-- =====================================================
-- MIGRATION: Géolocalisation des visites médicales
-- Date: 2026-09-15
-- Objectifs:
--   1. Ajouter les colonnes de géolocalisation sur medical_visits
--      (latitude/longitude capturées via l'API Geolocation du
--      navigateur au moment de la création de la visite), afin
--      de pouvoir afficher les visites sur une carte de couverture
--      terrain réservée aux Admins (page /visits/carte).
--   2. Ajouter des colonnes de traçabilité: précision GPS
--      (location_accuracy, mètres) et horodatage de capture
--      (location_captured_at), utiles pour distinguer une position
--      fiable d'une position dégradée / absente.
-- Idempotent: peut être rejouée sans risque (ADD COLUMN IF NOT EXISTS).
-- Colonnes nullables: la création de visite ne doit JAMAIS être
-- bloquée si la géolocalisation est refusée, indisponible ou en échec.
-- =====================================================

BEGIN;

ALTER TABLE medical_visits
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS location_accuracy DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS location_captured_at TIMESTAMPTZ;

COMMENT ON COLUMN medical_visits.latitude IS
  'Latitude GPS capturée via navigator.geolocation à la création de la visite (nullable, peut échouer/être refusée).';
COMMENT ON COLUMN medical_visits.longitude IS
  'Longitude GPS capturée via navigator.geolocation à la création de la visite (nullable).';
COMMENT ON COLUMN medical_visits.location_accuracy IS
  'Précision de la position en mètres, retournée par GeolocationPosition.coords.accuracy (nullable).';
COMMENT ON COLUMN medical_visits.location_captured_at IS
  'Horodatage client de la capture GPS (peut différer légèrement de created_at); NULL si non capturée.';

CREATE INDEX IF NOT EXISTS idx_medical_visits_coords
  ON medical_visits(latitude, longitude)
  WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

DO $$
DECLARE
  visits_with_coords INTEGER;
  total_visits INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_visits FROM medical_visits;
  SELECT COUNT(*) INTO visits_with_coords
    FROM medical_visits WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

  RAISE NOTICE '==============================================';
  RAISE NOTICE '✅ Migration terminée avec succès!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Colonnes ajoutées: latitude, longitude, location_accuracy, location_captured_at';
  RAISE NOTICE 'Visites existantes: % (dont % avec coordonnées déjà présentes)', total_visits, visits_with_coords;
  RAISE NOTICE '==============================================';
END $$;

COMMIT;
