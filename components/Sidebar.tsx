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
  XMarkIcon,
  PlusIcon,
  DocumentArrowUpIcon,
  MapIcon,
} from '@heroicons/react/24/outline';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { currentUser } = useAuth();
  const { theme } = useTheme();
  const { settings } = useSettings();
  const { canAccess, isAdmin } = usePermissions();
  const location = useLocation();
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [isClientsOpen, setIsClientsOpen] = useState(false);
  const [isArticlesOpen, setIsArticlesOpen] = useState(false);
  const [isStockOpen, setIsStockOpen] = useState(false);
  const [isCommandesOpen, setIsCommandesOpen] = useState(false);
  const [isAvoirsOpen, setIsAvoirsOpen] = useState(false);
  const [isVisitsOpen, setIsVisitsOpen] = useState(false);

  // Fermer la sidebar au clic sur un lien (mobile)
  const handleLinkClick = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  // Ouvrir automatiquement les menus selon la page
  React.useEffect(() => {
    if (location.pathname.startsWith('/rapports')) setIsReportsOpen(true);
    if (location.pathname.startsWith('/clients')) setIsClientsOpen(true);
    if (location.pathname.startsWith('/articles')) setIsArticlesOpen(true);
    if (location.pathname.startsWith('/stock')) setIsStockOpen(true);
    if (location.pathname.startsWith('/commandes')) setIsCommandesOpen(true);
    if (location.pathname.startsWith('/avoirs')) setIsAvoirsOpen(true);
    if (location.pathname.startsWith('/visits')) setIsVisitsOpen(true);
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
    <>
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-64 lg:w-64 xl:w-72
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        h-full flex flex-col bg-white dark:bg-gray-800 shadow-xl overflow-y-auto 
        border-r border-gray-100 dark:border-gray-700
      `}
      >
        {/* Bouton Fermer (Mobile uniquement) */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 lg:hidden z-10"
        >
          <XMarkIcon className="h-6 w-6 text-gray-500" />
        </button>

        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex flex-col items-center">
          {settings.companyLogoUrl ? (
            <img
              src={settings.companyLogoUrl}
              alt="Logo"
              className="h-12 w-auto object-contain mb-2"
            />
          ) : (
            <span className="text-2xl font-bold text-lime-600 flex items-center gap-2">
              <span className="p-1 bg-lime-100 rounded-lg">🌿</span>
              Nutrilair
            </span>
          )}
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {settings.companyName || 'Laboratoire NUTRILAIR'}
          </span>
        </div>

        <nav className="mt-6 px-4 space-y-2 pb-20 flex-1">
          {canAccess('dashboard') && (
            <NavLink to="/" className={linkClass} end onClick={handleLinkClick}>
              <HomeIcon className="h-5 w-5" />
              <span className="font-medium">Tableau de Bord</span>
            </NavLink>
          )}

          {/* Menu Clients */}
          {canAccess('clients') && (
            <div>
              <button
                onClick={() => setIsClientsOpen(!isClientsOpen)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                  location.pathname.startsWith('/clients')
                    ? 'bg-lime-50 text-lime-700 dark:bg-gray-700 dark:text-lime-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-lime-50 dark:hover:bg-gray-700 hover:text-lime-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <UsersIcon className="h-5 w-5" />
                  <span className="font-medium">Clients</span>
                </div>
                {isClientsOpen ? (
                  <ChevronUpIcon className="h-4 w-4" />
                ) : (
                  <ChevronDownIcon className="h-4 w-4" />
                )}
              </button>
              {isClientsOpen && (
                <div className="mt-1 space-y-1 animate-fadeIn">
                  <NavLink
                    to="/clients/liste"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <UsersIcon className="h-4 w-4" />
                    <span>Liste</span>
                  </NavLink>
                  <NavLink
                    to="/clients/ajouter"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <PlusIcon className="h-4 w-4" />
                    <span>Ajouter</span>
                  </NavLink>
                  <NavLink
                    to="/clients/import"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <DocumentArrowUpIcon className="h-4 w-4" />
                    <span>Importer</span>
                  </NavLink>
                  <NavLink
                    to="/clients/carte"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <MapIcon className="h-4 w-4" />
                    <span>Carte</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}

          {/* Menu Articles */}
          {canAccess('products') && (
            <div>
              <button
                onClick={() => setIsArticlesOpen(!isArticlesOpen)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                  location.pathname.startsWith('/articles')
                    ? 'bg-lime-50 text-lime-700 dark:bg-gray-700 dark:text-lime-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-lime-50 dark:hover:bg-gray-700 hover:text-lime-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <CubeIcon className="h-5 w-5" />
                  <span className="font-medium">Articles</span>
                </div>
                {isArticlesOpen ? (
                  <ChevronUpIcon className="h-4 w-4" />
                ) : (
                  <ChevronDownIcon className="h-4 w-4" />
                )}
              </button>
              {isArticlesOpen && (
                <div className="mt-1 space-y-1 animate-fadeIn">
                  <NavLink
                    to="/articles/liste"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <CubeIcon className="h-4 w-4" />
                    <span>Liste</span>
                  </NavLink>
                  <NavLink
                    to="/articles/ajouter"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <PlusIcon className="h-4 w-4" />
                    <span>Ajouter</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}

          {/* Menu Stock */}
          {canAccess('stock') && (
            <div>
              <button
                onClick={() => setIsStockOpen(!isStockOpen)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                  location.pathname.startsWith('/stock')
                    ? 'bg-lime-50 text-lime-700 dark:bg-gray-700 dark:text-lime-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-lime-50 dark:hover:bg-gray-700 hover:text-lime-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <ClipboardDocumentListIcon className="h-5 w-5" />
                  <span className="font-medium">Stock</span>
                </div>
                {isStockOpen ? (
                  <ChevronUpIcon className="h-4 w-4" />
                ) : (
                  <ChevronDownIcon className="h-4 w-4" />
                )}
              </button>
              {isStockOpen && (
                <div className="mt-1 space-y-1 animate-fadeIn">
                  <NavLink
                    to="/stock/liste"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <ClipboardDocumentListIcon className="h-4 w-4" />
                    <span>Inventaire</span>
                  </NavLink>
                  <NavLink
                    to="/stock/ajustement"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <ClipboardDocumentListIcon className="h-4 w-4" />
                    <span>Ajustement</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}

          {/* Menu Commandes */}
          {canAccess('orders') && (
            <div>
              <button
                onClick={() => setIsCommandesOpen(!isCommandesOpen)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                  location.pathname.startsWith('/commandes')
                    ? 'bg-lime-50 text-lime-700 dark:bg-gray-700 dark:text-lime-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-lime-50 dark:hover:bg-gray-700 hover:text-lime-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <ShoppingBagIcon className="h-5 w-5" />
                  <span className="font-medium">Commandes</span>
                </div>
                {isCommandesOpen ? (
                  <ChevronUpIcon className="h-4 w-4" />
                ) : (
                  <ChevronDownIcon className="h-4 w-4" />
                )}
              </button>
              {isCommandesOpen && (
                <div className="mt-1 space-y-1 animate-fadeIn">
                  <NavLink
                    to="/commandes/pos"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <ShoppingBagIcon className="h-4 w-4" />
                    <span>Point de Vente</span>
                  </NavLink>
                  <NavLink
                    to="/commandes/liste"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <ClipboardDocumentListIcon className="h-4 w-4" />
                    <span>Liste</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}

          {canAccess('delivery_notes') && (
            <NavLink
              to="/bl/liste"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <TruckIcon className="h-5 w-5" />
              <span className="font-medium">Bons de livraison</span>
            </NavLink>
          )}

          {canAccess('invoices') && (
            <div className="space-y-1">
              <NavLink
                to="/factures/liste"
                className={linkClass}
                onClick={handleLinkClick}
              >
                <DocumentTextIcon className="h-5 w-5" />
                <span className="font-medium">Factures</span>
              </NavLink>
              <NavLink
                to="/factures/echeances"
                className={subLinkClass}
                onClick={handleLinkClick}
              >
                <BanknotesIcon className="h-4 w-4" />
                <span className="font-medium">Échéances</span>
              </NavLink>
            </div>
          )}

          {/* Menu Avoirs */}
          {canAccess('invoices') && (
            <div>
              <button
                onClick={() => setIsAvoirsOpen(!isAvoirsOpen)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                  location.pathname.startsWith('/avoirs')
                    ? 'bg-lime-50 text-lime-700 dark:bg-gray-700 dark:text-lime-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-lime-50 dark:hover:bg-gray-700 hover:text-lime-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <ArrowPathIcon className="h-5 w-5" />
                  <span className="font-medium">Avoirs</span>
                </div>
                {isAvoirsOpen ? (
                  <ChevronUpIcon className="h-4 w-4" />
                ) : (
                  <ChevronDownIcon className="h-4 w-4" />
                )}
              </button>
              {isAvoirsOpen && (
                <div className="mt-1 space-y-1 animate-fadeIn">
                  <NavLink
                    to="/avoirs/liste"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <ArrowPathIcon className="h-4 w-4" />
                    <span>Liste des avoirs</span>
                  </NavLink>
                  <NavLink
                    to="/avoirs/statistiques"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <PresentationChartLineIcon className="h-4 w-4" />
                    <span>Statistiques</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}

          {canAccess('visits') && (
            <div>
              <button
                onClick={() => setIsVisitsOpen(!isVisitsOpen)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                  location.pathname.startsWith('/visits')
                    ? 'bg-lime-50 text-lime-700 dark:bg-gray-700 dark:text-lime-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-lime-50 dark:hover:bg-gray-700 hover:text-lime-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <MapPinIcon className="h-5 w-5" />
                  <span className="font-medium">Visites DPD</span>
                </div>
                {isVisitsOpen ? (
                  <ChevronUpIcon className="h-4 w-4" />
                ) : (
                  <ChevronDownIcon className="h-4 w-4" />
                )}
              </button>
              {isVisitsOpen && (
                <div className="mt-1 space-y-1 animate-fadeIn">
                  <NavLink
                    to="/visits"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <MapPinIcon className="h-4 w-4" />
                    <span>Liste</span>
                  </NavLink>
                  {isAdmin && (
                    <NavLink
                      to="/visits/carte"
                      className={subLinkClass}
                      onClick={handleLinkClick}
                    >
                      <MapIcon className="h-4 w-4" />
                      <span>Carte</span>
                    </NavLink>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Menu Rapports */}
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
                  <NavLink
                    to="/rapports/vue-ensemble"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <PresentationChartLineIcon className="h-4 w-4" />
                    <span>Vue d'ensemble</span>
                  </NavLink>
                  <NavLink
                    to="/rapports/finances"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <BanknotesIcon className="h-4 w-4" />
                    <span>Finances</span>
                  </NavLink>
                  <NavLink
                    to="/rapports/ventes"
                    className={subLinkClass}
                    onClick={handleLinkClick}
                  >
                    <CurrencyDollarIcon className="h-4 w-4" />
                    <span>Ventes</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}

          {canAccess('settings') && (
            <NavLink
              to="/parametres"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Cog6ToothIcon className="h-5 w-5" />
              <span className="font-medium">Paramètres</span>
            </NavLink>
          )}
        </nav>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700 text-center text-xs text-gray-400">
          v2.5.0 - © 2025
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
