import { useAuth } from '../context/AuthContext';
import { usePermissionsContext } from '../context/PermissionsContext';
import { PERMISSION_HIERARCHY, Permission } from '@/types';

export const usePermissions = () => {
  const { currentUser } = useAuth();
  const { hasPermission, permissionsMap } = usePermissionsContext();

  /**
   * Vérifie si une permission est accordée (directement ou via hiérarchie "manage")
   */
  const can = (permission: string): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    
    // Vérification directe
    if (hasPermission(currentUser.role, permission as Permission)) {
      return true;
    }
    
    // Vérification via hiérarchie (permission "manage" couvre les sous-permissions)
    const userPerms = permissionsMap[currentUser.role] || [];
    for (const [manageKey, coveredPerms] of Object.entries(PERMISSION_HIERARCHY)) {
      if (userPerms.includes(manageKey as Permission) && coveredPerms.includes(permission as Permission)) {
        return true;
      }
    }
    
    return false;
  };

  /**
   * Vérifie si l'utilisateur peut accéder à un module
   */
  const canAccess = (
    module:
      | 'dashboard'
      | 'clients'
      | 'products'
      | 'stock'
      | 'orders'
      | 'delivery_notes'
      | 'invoices'
      | 'creditnotes'
      | 'visits'
      | 'followups'
      | 'settings'
      | 'reports'
  ) => {
    if (!currentUser) return false;

    // Admin a tous les accès
    if (currentUser.role === 'Admin') return true;

    // Mapping module → permissions requises (au moins une)
    const permissionMap: Record<string, string[]> = {
      dashboard: ['dashboard.view'],
      clients: ['clients.view', 'clients.create', 'clients.edit', 'clients.delete', 'clients.manage'],
      products: ['products.view', 'products.create', 'products.edit', 'products.delete', 'products.manage'],
      stock: ['stock.view', 'stock.adjust', 'stock.manage'],
      orders: [
        'orders.view.own',
        'orders.view.all',
        'orders.create',
        'orders.edit',
        'orders.manage',
        'pos.access',
      ],
      delivery_notes: ['deliverynotes.view', 'deliverynotes.create', 'deliverynotes.edit', 'deliverynotes.manage'],
      invoices: ['invoices.view', 'invoices.create', 'invoices.edit', 'invoices.manage'],
      creditnotes: ['creditnotes.view', 'creditnotes.create', 'creditnotes.edit', 'creditnotes.manage'],
      visits: [
        'visits.view',
        'visits.create',
        'visits.edit',
        'visits.delete',
        'visits.manage',
      ],
      followups: ['followups.view', 'followups.create', 'followups.edit', 'followups.manage'],
      reports: ['reports.view', 'reports.export'],
      settings: [
        'settings.view.company',
        'settings.edit.company',
        'settings.view.users',
        'settings.manage.users',
        'settings.view.documents',
        'settings.edit.documents',
        'settings.view.permissions',
        'settings.edit.permissions',
        'settings.view.taxes',
        'settings.edit.taxes',
        'settings.view.payments',
        'settings.edit.payments',
      ],
    };

    // SÉCURITÉ CRITIQUE: Accès settings réservé UNIQUEMENT aux Admins
    if (module === 'settings') {
      return false;
    }

    const requiredPermissions = permissionMap[module];
    if (!requiredPermissions) return false;

    // Retourne true si l'utilisateur a AU MOINS UNE des permissions requises
    return requiredPermissions.some(p => can(p));
  };

  /**
   * Helpers pour vérifications CRUD rapides sur un module
   */
  const canView = (module: string): boolean => can(`${module}.view`);
  const canCreate = (module: string): boolean => can(`${module}.create`);
  const canEdit = (module: string): boolean => can(`${module}.edit`);
  const canDelete = (module: string): boolean => can(`${module}.delete`);
  const canExport = (module: string): boolean => can(`${module}.export`);
  const canManage = (module: string): boolean => can(`${module}.manage`);

  const isAdmin = currentUser?.role === 'Admin';
  const isManager = currentUser?.role === 'Gérant';
  const isDelegate = currentUser?.role === 'Délégué';
  const isCommercial = currentUser?.role === 'Commercial';

  return {
    // Méthodes principales
    canAccess,
    can,
    
    // Helpers CRUD
    canView,
    canCreate,
    canEdit,
    canDelete,
    canExport,
    canManage,
    
    // Vérifications de rôle
    isAdmin,
    isManager,
    isDelegate,
    isCommercial,
    role: currentUser?.role,
  };
};
