import { useAuth } from '../context/AuthContext';
import { usePermissions as usePermissionsContext } from '../context/PermissionsContext';

export const usePermissions = () => {
  const { currentUser } = useAuth();
  const { hasPermission } = usePermissionsContext();

  const canAccess = (module: 'dashboard' | 'clients' | 'products' | 'stock' | 'orders' | 'delivery_notes' | 'invoices' | 'visits' | 'settings' | 'reports') => {
    if (!currentUser) return false;
    
    // Admin a tous les accès
    if (currentUser.role === 'Admin') return true;

    // Mapping module → permissions requises (au moins une)
    const permissionMap: Record<string, string[]> = {
      dashboard: ['dashboard.view'],
      clients: ['clients.view', 'clients.manage'],
      products: ['products.view', 'products.manage'],
      stock: ['stock.view', 'stock.manage'],
      orders: ['orders.view.own', 'orders.view.all', 'orders.manage', 'pos.access'],
      delivery_notes: ['deliverynotes.view', 'deliverynotes.manage'],
      invoices: ['invoices.view', 'invoices.manage'],
      visits: ['dashboard.view'],
      reports: ['reports.view'],
      settings: ['settings.view.company', 'settings.view.users', 'settings.view.documents', 'settings.view.permissions'],
    };


    // SÉCURITÉ CRITIQUE: Accès settings réservé UNIQUEMENT aux Admins
    if (module === 'settings') {
      return currentUser.role === 'Admin';
    }

    const requiredPermissions = permissionMap[module];
    if (!requiredPermissions) return false;

    // Retourne true si l'utilisateur a AU MOINS UNE des permissions requises
    return hasPermission(currentUser.role, requiredPermissions as any);
  };

  const isDelegate = currentUser?.role === 'Délégué';
  
  return { canAccess, isDelegate, role: currentUser?.role };
};
