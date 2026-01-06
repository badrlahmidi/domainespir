import React from 'react';
import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import { 
  ChartBarIcon, 
  CurrencyDollarIcon, 
  ShoppingCartIcon 
} from '@heroicons/react/24/outline';

const ReportsLayout: React.FC = () => {
  // HOOKS EN PREMIER - TOUJOURS APPELÉS
  const { canAccess } = usePermissions();

  const navItems = [
    { to: 'vue-ensemble', label: 'Vue d\'ensemble', icon: ChartBarIcon },
    { to: 'finances', label: 'Finances', icon: CurrencyDollarIcon },
    { to: 'ventes', label: 'Ventes', icon: ShoppingCartIcon },
  ];

  // REDIRECTION DÉCLARATIVE - EMPÊCHE LE RENDU DE <Outlet />
  if (!canAccess('reports')) {
    return <Navigate to="/dashboard" replace />;
  }

  // RENDU NORMAL SI PERMISSIONS OK
  return (
    <div className="space-y-6">
      {/* Header avec Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Rapports & Analyses
        </h1>
        <nav className="flex space-x-4 border-b border-gray-200 dark:border-gray-700">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-lime-600 border-b-2 border-lime-600'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`
              }
            >
              <item.icon className="h-5 w-5 mr-2" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Contenu du rapport - Seulement si permissions OK */}
      <Outlet />
    </div>
  );
};

export default ReportsLayout;
