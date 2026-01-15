import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserCircle } from 'lucide-react';

const DelegateDashboard: React.FC = () => {
  const { currentUser } = useAuth();

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        {/* En-tête de bienvenue */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 mb-6">
          <div className="flex items-center space-x-4 mb-4">
            <UserCircle className="h-16 w-16 text-emerald-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                Bienvenue, {currentUser?.name || 'Délégué'}
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                Tableau de bord - Rôle: Délégué
              </p>
            </div>
          </div>
          
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              Bienvenue dans votre espace de travail. Utilisez le menu de navigation à gauche 
              pour accéder aux fonctionnalités qui vous sont autorisées selon vos permissions.
            </p>
          </div>
        </div>

        {/* Message informatif */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-blue-800 dark:text-blue-300 mb-2">
            Informations importantes
          </h2>
          <ul className="space-y-2 text-blue-700 dark:text-blue-400">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Vos permissions sont configurées par l'administrateur</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Seules les sections autorisées apparaîtront dans le menu</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Pour toute demande d'accès supplémentaire, contactez votre administrateur</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DelegateDashboard;
