import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { usePermissions } from '@/context/PermissionsContext';

// ... autres imports existants

const BLListPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { hasPermission } = usePermissions();

  // ... fetch et état de la liste des BL

  const canInvoice = hasPermission(currentUser.role, 'invoices.manage');

  return (
    <div>
      {/* ... filtres/toolbar ... */}
      <table className="w-full">
        <thead> {/* ... */} </thead>
        <tbody>
          {/* ... map des BL ... */}
          {/* Exemple de cellule d'actions */}
          {/*
          <td className="px-4 py-2">
            <button className="text-green-700 mr-3">Détails</button>
            {canInvoice ? (
              <button className="text-amber-600">Facturer</button>
            ) : null}
          </td>
          */}
        </tbody>
      </table>
    </div>
  );
};

export default BLListPage;
