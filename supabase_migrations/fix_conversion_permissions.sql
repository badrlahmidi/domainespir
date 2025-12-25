-- Fix pour la fonction de conversion avec les vrais rôles du système
-- Au lieu de 'Responsable', on utilise les rôles existants comme Admin, Reception, etc.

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
  -- Vérifier que l'utilisateur a les permissions
  -- Utiliser les rôles REELS de votre système
  IF NOT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('Admin', 'Gérant')  -- Adapté aux rôles réels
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
    client_type_value::client_type,
    COALESCE(visit_record.buyer_name, visit_record.dealer_name, ''),
    'Converti depuis visite du ' || TO_CHAR(visit_record.visit_date, 'DD/MM/YYYY') || E'\n' || 
    'Délégué: ' || COALESCE(
      (SELECT name FROM profiles WHERE id = visit_record.delegate_id LIMIT 1), 
      'Inconnu'
    ) || E'\n' || 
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
    'message', 'Client créé avec succès'
  ) INTO result;

  RETURN result;
END;
$$;

-- Mettre à jour aussi les policies RLS pour utiliser les bons rôles
DROP POLICY IF EXISTS "Délégués peuvent voir leurs visites" ON medical_visits;
DROP POLICY IF EXISTS "Délégués peuvent créer des visites" ON medical_visits;
DROP POLICY IF EXISTS "Délégués peuvent modifier leurs visites" ON medical_visits;
DROP POLICY IF EXISTS "Admin et Responsable peuvent supprimer" ON medical_visits;

-- Policy 1: Les délégués voient leurs visites, Admin et Gérant voient tout
CREATE POLICY "Visibilité des visites selon rôle"
ON medical_visits
FOR SELECT
TO authenticated
USING (
  delegate_id = auth.uid()
  OR 
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('Admin', 'Gérant')
  )
);

-- Policy 2: Création de visites
CREATE POLICY "Création des visites"
ON medical_visits
FOR INSERT
TO authenticated
WITH CHECK (
  delegate_id = auth.uid()
  OR 
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('Admin', 'Gérant', 'Délégué')
  )
);

-- Policy 3: Modification des visites
CREATE POLICY "Modification des visites"
ON medical_visits
FOR UPDATE
TO authenticated
USING (
  delegate_id = auth.uid()
  OR 
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('Admin', 'Gérant')
  )
);

-- Policy 4: Suppression des visites (Admin et Gérant uniquement)
CREATE POLICY "Suppression des visites"
ON medical_visits
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('Admin', 'Gérant')
  )
);

-- Vérifier les rôles disponibles dans votre système
SELECT DISTINCT role FROM profiles ORDER BY role;
