import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { PresentationChartLineIcon, BanknotesIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

const ReportsLayout: React.FC = () => {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors font-medium text-sm ${
      isActive
        ? 'bg-lime-600 text-white shadow'
        : 'text-gray-600 hover:bg-white hover:text-lime-700'
    }`;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Rapports & Analyses</h1>
          <p className="text-gray-500 mt-1">Analysez la performance de votre activité en temps réel.</p>
        </div>
      </div>

      {/* Navigation interne des rapports */}
      <div className="bg-gray-100 p-1 rounded-xl inline-flex flex-wrap gap-1">
        <NavLink to="/rapports/vue-ensemble" className={linkClass}>
          <PresentationChartLineIcon className="h-4 w-4" />
          <span>Vue d'ensemble</span>
        </NavLink>
        <NavLink to="/rapports/finances" className={linkClass}>
          <BanknotesIcon className="h-4 w-4" />
          <span>Finances & Trésorerie</span>
        </NavLink>
        <NavLink to="/rapports/ventes" className={linkClass}>
          <CurrencyDollarIcon className="h-4 w-4" />
          <span>Analyse des Ventes</span>
        </NavLink>
      </div>

      <div className="min-h-[500px]">
        <Outlet />
      </div>
    </div>
  );
};

export default ReportsLayout;