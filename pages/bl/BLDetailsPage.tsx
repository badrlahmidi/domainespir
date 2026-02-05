import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { usePermissions } from '@/context/PermissionsContext';

// ... autres imports existants

const BLDetailsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { hasPermission } = usePermissions();

  // ... fetch et affichage du BL

  const canInvoice = hasPermission(currentUser.role, 'invoices.manage');

  return (
    <div>
      {/* ... header avec actions ... */}
      <div className="flex items-center gap-3 mb-4">
        <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg">
          Imprimer
        </button>

        {/* Bouton Facturer masqué pour Logistique */}
        {canInvoice && (
          <button className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg">
            Facturer
          </button>
        )}
      </div>
      {/* ... contenu du BL ... */}
    </div>
  );
};

export default BLDetailsPage;
