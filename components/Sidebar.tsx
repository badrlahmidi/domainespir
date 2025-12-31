import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HomeIcon,
  UsersIcon,
  CubeIcon,
  ClipboardDocumentListIcon,
  TruckIcon,
  DocumentTextIcon,
  BanknotesIcon,
  ArrowPathIcon,
  MapPinIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PresentationChartLineIcon,
  CurrencyDollarIcon,
  ShoppingBagIcon
} from '@heroicons/react/24/outline';

const Sidebar: React.FC = () => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const [isReportsOpen, setIsReportsOpen] = useState(false);

  // Ouvrir automatiquement le menu rapports si on est sur une page rapport
  React.useEffect(() => {
    if (location.pathname.startsWith('/rapports')) {
      setIsReportsOpen(true);
    }
  }, [location.pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
      isActive
        ? 'bg-lime-600 text-white shadow-md'
        : 'text-gray-600 hover:bg-lime-50 hover:text-lime-700'
    }`;

  const subLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors text-sm ml-8 ${
      isActive
        ? 'text-lime-700 font-semibold bg-lime-50'
        : 'text-gray-500 hover:text-lime-600'
    }`;

  return (
    <div className="w-64 bg-white h-screen shadow-xl fixed left-0 top-0 overflow-y-auto border-r border-gray-100 z-50 hidden md:block">
      <div className="p-6 border-b border-gray-100 flex items-center justify-center">
         <span className="text-2xl font-bold text-lime-600 flex items-center gap-2">
            <span className="p-1 bg-lime-100 rounded-lg">🌿</span>
            Nutrilair
         </span>
      </div>

      <nav className="mt-6 px-4 space-y-2 pb-20">
        <NavLink to="/" className={linkClass} end>
          <HomeIcon className="h-5 w-5" />
          <span className="font-medium">Tableau de Bord</span>
        </NavLink>

        <NavLink to="/clients" className={linkClass}>
          <UsersIcon className="h-5 w-5" />
          <span className="font-medium">Clients</span>
        </NavLink>

        <NavLink to="/articles" className={linkClass}>
          <CubeIcon className="h-5 w-5" />
          <span className="font-medium">Articles</span>
        </NavLink>

        <NavLink to="/stock" className={linkClass}>
          <ClipboardDocumentListIcon className="h-5 w-5" />
          <span className="font-medium">Stock</span>
        </NavLink>

        <NavLink to="/commandes" className={linkClass}>
          <ShoppingBagIcon className="h-5 w-5" />
          <span className="font-medium">Commandes</span>
        </NavLink>

        <NavLink to="/bons-livraison" className={linkClass}>
          <TruckIcon className="h-5 w-5" />
          <span className="font-medium">Bons de livraison</span>
        </NavLink>

        <NavLink to="/factures" className={linkClass}>
          <DocumentTextIcon className="h-5 w-5" />
          <span className="font-medium">Factures</span>
        </NavLink>
        
        {/* Nouveau lien vers l'échéancier global */}
        <NavLink to="/factures/echeances" className={linkClass}>
          <BanknotesIcon className="h-5 w-5" />
          <span className="font-medium">Échéances Paiement</span>
        </NavLink>

        <NavLink to="/avoirs" className={linkClass}>
          <ArrowPathIcon className="h-5 w-5" />
          <span className="font-medium">Avoirs</span>
        </NavLink>

        <NavLink to="/visites" className={linkClass}>
          <MapPinIcon className="h-5 w-5" />
          <span className="font-medium">Visites DPD</span>
        </NavLink>

        {/* Menu Rapports Déroulant */}
        <div>
          <button
            onClick={() => setIsReportsOpen(!isReportsOpen)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
              location.pathname.startsWith('/rapports')
                ? 'bg-lime-50 text-lime-700'
                : 'text-gray-600 hover:bg-lime-50 hover:text-lime-700'
            }`}
          >
            <div className="flex items-center space-x-3">
              <ChartBarIcon className="h-5 w-5" />
              <span className="font-medium">Rapports</span>
            </div>
            {isReportsOpen ? (
              <ChevronUpIcon className="h-4 w-4" />
            ) : (
              <ChevronDownIcon className="h-4 w-4" />
            )}
          </button>

          {isReportsOpen && (
            <div className="mt-1 space-y-1 animate-fadeIn">
              <NavLink to="/rapports/vue-ensemble" className={subLinkClass}>
                <PresentationChartLineIcon className="h-4 w-4" />
                <span>Vue d'ensemble</span>
              </NavLink>
              <NavLink to="/rapports/finances" className={subLinkClass}>
                <BanknotesIcon className="h-4 w-4" />
                <span>Finances & Trésorerie</span>
              </NavLink>
              <NavLink to="/rapports/ventes" className={subLinkClass}>
                <CurrencyDollarIcon className="h-4 w-4" />
                <span>Analyse des Ventes</span>
              </NavLink>
            </div>
          )}
        </div>

        {currentUser?.role === 'Admin' && (
          <NavLink to="/parametres" className={linkClass}>
            <Cog6ToothIcon className="h-5 w-5" />
            <span className="font-medium">Paramètres</span>
          </NavLink>
        )}
      </nav>
      
      <div className="absolute bottom-0 left-0 w-full p-4 bg-white border-t border-gray-100 text-center text-xs text-gray-400">
        v2.5.0 - © 2025
      </div>
    </div>
  );
};

export default Sidebar;