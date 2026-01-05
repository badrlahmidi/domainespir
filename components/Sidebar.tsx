import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { usePermissions } from '../hooks/usePermissions';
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
  ShoppingBagIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

interface SidebarProps {
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { currentUser } = useAuth();
  const { theme } = useTheme();
  const { settings } = useSettings();
  const { canAccess } = usePermissions();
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
        : 'text-gray-600 dark:text-gray-300 hover:bg-lime-50 dark:hover:bg-gray-700 hover:text-lime-700 dark:hover:text-lime-400'
    }`;

  const subLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors text-sm ml-8 ${
      isActive
        ? 'text-lime-700 font-semibold bg-lime-50 dark:bg-gray-700 dark:text-lime-400'
        : 'text-gray-500 dark:text-gray-400 hover:text-lime-600 dark:hover:text-lime-300'
    }`;

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-800 shadow-xl overflow-y-auto border-r border-gray-100 dark:border-gray-700 relative">
      
      {/* Bouton Fermer (Mobile uniquement) */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden"
        >
          <XMarkIcon className="h-6 w-6 text-gray-500" />
        </button>
      )}

      <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex flex-col items-center">
        {settings.companyLogoUrl ? (
             <img src={settings.companyLogoUrl} alt="Logo" className="h-12 w-auto object-contain mb-2" />
        ) : (
             <span className="text-2xl font-bold text-lime-600 flex items-center gap-2">
                <span className="p-1 bg-lime-100 rounded-lg">🌿</span>
                Nutrilair
             </span>
        )}
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{settings.companyName || 'Laboratoire NUTRILAIR'}</span>
      </div>

      <nav className="mt-6 px-4 space-y-2 pb-20 flex-1">
        {canAccess('dashboard') && (
          <NavLink to="/" className={linkClass} end onClick={onClose}>
            <HomeIcon className="h-5 w-5" />
            <span className="font-medium">Tableau de Bord</span>
          </NavLink>
        )}

        {canAccess('clients') && (
          <NavLink to="/clients/liste" className={linkClass} onClick={onClose}>
            <UsersIcon className="h-5 w-5" />
            <span className="font-medium">Clients</span>
          </NavLink>
        )}

        {canAccess('products') && (
          <NavLink to="/articles/liste" className={linkClass} onClick={onClose}>
            <CubeIcon className="h-5 w-5" />
            <span className="font-medium">Articles</span>
          </NavLink>
        )}

        {canAccess('stock') && (
          <NavLink to="/stock/liste" className={linkClass} onClick={onClose}>
            <ClipboardDocumentListIcon className="h-5 w-5" />
            <span className="font-medium">Stock</span>
          </NavLink>
        )}


              {canAccess('orders') && (
        <NavLink to="/commandes/pos" className={linkClass} onClick={onClose}>
          <ShoppingBagIcon className="h-5 w-5" />
          <span className="font-medium">Point de Vente</span>
        </NavLink>
      )}
        {canAccess('orders') && (
          <NavLink to="/commandes/liste" className={linkClass} onClick={onClose}>
            <ShoppingBagIcon className="h-5 w-5" />
            <span className="font-medium">Commandes</span>
          </NavLink>
        )}

        {canAccess('delivery_notes') && (
          <NavLink to="/bl/liste" className={linkClass} onClick={onClose}>
            <TruckIcon className="h-5 w-5" />
            <span className="font-medium">Bons de livraison</span>
          </NavLink>
        )}

        {canAccess('invoices') && (
          <div className="space-y-1">
            <NavLink to="/factures/liste" className={linkClass} onClick={onClose}>
              <DocumentTextIcon className="h-5 w-5" />
              <span className="font-medium">Factures</span>
            </NavLink>
            
            <NavLink to="/factures/echeances" className={subLinkClass} onClick={onClose}>
              <BanknotesIcon className="h-4 w-4" />
              <span className="font-medium">Échéances</span>
            </NavLink>
          </div>
        )}

        {canAccess('invoices') && (
          <NavLink to="/avoirs/liste" className={linkClass} onClick={onClose}>
            <ArrowPathIcon className="h-5 w-5" />
            <span className="font-medium">Avoirs</span>
          </NavLink>
        )}

        {canAccess('visits') && (
          <NavLink to="/visits" className={linkClass} onClick={onClose}>
            <MapPinIcon className="h-5 w-5" />
            <span className="font-medium">Visites DPD</span>
          </NavLink>
        )}

        {/* Menu Rapports Déroulant (NOUVEAU) */}
        {canAccess('reports') && (
          <div>
            <button
              onClick={() => setIsReportsOpen(!isReportsOpen)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                location.pathname.startsWith('/rapports')
                  ? 'bg-lime-50 text-lime-700 dark:bg-gray-700 dark:text-lime-400'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-lime-50 dark:hover:bg-gray-700 hover:text-lime-700'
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
                <NavLink to="/rapports/vue-ensemble" className={subLinkClass} onClick={onClose}>
                  <PresentationChartLineIcon className="h-4 w-4" />
                  <span>Vue d'ensemble</span>
                </NavLink>
                <NavLink to="/rapports/finances" className={subLinkClass} onClick={onClose}>
                  <BanknotesIcon className="h-4 w-4" />
                  <span>Finances</span>
                </NavLink>
                <NavLink to="/rapports/ventes" className={subLinkClass} onClick={onClose}>
                  <CurrencyDollarIcon className="h-4 w-4" />
                  <span>Ventes</span>
                </NavLink>
              </div>
            )}
          </div>
        )}

        {currentUser?.role === 'Admin' && (
          <NavLink to="/parametres" className={linkClass} onClick={onClose}>
            <Cog6ToothIcon className="h-5 w-5" />
            <span className="font-medium">Paramètres</span>
          </NavLink>
        )}
      </nav>
      
      <div className="p-4 border-t border-gray-100 dark:border-gray-700 text-center text-xs text-gray-400">
        v2.5.0 - © 2025
      </div>
    </div>
  );
};

export default Sidebar;
