-- Correction du mapping des champs lors de la conversion visite -> client
-- buyer_name doit aller dans buyer1_name (Nom Acheteur 1)
-- dealer_name doit aller dans contact_person (Contact Principal)
-- buyer_function doit aller dans buyer1_function (Fonction Acheteur 1)
-- dealer_phone doit aller dans buyer1_phone (Téléphone Acheteur 1)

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

  -- Déterminer le type de client
  IF visit_record.pv_type = 'Parapharmacie' THEN
    client_type_value := 'Parapharmacie';
  ELSE
    client_type_value := 'Pharmacie';
  END IF;

  -- Créer le nouveau client avec le MAPPING CORRECT
  INSERT INTO clients (
    name,
    city,
    address,
    phone,
    email,
    type,
    contact_person,        -- Dealer Name ici (Contact Principal)
    buyer1_name,          -- Buyer Name ici (Nom Acheteur 1)
    buyer1_function,      -- Buyer Function ici
    buyer1_phone,         -- Dealer Phone ici (Téléphone Acheteur 1)
    notes,
    creation_date
  )
  VALUES (
    visit_record.pv_name,
    COALESCE(visit_record.city, ''),
    COALESCE(visit_record.address, ''),
    COALESCE(visit_record.phone, ''),
    '',
    client_type_value::client_type,
    COALESCE(visit_record.dealer_name, ''),        -- Dealer -> Contact Principal
    COALESCE(visit_record.buyer_name, ''),         -- Buyer -> Nom Acheteur 1
    COALESCE(visit_record.buyer_function, ''),     -- Fonction -> Fonction Acheteur 1
    COALESCE(visit_record.dealer_phone, ''),       -- Tél Dealer -> Tél Acheteur 1
    'Converti depuis visite du ' || TO_CHAR(visit_record.visit_date, 'DD/MM/YYYY') || E'\n' ||
    'Délégué: ' || COALESCE(
      (SELECT name FROM profiles WHERE id = visit_record.delegate_id LIMIT 1), 
      'Inconnu'
    ) || E'\n' ||
    COALESCE('Stock: ' || visit_record.current_stock || E'\n', '') ||
    COALESCE(visit_record.notes, ''),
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
    'message', 'Client créé avec succès'
  ) INTO result;

  RETURN result;
END;
$$;

-- Vérification : afficher la structure de la table clients
SELECT 
  column_name, 
  data_type,
  column_default,
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'clients' 
AND column_name IN ('contact_person', 'buyer1_name', 'buyer1_function', 'buyer1_phone')
ORDER BY ordinal_position;
