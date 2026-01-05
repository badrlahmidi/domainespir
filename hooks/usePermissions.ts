import { useAuth } from '../context/AuthContext';

export const usePermissions = () => {
  const { currentUser } = useAuth();

  const canAccess = (module: 'dashboard' | 'clients' | 'products' | 'stock' | 'orders' | 'delivery_notes' | 'invoices' | 'visits' | 'settings' | 'reports') => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;

    switch (module) {
      case 'dashboard':
        return ['Commercial', 'Validateur', 'Livreur'].includes(currentUser.role);
      case 'clients':
        return ['Commercial', 'Validateur'].includes(currentUser.role);
      case 'products':
        return ['Commercial', 'Validateur', 'Livreur'].includes(currentUser.role);
      case 'stock':
        return ['Validateur', 'Livreur'].includes(currentUser.role);
      case 'orders':
        return ['Commercial', 'Validateur', 'Livreur', 'Délégué'].includes(currentUser.role);
      case 'delivery_notes':
        return ['Commercial', 'Validateur', 'Livreur'].includes(currentUser.role);
      case 'invoices':
        return ['Validateur', 'Commercial'].includes(currentUser.role);
      case 'visits':
        return ['Délégué', 'Commercial'].includes(currentUser.role);
      case 'reports':
        return ['Validateur', 'Commercial'].includes(currentUser.role);
      case 'settings':
        return false;
      default:
        return false;
    }
  };

  const isDelegate = currentUser?.role === 'Délégué';
  
  return { canAccess, isDelegate, role: currentUser?.role };
};
