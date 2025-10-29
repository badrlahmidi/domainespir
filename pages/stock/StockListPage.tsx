import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { usePermissions } from '@/context/PermissionsContext';

// ... autres imports existants

const StockListPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { hasPermission } = usePermissions();

  // ... fetch et état du stock

  const canManageStock = hasPermission(currentUser.role, 'stock.manage');

  return (
    <div>
      {/* ... filtres/toolbar ... */}
      <table className="w-full">
        <thead> {/* ... colonnes ... */} </thead>
        <tbody>
          {/* ... map des produits/stock ... */}
          {/* Exemple de cellule d'actions */}
          {/*
          <td className="px-4 py-2">
            {canManageStock ? (
              <div className="flex gap-2">
                <button className="text-green-600 text-xs">+ Ajouter</button>
                <button className="text-red-600 text-xs">- Retirer</button>
                <button className="text-blue-600 text-xs">Ajuster</button>
              </div>
            ) : (
              <span className="text-gray-400 text-xs">Lecture seule</span>
            )}
          </td>
          */}
        </tbody>
      </table>
    </div>
  );
};

export default StockListPage;
