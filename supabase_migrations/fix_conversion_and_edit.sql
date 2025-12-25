-- Fix 1: Corriger la fonction de conversion pour le type client_type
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

  -- Déterminer le type de client (Pharmacie ou Parapharmacie)
  IF visit_record.pv_type = 'Parapharmacie' THEN
    client_type_value := 'Parapharmacie';
  ELSE
    client_type_value := 'Pharmacie';
  END IF;

  -- Créer le nouveau client avec CAST explicite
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
    client_type_value::client_type,  -- CAST explicite vers le type enum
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

-- Vérifier les types client_type disponibles
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'client_type'::regtype
ORDER BY enumsortorder;
