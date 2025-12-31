import { useAuth } from './context/AuthContext';

export const usePermissions = () => {
  const { currentUser } = useAuth();

  const canAccess = (module: 'clients' | 'products' | 'stock' | 'orders' | 'invoices' | 'visits' | 'settings' | 'reports') => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;

    switch (module) {
      case 'clients':
        return ['Commercial', 'Validateur', 'Délégué'].includes(currentUser.role);
      case 'products':
        return ['Commercial', 'Validateur', 'Livreur', 'Délégué'].includes(currentUser.role);
      case 'stock':
        return ['Validateur', 'Livreur'].includes(currentUser.role);
      case 'orders':
        return ['Commercial', 'Validateur', 'Livreur'].includes(currentUser.role);
      case 'invoices':
        return ['Validateur', 'Commercial'].includes(currentUser.role);
      case 'visits':
        return ['Délégué', 'Commercial'].includes(currentUser.role); // Délégué accède PRINCIPALEMENT à ça
      case 'reports':
        return ['Validateur', 'Commercial'].includes(currentUser.role);
      case 'settings':
        return false; // Seul Admin
      default:
        return false;
    }
  };

  const isDelegate = currentUser?.role === 'Délégué';

  return { canAccess, isDelegate, role: currentUser?.role };
};