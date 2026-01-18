-- =====================================================
-- MIGRATION: Configuration des Permissions Granulaires
-- Date: 2026-01-18
-- Description: Configure les permissions pour le rôle Commercial
--              avec accès en lecture seule aux clients
-- =====================================================

-- Étape 1: Nettoyer les anciennes permissions pour Commercial
-- ============================================================
DELETE FROM role_permissions 
WHERE role = 'Commercial';

-- Étape 2: Ajouter les nouvelles permissions pour Commercial
-- ============================================================

-- ✅ Configuration complète pour Commercial
INSERT INTO role_permissions (role, permissions) VALUES
('Commercial', ARRAY[
  'clients.view',
  'pos.access',
  'orders.view.own',
  'visits.view',
  'visits.create',
  'visits.edit',
  'visits.manage',
  'dashboard.view'
]::text[])
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- Étape 3: Configuration pour le rôle Délégué
-- ============================================
DELETE FROM role_permissions 
WHERE role = 'Délégué';

INSERT INTO role_permissions (role, permissions) VALUES
('Délégué', ARRAY[
  'clients.view',
  'visits.view',
  'visits.create',
  'visits.edit',
  'visits.manage',
  'dashboard.view'
]::text[])
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- Étape 4: Configuration pour le rôle Gérant (accès complet)
-- ===========================================================
DELETE FROM role_permissions 
WHERE role = 'Gérant';

INSERT INTO role_permissions (role, permissions) VALUES
('Gérant', ARRAY[
  'dashboard.view',
  'clients.view',
  'clients.manage',
  'products.view',
  'products.manage',
  'stock.view',
  'stock.manage',
  'orders.view.own',
  'orders.view.all',
  'orders.manage',
  'pos.access',
  'deliverynotes.view',
  'deliverynotes.manage',
  'invoices.view',
  'invoices.manage',
  'visits.view',
  'visits.create',
  'visits.edit',
  'visits.manage',
  'reports.view'
]::text[])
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
  array_length(permissions, 1) as nombre_permissions,
  updated_at
FROM role_permissions 
WHERE role = 'Commercial';

-- Afficher toutes les permissions pour Délégué
SELECT 
  role, 
  permissions,
  array_length(permissions, 1) as nombre_permissions,
  updated_at
FROM role_permissions 
WHERE role = 'Délégué';

-- Afficher toutes les permissions pour Gérant
SELECT 
  role, 
  permissions,
  array_length(permissions, 1) as nombre_permissions,
  updated_at
FROM role_permissions 
WHERE role = 'Gérant';


-- Étape 6: Résumé global
-- =======================
SELECT 
  role,
  array_length(permissions, 1) as nombre_permissions,
  updated_at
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
   
   ❌ NE PEUT PAS:
   - clients.manage        → Modifier/Supprimer des clients
   - products.*            → Gérer les produits
   - stock.*               → Gérer le stock

✅ DÉLÉGUÉ (6 permissions):
   - clients.view          → Voir les clients (lecture seule)
   - visits.view           → Voir les visites
   - visits.create         → Créer des visites
   - visits.edit           → Modifier des visites
   - visits.manage         → Gérer les visites
   - dashboard.view        → Voir le tableau de bord
   
   ❌ NE PEUT PAS:
   - pos.access            → Accéder au POS
   - clients.manage        → Modifier/Supprimer des clients

✅ GÉRANT (19 permissions):
   - Accès complet à tous les modules sauf settings
   - Peut modifier/supprimer des clients
   - Peut gérer stock, produits, commandes

✅ ADMIN:
   - Accès total sans restriction (géré par le code, pas la DB)
   - Peut accéder aux settings et gérer les permissions
   

🔄 APRÈS L'EXÉCUTION:
1. Déconnectez-vous de l'application
2. Reconnectez-vous avec le compte Commercial
3. Vérifiez que:
   - La liste des clients charge dans le POS ✅
   - Les boutons "Modifier" et "Supprimer" sont masqués ✅
   - Le menu "Point de Vente" est visible ✅
   - Le menu "Visites DPD" est visible ✅
*/

-- FIN DE LA MIGRATION

-- 🎉 SUCCESS: Les permissions ont été configurées avec succès!