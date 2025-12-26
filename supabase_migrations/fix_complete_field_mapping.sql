-- Migration pour assurer le mapping complet de TOUS les champs lors de la conversion visite -> client
-- Date: 2024-12-26
-- Description: Mappe tous les champs disponibles de medical_visits vers clients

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

  -- Créer le nouveau client avec TOUS les champs mappés
  INSERT INTO clients (
    name,                 -- Nom du point de vente
    city,                 -- Ville
    address,              -- Adresse complète
    phone,                -- Téléphone principal
    email,                -- Email (vide par défaut)
    type,                 -- Type de client
    contact_person,       -- Contact principal (depuis buyer_name)
    manager_name,         -- Nom du gérant (vide, à compléter manuellement)
    manager_phone,        -- Téléphone gérant (vide, à compléter manuellement)
    buyer1_name,          -- Dealer Name -> Nom Dealer (anciennement Acheteur 1)
    buyer1_phone,         -- Dealer Phone -> Téléphone Dealer (anciennement Acheteur 1)
    buyer2_name,          -- Buyer Name -> Nom Acheteur 2 (si différent du contact)
    buyer2_phone,         -- Buyer Phone (vide, à compléter si besoin)
    notes,                -- Notes enrichies avec infos de la visite
    creation_date         -- Date de création
  )
  VALUES (
    -- Nom du client (nom du point de vente)
    visit_record.pv_name,
    
    -- Ville
    COALESCE(visit_record.city, ''),
    
    -- Adresse complète (address + quarter si disponible)
    CASE 
      WHEN visit_record.pv_quarter IS NOT NULL AND visit_record.pv_quarter != '' 
      THEN COALESCE(visit_record.address, '') || ', ' || visit_record.pv_quarter
      ELSE COALESCE(visit_record.address, '')
    END,
    
    -- Téléphone principal
    COALESCE(visit_record.phone, ''),
    
    -- Email (vide)
    '',
    
    -- Type de client
    client_type_value::client_type,
    
    -- Contact Principal (depuis buyer_name)
    COALESCE(visit_record.buyer_name, ''),
    
    -- Nom du Gérant (vide - à compléter manuellement)
    '',
    
    -- Téléphone du Gérant (vide - à compléter manuellement)
    '',
    
    -- Nom Dealer (anciennement Acheteur 1) - depuis dealer_name
    COALESCE(visit_record.dealer_name, ''),
    
    -- Téléphone Dealer (anciennement Acheteur 1) - depuis dealer_phone
    COALESCE(visit_record.dealer_phone, ''),
    
    -- Nom Acheteur 2 (depuis buyer_name si différent)
    -- On peut laisser vide ou copier buyer_name
    '',
    
    -- Téléphone Acheteur 2 (vide - à compléter si besoin)
    '',
    
    -- Notes enrichies avec toutes les informations de la visite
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
    
    -- Date de création
    NOW()
  )
  RETURNING id INTO new_client_id;

  -- Mettre à jour la visite pour marquer comme convertie
  UPDATE medical_visits
  SET 
    converted_to_client = true,
    converted_at = NOW(),
    client_id = new_client_id
  WHERE id = visit_id;

  -- Retourner le résultat avec redirection
  SELECT json_build_object(
    'success', true,
    'client_id', new_client_id,
    'client_name', visit_record.pv_name,
    'message', 'Client créé avec succès. Tous les champs disponibles ont été remplis.',
    'redirect_url', '/clients/modifier/' || new_client_id
  ) INTO result;

  RETURN result;
END;
$$;

-- Ajouter un commentaire sur la fonction
COMMENT ON FUNCTION convert_visit_to_client(uuid) IS 
'Convertit une visite médicale en client avec mapping complet de tous les champs disponibles.
Mapping:
- pv_name -> name
- city -> city
- address + pv_quarter -> address
- phone -> phone
- buyer_name -> contact_person (Contact Principal)
- dealer_name -> buyer1_name (Nom Dealer)
- dealer_phone -> buyer1_phone (Téléphone Dealer)
- Toutes les infos de visite -> notes (structurées)';
