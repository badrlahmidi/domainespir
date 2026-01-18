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
AND (
  permissions @> '"clients.view"'::jsonb OR
  permissions @> '"clients.manage"'::jsonb OR
  permissions @> '"pos.access"'::jsonb
);

-- Étape 2: Ajouter les nouvelles permissions pour Commercial
-- ============================================================

-- ✅ Configuration complète pour Commercial
INSERT INTO role_permissions (role, permissions) VALUES
('Commercial', '[
  "clients.view",
  "pos.access",
  "orders.view.own",
  "visits.view",
  "visits.create",
  "visits.edit",
  "visits.manage",
  "dashboard.view"
]'::jsonb)
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- Étape 3: Configuration pour le rôle Délégué
-- ============================================
INSERT INTO role_permissions (role, permissions) VALUES
('Délégué', '[
  "clients.view",
  "visits.view",
  "visits.create",
  "visits.edit",
  "visits.manage",
  "dashboard.view"
]'::jsonb)
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- Étape 4: Configuration pour le rôle Gérant (accès complet)
-- ===========================================================
INSERT INTO role_permissions (role, permissions) VALUES
('Gérant', '[
  "dashboard.view",
  "clients.view",
  "clients.manage",
  "products.view",
  "products.manage",
  "stock.view",
  "stock.manage",
  "orders.view.own",
  "orders.view.all",
  "orders.manage",
  "pos.access",
  "deliverynotes.view",
  "deliverynotes.manage",
  "invoices.view",
  "invoices.manage",
  "visits.view",
  "visits.create",
  "visits.edit",
  "visits.manage",
  "reports.view"
]'::jsonb)
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- Étape 5: Vérification des permissions
-- ======================================

-- Afficher toutes les permissions pour Commercial
SELECT 
  role, 
  permissions,
  created_at,
  updated_at
FROM role_permissions 
WHERE role = 'Commercial';

-- Afficher toutes les permissions pour Délégué
SELECT 
  role, 
  permissions,
  created_at,
  updated_at
FROM role_permissions 
WHERE role = 'Délégué';

-- Afficher toutes les permissions pour Gérant
SELECT 
  role, 
  permissions,
  created_at,
  updated_at
FROM role_permissions 
WHERE role = 'Gérant';


-- Étape 6: Compter les permissions par rôle
-- ==========================================
SELECT 
  role,
  jsonb_array_length(permissions) as nombre_permissions
FROM role_permissions
WHERE role IN ('Commercial', 'Délégué', 'Gérant')
ORDER BY role;


-- Étape 7: Notes importantes
-- ===========================
/*
COMPORTEMENT ATTENDU APRÈS CETTE MIGRATION:

✅ COMMERCIAL (8 permissions):
   - clients.view          → Voir les clients (lecture seule)
   - pos.access            → Accéder au POS
   - orders.view.own       → Voir ses propres commandes
   - visits.view           → Voir les visites
   - visits.create         → Créer des visites
   - visits.edit           → Modifier des visites
   - visits.manage         → Gérer les visites
   - dashboard.view        → Voir le tableau de bord

✅ DÉLÉGUÉ (6 permissions):
   - clients.view          → Voir les clients (lecture seule)
   - visits.view           → Voir les visites
   - visits.create         → Créer des visites
   - visits.edit           → Modifier des visites
   - visits.manage         → Gérer les visites
   - dashboard.view        → Voir le tableau de bord

✅ GÉRANT (19 permissions):
   - Accès complet à tous les modules sauf settings

✅ ADMIN:
   - Accès total sans restriction (géré par le code, pas la DB)
*/

-- FIN DE LA MIGRATION