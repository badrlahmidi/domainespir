-- =====================================================
-- MIGRATION: Configuration des Permissions Granulaires
-- Date: 2026-01-18
-- Description: Configure les permissions pour le rôle Commercial
--              avec accès en lecture seule aux clients
-- =====================================================

-- Étape 1: Nettoyer les anciennes permissions pour Commercial
-- ============================================================
DELETE FROM role_permissions 
WHERE role = 'Commercial' 
AND permissions IN ('clients.view', 'clients.manage', 'pos.access');

-- Étape 2: Ajouter les nouvelles permissions pour Commercial
-- ============================================================

-- ✅ CLIENTS: Lecture seule (peut voir mais ne peut PAS modifier/supprimer)
INSERT INTO role_permissions (role, permissions) VALUES
('Commercial', 'clients.view')      -- Voir la liste et les détails des clients
ON CONFLICT (role, permissions) DO NOTHING;

-- ✅ POS: Accès complet au Point de Vente
INSERT INTO role_permissions (role, permissions) VALUES
('Commercial', 'pos.access')        -- Accès au module POS pour créer des commandes
ON CONFLICT (role, permissions) DO NOTHING;

-- ✅ COMMANDES: Voir ses propres commandes
INSERT INTO role_permissions (role, permissions) VALUES
('Commercial', 'orders.view.own')   -- Voir uniquement ses propres commandes
ON CONFLICT (role, permissions) DO NOTHING;

-- ✅ VISITES: Accès complet aux visites médicales
INSERT INTO role_permissions (role, permissions) VALUES
('Commercial', 'visits.view'),      -- Voir les visites
('Commercial', 'visits.create'),    -- Créer des visites
('Commercial', 'visits.edit'),      -- Modifier ses visites
('Commercial', 'visits.manage')     -- Gestion complète des visites
ON CONFLICT (role, permissions) DO NOTHING;

-- ✅ DASHBOARD: Accès au tableau de bord
INSERT INTO role_permissions (role, permissions) VALUES
('Commercial', 'dashboard.view')    -- Voir le tableau de bord
ON CONFLICT (role, permissions) DO NOTHING;


-- Étape 3: Configuration pour le rôle Délégué (similaire à Commercial)
-- ========================================================================

DELETE FROM role_permissions 
WHERE role = 'Délégué' 
AND permissions IN ('clients.view', 'clients.manage', 'pos.access');

INSERT INTO role_permissions (role, permissions) VALUES
('Délégué', 'clients.view'),
('Délégué', 'visits.view'),
('Délégué', 'visits.create'),
('Délégué', 'visits.edit'),
('Délégué', 'visits.manage'),
('Délégué', 'dashboard.view')
ON CONFLICT (role, permissions) DO NOTHING;


-- Étape 4: Configuration pour le rôle Gérant (accès complet)
-- ================================================================

DELETE FROM role_permissions 
WHERE role = 'Gérant' 
AND permissions LIKE 'clients.%';

INSERT INTO role_permissions (role, permissions) VALUES
('Gérant', 'clients.view'),        -- Voir les clients
('Gérant', 'clients.manage'),      -- Modifier/Supprimer les clients
('Gérant', 'pos.access'),          -- Accès POS
('Gérant', 'orders.view.all'),     -- Voir toutes les commandes
('Gérant', 'orders.manage'),       -- Gérer les commandes
('Gérant', 'visits.view'),
('Gérant', 'visits.create'),
('Gérant', 'visits.edit'),
('Gérant', 'visits.manage'),
('Gérant', 'dashboard.view'),
('Gérant', 'products.view'),
('Gérant', 'products.manage'),
('Gérant', 'stock.view'),
('Gérant', 'stock.manage'),
('Gérant', 'deliverynotes.view'),
('Gérant', 'deliverynotes.manage'),
('Gérant', 'invoices.view'),
('Gérant', 'invoices.manage'),
('Gérant', 'reports.view')
ON CONFLICT (role, permissions) DO NOTHING;


-- Étape 5: Vérification des permissions
-- ========================================

-- Afficher toutes les permissions pour Commercial
SELECT role, permissions, created_at 
FROM role_permissions 
WHERE role = 'Commercial'
ORDER BY permissions;

-- Afficher toutes les permissions pour Délégué
SELECT role, permissions, created_at 
FROM role_permissions 
WHERE role = 'Délégué'
ORDER BY permissions;

-- Afficher toutes les permissions pour Gérant
SELECT role, permissions, created_at 
FROM role_permissions 
WHERE role = 'Gérant'
ORDER BY permissions;


-- Étape 6: Notes importantes
-- ============================
/*
COMPORTEMENT ATTENDU APRÈS CETTE MIGRATION:

✅ COMMERCIAL:
   - Peut voir tous les clients (lecture seule)
   - Peut accéder au POS et créer des commandes
   - Peut gérer ses visites médicales
   - NE PEUT PAS modifier ou supprimer des clients
   - Les boutons "Éditer" et "Supprimer" seront masqués dans l'interface

✅ DÉLÉGUÉ:
   - Peut voir les clients (lecture seule)
   - Peut gérer les visites médicales
   - PAS d'accès au POS
   - NE PEUT PAS modifier ou supprimer des clients

✅ GÉRANT:
   - Accès complet à tous les modules
   - Peut modifier et supprimer des clients
   - Peut gérer les commandes, le stock, les produits

✅ ADMIN:
   - Accès total sans restriction
   - Peut gérer les permissions
*/

-- FIN DE LA MIGRATION