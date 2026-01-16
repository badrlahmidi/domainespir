-- SÉCURITÉ CRITIQUE: Supprimer toutes les permissions settings.* des rôles non-Admin

UPDATE role_permissions
SET permissions = (
  SELECT array_agg(p)
  FROM unnest(permissions) AS p
  WHERE NOT p LIKE 'settings.%'
)
WHERE role != 'Admin'
  AND EXISTS (
    SELECT 1
    FROM unnest(permissions) AS p
    WHERE p LIKE 'settings.%'
  );

-- Vérifier qu'aucun rôle non-Admin n'a de permissions settings.*
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM role_permissions
    WHERE role != 'Admin'
      AND EXISTS (
        SELECT 1
        FROM unnest(permissions) AS p
        WHERE p LIKE 'settings.%'
      )
  ) THEN
    RAISE EXCEPTION 'ALERTE SÉCURITÉ: Des rôles non-Admin ont encore des permissions settings.*';
  END IF;
  
  RAISE NOTICE 'Nettoyage terminé. Aucune permission settings.* trouvée pour les rôles non-Admin.';
END $$;
