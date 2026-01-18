-- Initialiser les permissions pour tous les rôles si elles n'existent pas

INSERT INTO role_permissions (role, permissions, updated_at)
VALUES
  ('Admin', ARRAY[
    'dashboard.view',
    'clients.view', 'clients.manage',
    'products.view', 'products.manage',
    'stock.view', 'stock.manage',
    'pos.access',
    'orders.view.all', 'orders.manage',
    'deliverynotes.view', 'deliverynotes.manage',
    'invoices.view', 'invoices.manage',
    'creditnotes.view', 'creditnotes.manage',
    'visits.view', 'visits.create', 'visits.edit', 'visits.delete', 'visits.manage',
    'reports.view',
    'settings.view.company', 'settings.view.documents', 'settings.view.users', 'settings.view.permissions'
  ], NOW()),
  
  ('Gérant', ARRAY[
    'dashboard.view',
    'clients.view', 'clients.manage',
    'products.view', 'products.manage',
    'stock.view', 'stock.manage',
    'pos.access',
    'orders.view.all', 'orders.manage',
    'deliverynotes.view', 'deliverynotes.manage',
    'invoices.view', 'invoices.manage',
    'creditnotes.view', 'creditnotes.manage',
    'visits.view', 'visits.create', 'visits.edit',
    'reports.view',
    'settings.view.company'
  ], NOW()),
  
  ('Commercial', ARRAY[
    'products.view',
    'pos.access',
    'orders.view.own',
    'visits.view', 'visits.create', 'visits.edit'
  ], NOW()),
  
  ('Reception', ARRAY[
    'dashboard.view',
    'clients.view',
    'products.view',
    'stock.view',
    'pos.access',
    'orders.view.all', 'orders.manage',
    'deliverynotes.view'
  ], NOW()),
  
  ('Délégué', ARRAY[
    'dashboard.view',
    'clients.view', 'clients.manage',
    'products.view',
    'orders.view.own',
    'visits.view', 'visits.create', 'visits.edit'
  ], NOW()),
  
  ('Logistique', ARRAY[
    'dashboard.view',
    'stock.view', 'stock.manage',
    'orders.view.all',
    'deliverynotes.view', 'deliverynotes.manage'
  ], NOW())
ON CONFLICT (role) DO UPDATE 
SET permissions = EXCLUDED.permissions,
    updated_at = NOW();
