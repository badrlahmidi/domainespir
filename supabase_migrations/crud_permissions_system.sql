-- =====================================================
-- MIGRATION: Système de Permissions CRUD Granulaires
-- Date: 2026-02-04
-- Description: Mise à jour vers un système CRUD complet
--              pour un contrôle total depuis l'interface admin
-- =====================================================

-- =====================================================
-- LISTE COMPLÈTE DES PERMISSIONS DISPONIBLES
-- =====================================================
/*
DASHBOARD:
  - dashboard.view            = Voir le tableau de bord

CLIENTS:
  - clients.view              = Consulter les clients
  - clients.create            = Créer des clients
  - clients.edit              = Modifier des clients
  - clients.delete            = Supprimer des clients
  - clients.export            = Exporter en PDF/Excel
  - clients.manage            = Accès admin complet (inclut tout)

PRODUITS/ARTICLES:
  - products.view             = Consulter les produits
  - products.create           = Créer des produits
  - products.edit             = Modifier des produits
  - products.delete           = Supprimer des produits
  - products.export           = Exporter en PDF/Excel
  - products.manage           = Accès admin complet (inclut tout)

STOCK:
  - stock.view                = Consulter le stock
  - stock.adjust              = Ajuster le stock
  - stock.export              = Exporter en PDF/Excel
  - stock.manage              = Accès admin complet (inclut tout)

POINT DE VENTE:
  - pos.access                = Accéder au POS

COMMANDES:
  - orders.view.own           = Voir ses propres commandes
  - orders.view.all           = Voir toutes les commandes
  - orders.create             = Créer des commandes
  - orders.edit               = Modifier des commandes
  - orders.delete             = Supprimer des commandes
  - orders.cancel             = Annuler des commandes
  - orders.export             = Exporter en PDF/Excel
  - orders.manage             = Accès admin complet (inclut tout)

BONS DE LIVRAISON:
  - deliverynotes.view        = Consulter les BL
  - deliverynotes.create      = Créer des BL
  - deliverynotes.edit        = Modifier des BL
  - deliverynotes.delete      = Supprimer des BL
  - deliverynotes.export      = Exporter en PDF/Excel
  - deliverynotes.manage      = Accès admin complet (inclut tout)

FACTURES:
  - invoices.view             = Consulter les factures
  - invoices.create           = Créer des factures
  - invoices.edit             = Modifier des factures
  - invoices.delete           = Supprimer des factures
  - invoices.export           = Exporter en PDF/Excel
  - invoices.manage           = Accès admin complet (inclut tout)

AVOIRS:
  - creditnotes.view          = Consulter les avoirs
  - creditnotes.create        = Créer des avoirs
  - creditnotes.edit          = Modifier des avoirs
  - creditnotes.delete        = Supprimer des avoirs
  - creditnotes.export        = Exporter en PDF/Excel
  - creditnotes.manage        = Accès admin complet (inclut tout)

VISITES DPD:
  - visits.view               = Consulter les visites
  - visits.create             = Créer des visites
  - visits.edit               = Modifier ses visites
  - visits.delete             = Supprimer ses visites
  - visits.export             = Exporter en PDF/Excel
  - visits.manage             = Gérer toutes les visites

RELANCES:
  - followups.view            = Consulter les relances
  - followups.create          = Créer des relances
  - followups.edit            = Modifier des relances
  - followups.delete          = Supprimer des relances
  - followups.manage          = Accès admin complet (inclut tout)

RAPPORTS:
  - reports.view              = Consulter les rapports
  - reports.export            = Exporter les rapports

PARAMÈTRES:
  - settings.view.company     = Voir les infos société
  - settings.edit.company     = Modifier les infos société
  - settings.view.documents   = Voir les paramètres documents
  - settings.edit.documents   = Modifier les paramètres documents
  - settings.view.taxes       = Voir les taux de TVA
  - settings.edit.taxes       = Modifier les taux de TVA
  - settings.view.payments    = Voir les méthodes de paiement
  - settings.edit.payments    = Modifier les méthodes de paiement
  - settings.view.users       = Voir les utilisateurs
  - settings.manage.users     = Gérer les utilisateurs
  - settings.view.permissions = Voir les permissions
  - settings.edit.permissions = Modifier les permissions
*/

-- =====================================================
-- CONFIGURATION PAR DÉFAUT DES RÔLES
-- =====================================================

-- Gérant: Accès complet sauf paramètres système
DELETE FROM role_permissions WHERE role = 'Gérant';
INSERT INTO role_permissions (role, permissions) VALUES
('Gérant', ARRAY[
  -- Dashboard
  'dashboard.view',
  
  -- Clients - accès complet
  'clients.view',
  'clients.create',
  'clients.edit',
  'clients.delete',
  'clients.export',
  
  -- Produits - accès complet
  'products.view',
  'products.create',
  'products.edit',
  'products.delete',
  'products.export',
  
  -- Stock - accès complet
  'stock.view',
  'stock.adjust',
  'stock.export',
  
  -- POS
  'pos.access',
  
  -- Commandes - accès complet
  'orders.view.own',
  'orders.view.all',
  'orders.create',
  'orders.edit',
  'orders.delete',
  'orders.cancel',
  'orders.export',
  
  -- Bons de livraison - accès complet
  'deliverynotes.view',
  'deliverynotes.create',
  'deliverynotes.edit',
  'deliverynotes.delete',
  'deliverynotes.export',
  
  -- Factures - accès complet
  'invoices.view',
  'invoices.create',
  'invoices.edit',
  'invoices.delete',
  'invoices.export',
  
  -- Avoirs - accès complet
  'creditnotes.view',
  'creditnotes.create',
  'creditnotes.edit',
  'creditnotes.delete',
  'creditnotes.export',
  
  -- Visites - accès complet
  'visits.view',
  'visits.create',
  'visits.edit',
  'visits.delete',
  'visits.export',
  'visits.manage',
  
  -- Relances - accès complet
  'followups.view',
  'followups.create',
  'followups.edit',
  'followups.delete',
  
  -- Rapports
  'reports.view',
  'reports.export'
]::text[])
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- Commercial: Accès limité, peut créer clients mais pas modifier/supprimer
DELETE FROM role_permissions WHERE role = 'Commercial';
INSERT INTO role_permissions (role, permissions) VALUES
('Commercial', ARRAY[
  -- Dashboard
  'dashboard.view',
  
  -- Clients - peut créer mais pas modifier ni supprimer
  'clients.view',
  'clients.create',
  -- PAS clients.edit ni clients.delete
  
  -- Produits - consultation uniquement (PAS de create/edit/delete)
  'products.view',
  
  -- POS - accès complet
  'pos.access',
  
  -- Commandes - ses propres commandes + créer
  'orders.view.own',
  'orders.create',
  
  -- Visites
  'visits.view',
  'visits.create',
  'visits.edit',
  
  -- Relances
  'followups.view',
  'followups.create'
]::text[])
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- Délégué: Accès aux visites principalement
DELETE FROM role_permissions WHERE role = 'Délégué';
INSERT INTO role_permissions (role, permissions) VALUES
('Délégué', ARRAY[
  -- Dashboard
  'dashboard.view',
  
  -- Clients - consultation uniquement
  'clients.view',
  
  -- Visites - accès complet
  'visits.view',
  'visits.create',
  'visits.edit',
  'visits.delete',
  'visits.export',
  
  -- Relances
  'followups.view',
  'followups.create',
  'followups.edit'
]::text[])
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- Reception: Gestion des livraisons et stock
DELETE FROM role_permissions WHERE role = 'Reception';
INSERT INTO role_permissions (role, permissions) VALUES
('Reception', ARRAY[
  -- Dashboard
  'dashboard.view',
  
  -- Clients - consultation
  'clients.view',
  
  -- Produits - consultation
  'products.view',
  
  -- Stock - accès complet
  'stock.view',
  'stock.adjust',
  'stock.export',
  
  -- Commandes - consultation toutes
  'orders.view.all',
  
  -- Bons de livraison - accès complet
  'deliverynotes.view',
  'deliverynotes.create',
  'deliverynotes.edit',
  'deliverynotes.export'
]::text[])
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- Logistique: Gestion des livraisons
DELETE FROM role_permissions WHERE role = 'Logistique';
INSERT INTO role_permissions (role, permissions) VALUES
('Logistique', ARRAY[
  -- Dashboard
  'dashboard.view',
  
  -- Clients - consultation
  'clients.view',
  
  -- Produits - consultation
  'products.view',
  
  -- Stock - consultation
  'stock.view',
  
  -- Commandes - consultation toutes
  'orders.view.all',
  
  -- Bons de livraison - accès complet
  'deliverynotes.view',
  'deliverynotes.create',
  'deliverynotes.edit',
  'deliverynotes.export'
]::text[])
ON CONFLICT (role) 
DO UPDATE SET 
  permissions = EXCLUDED.permissions,
  updated_at = NOW();


-- =====================================================
-- VÉRIFICATION
-- =====================================================

-- Afficher toutes les permissions par rôle
SELECT 
  role, 
  permissions,
  array_length(permissions, 1) as nombre_permissions,
  updated_at
FROM role_permissions 
WHERE role IN ('Gérant', 'Commercial', 'Délégué', 'Reception', 'Logistique')
ORDER BY role;


-- =====================================================
-- NOTES IMPORTANTES
-- =====================================================
/*
🔐 HIÉRARCHIE DES PERMISSIONS:
   Les permissions .manage incluent automatiquement toutes les autres
   permissions du même module (géré côté frontend).
   
   Exemple: clients.manage = clients.view + clients.create + 
            clients.edit + clients.delete + clients.export

📋 MODIFICATION DES PERMISSIONS:
   L'administrateur peut modifier toutes ces permissions depuis
   l'interface Paramètres → Permissions pour chaque rôle.

🔄 SYNCHRONISATION:
   Les changements sont appliqués en temps réel grâce aux 
   subscriptions Supabase Realtime.

⚠️ ADMIN:
   Le rôle Admin a TOUTES les permissions par défaut
   (géré côté code, pas en base de données).
*/

-- FIN DE LA MIGRATION
