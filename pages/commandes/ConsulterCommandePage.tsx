import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { usePermissions } from '@/context/PermissionsContext';

// ... autres imports existants

const ConsulterCommandePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { hasPermission } = usePermissions();

  // ... logique existante (fetch de la commande, affichage, etc.)

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        {/* Bouton Modifier seulement si autorisé */}
        {hasPermission(currentUser.role, 'orders.manage') && (
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
            Modifier
          </button>
        )}
        <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg">
          Imprimer / Aperçu
        </button>
      </div>
      {/* ... reste du rendu (étapes, document, etc.) */}
    </div>
  );
};

export default ConsulterCommandePage;
