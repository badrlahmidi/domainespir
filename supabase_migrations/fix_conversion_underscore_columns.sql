-- Migration pour corriger les noms de colonnes avec underscores
-- Date: 2024-12-26
-- Problème: buyer1_name devrait être buyer_1_name (avec underscore)
-- Cette migration corrige la fonction convert_visit_to_client

CREATE OR REPLACE FUNCTION convert_visit_to_client(visit_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  visit_record medical_visits%ROWTYPE;
  new_client_id integer;
  client_type_value text;
  result json;
  delegate_name_value text;
BEGIN
  -- Vérifier permissions
  IF NOT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('Admin', 'Gérant')
  ) THEN
    RAISE EXCEPTION 'Permission refusée. Seuls les Admin et Gérant peuvent convertir des visites.';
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

  -- Récupérer le nom du délégué
  SELECT name INTO delegate_name_value 
  FROM profiles 
  WHERE id = visit_record.delegate_id 
  LIMIT 1;

  -- Déterminer le type de client basé sur pv_type
  CASE visit_record.pv_type
    WHEN 'Pharmacie' THEN client_type_value := 'Pharmacie 1';
    WHEN 'Parapharmacie' THEN client_type_value := 'Parapharmacie 1';
    WHEN 'Grossiste Pharmacie' THEN client_type_value := 'Grossiste Pharmacie';
    WHEN 'Grossiste Parapharmacie' THEN client_type_value := 'Grossiste Parapharmacie';
    ELSE client_type_value := 'Divers';
  END CASE;

  -- Créer le nouveau client avec TOUS les champs mappés (NOMS CORRECTS AVEC UNDERSCORES)
  INSERT INTO clients (
    name,
    city,
    address,
    phone,
    email,
    type,
    contact_person,
    manager_name,
    manager_phone,
    buyer_1_name,         -- ✅ Dealer Name -> Nom Dealer
    buyer_1_phone,        -- ✅ Dealer Phone -> Téléphone Dealer
    buyer_2_name,
    buyer_2_phone,
    buyer_name,
    buyer_availability,
    dealer_name,
    dealer_motivation,
    dealer_influence,
    current_stock,
    last_visit_date,
    notes,
    creation_date
  )
  VALUES (
    visit_record.pv_name,
    COALESCE(visit_record.city, ''),
    CASE 
      WHEN visit_record.pv_quarter IS NOT NULL AND visit_record.pv_quarter != '' 
      THEN COALESCE(visit_record.address, '') || ', ' || visit_record.pv_quarter
      ELSE COALESCE(visit_record.address, '')
    END,
    COALESCE(visit_record.phone, ''),
    '',
    client_type_value::client_type,
    COALESCE(visit_record.buyer_name, ''),
    '',
    '',
    COALESCE(visit_record.dealer_name, ''),      -- ✅ buyer_1_name
    COALESCE(visit_record.dealer_phone, ''),     -- ✅ buyer_1_phone
    '',
    '',
    COALESCE(visit_record.buyer_name, ''),
    COALESCE(visit_record.buyer_availability, ''),
    COALESCE(visit_record.dealer_name, ''),
    COALESCE(visit_record.dealer_motivation, ''),
    COALESCE(visit_record.dealer_influence, ''),
    COALESCE(visit_record.current_stock, '0'),
    visit_record.visit_date,
    '=== CLIENT CONVERTI DEPUIS VISITE ===' || E'\n' ||
    'Date de visite: ' || TO_CHAR(visit_record.visit_date, 'DD/MM/YYYY') || E'\n' ||
    'Délégué: ' || COALESCE(delegate_name_value, 'Inconnu') || E'\n' ||
    'Statut PV: ' || COALESCE(visit_record.pv_status, 'N/A') || E'\n' ||
    E'\n=== INFORMATIONS ACHETEUR ===' || E'\n' ||
    CASE WHEN visit_record.buyer_name IS NOT NULL THEN
      'Nom: ' || visit_record.buyer_name || E'\n' ||
      'Fonction: ' || COALESCE(visit_record.buyer_function, 'N/A') || E'\n' ||
      'Disponibilité: ' || COALESCE(visit_record.buyer_availability, 'N/A') || E'\n' ||
      'Présent: ' || CASE WHEN visit_record.buyer_present THEN 'Oui' ELSE 'Non' END || E'\n'
    ELSE '' END ||
    E'\n=== INFORMATIONS DEALER ===' || E'\n' ||
    CASE WHEN visit_record.dealer_name IS NOT NULL THEN
      'Nom: ' || visit_record.dealer_name || E'\n' ||
      'Téléphone: ' || COALESCE(visit_record.dealer_phone, 'N/A') || E'\n' ||
      'Influence: ' || COALESCE(visit_record.dealer_influence, 'N/A') || E'\n' ||
      'Motivation: ' || COALESCE(visit_record.dealer_motivation, 'N/A') || E'\n' ||
      'Contrat: ' || CASE WHEN visit_record.dealer_has_contract THEN 'Oui' ELSE 'Non' END || E'\n'
    ELSE '' END ||
    E'\n=== STOCK ET ACTIVATION ===' || E'\n' ||
    'Stock actuel: ' || COALESCE(visit_record.current_stock, '0') || E'\n' ||
    CASE WHEN visit_record.activation_type IS NOT NULL THEN
      'Type activation: ' || visit_record.activation_type || E'\n'
    ELSE '' END ||
    CASE WHEN visit_record.wholesaler_name IS NOT NULL THEN
      'Grossiste: ' || visit_record.wholesaler_name || E'\n'
    ELSE '' END ||
    CASE WHEN visit_record.selected_pack IS NOT NULL THEN
      'Pack sélectionné: ' || visit_record.selected_pack || E'\n'
    ELSE '' END ||
    E'\n=== NOTES DE VISITE ===' || E'\n' ||
    COALESCE(visit_record.notes, 'Aucune note'),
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
    'client_name', visit_record.pv_name,
    'message', 'Client créé avec succès. Tous les champs disponibles ont été remplis.'
  ) INTO result;

  RETURN result;
END;
$$;

COMMENT ON FUNCTION convert_visit_to_client(uuid) IS 
'Convertit une visite médicale en client avec mapping complet.
Mapping avec underscores corrects:
- dealer_name -> buyer_1_name (Nom Dealer)
- dealer_phone -> buyer_1_phone (Téléphone Dealer)
- buyer_name -> contact_person (Contact Principal)
- Toutes les infos -> notes structurées';
