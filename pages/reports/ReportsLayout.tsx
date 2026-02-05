import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  ChartBarIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  CubeIcon,
  BanknotesIcon,
} from '@heroicons/react/24/outline';

/**
 * Layout pour la section Rapports.
 * La protection est gérée par ProtectedReportsRoute dans App.tsx.
 * Ce composant se concentre uniquement sur la présentation.
 */
const ReportsLayout: React.FC = () => {
  const navItems = [
    { to: 'vue-ensemble', label: "Vue d'ensemble", icon: ChartBarIcon },
    { to: 'finances', label: 'Finances', icon: CurrencyDollarIcon },
    { to: 'ventes', label: 'Ventes', icon: ShoppingCartIcon },
    { to: 'stock', label: 'Stock', icon: CubeIcon },
    { to: 'paiements', label: 'Paiements', icon: BanknotesIcon },
  ];

  return (
    <div className="space-y-6">
      {/* Header avec Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Rapports & Analyses
        </h1>
        <nav className="flex space-x-4 border-b border-gray-200 dark:border-gray-700">
          {navItems.map(item => (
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

      {/* Contenu du rapport */}
      <Outlet />
    </div>
  );
};

export default ReportsLayout;
