import { useAuth } from '../context/AuthContext';
import { usePermissionsContext } from '../context/PermissionsContext';

export const usePermissions = () => {
  const { currentUser } = useAuth();
  const { hasPermission } = usePermissionsContext();

  const canAccess = (
    module:
      | 'dashboard'
      | 'clients'
      | 'products'
      | 'stock'
      | 'orders'
      | 'delivery_notes'
      | 'invoices'
      | 'visits'
      | 'settings'
      | 'reports'
  ) => {
    if (!currentUser) return false;

    // Admin a tous les accès
    if (currentUser.role === 'Admin') return true;

    // Mapping module → permissions requises (au moins une)
    const permissionMap: Record<string, string[]> = {
      dashboard: ['dashboard.view'],
      clients: ['clients.view', 'clients.manage'],
      products: ['products.view', 'products.manage'],
      stock: ['stock.view', 'stock.manage'],
      orders: [
        'orders.view.own',
        'orders.view.all',
        'orders.manage',
        'pos.access',
      ],
      delivery_notes: ['deliverynotes.view', 'deliverynotes.manage'],
      invoices: ['invoices.view', 'invoices.manage'],
      visits: [
        'visits.view',
        'visits.create',
        'visits.edit',
        'visits.delete',
        'visits.manage',
      ],
      reports: ['reports.view'],
      settings: [
        'settings.view.company',
        'settings.view.users',
        'settings.view.documents',
        'settings.view.permissions',
      ],
    };

    // SÉCURITÉ CRITIQUE: Accès settings réservé UNIQUEMENT aux Admins
    // Note: À ce stade, si on est Admin on a déjà return true plus haut
    if (module === 'settings') {
      return false;
    }

    const requiredPermissions = permissionMap[module];
    if (!requiredPermissions) return false;

    // Retourne true si l'utilisateur a AU MOINS UNE des permissions requises
    return hasPermission(currentUser.role, requiredPermissions as any);
  };

  // Helper pour vérifier une permission spécifique
  const can = (permission: string): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    return hasPermission(currentUser.role, permission as any);
  };

  const isAdmin = currentUser?.role === 'Admin';
  const isManager = currentUser?.role === 'Gérant';
  const isDelegate = currentUser?.role === 'Délégué';
  const isCommercial = currentUser?.role === 'Commercial';

  return {
    canAccess,
    can,
    isAdmin,
    isManager,
    isDelegate,
    isCommercial,
    role: currentUser?.role,
  };
};
