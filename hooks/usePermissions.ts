import { useAuth } from '../context/AuthContext';

export const usePermissions = () => {
  const { currentUser } = useAuth();

  const canAccess = (module: 'dashboard' | 'clients' | 'products' | 'stock' | 'orders' | 'delivery_notes' | 'invoices' | 'visits' | 'settings' | 'reports') => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;

    switch (module) {
      case 'dashboard':
        return false; // Commercial n'a pas accès au dashboard
      case 'clients':
              return ['Commercial', 'Délégué'].includes(currentUser.role); // Commercial peut voir clients pour POS
    case 'products':
      return false; // Commercial n'a pas accès aux produitsse 'stock':
        return ['Validateur', 'Livreur'].includes(currentUser.role);
      case 'orders':
        return ['Commercial', 'Validateur', 'Livreur', 'Délégué'].includes(currentUser.role);
      case 'delivery_notes':
        return false; // Commercial n'a pas accès aux bons de livraison
      case 'invoices':
        return false; // Commercial n'a pas accès aux factures
      case 'visits':
        return ['Délégué', 'Commercial'].includes(currentUser.role);
      case 'reports':
        return false; // Commercial n'a pas accès aux rapports
      case 'settings':
        return false;
      default:
        return false;
    }
  };

  const isDelegate = currentUser?.role === 'Délégué';
  
  return { canAccess, isDelegate, role: currentUser?.role };
};
