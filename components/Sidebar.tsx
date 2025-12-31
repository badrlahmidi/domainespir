import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  HomeIcon, ChartPieIcon, UsersIcon, ArchiveBoxIcon, ShoppingCartIcon, BuildingStorefrontIcon,
  TruckIcon, DocumentTextIcon, Cog6ToothIcon, ChevronDownIcon, XMarkIcon, 
 BoltIcon, ArrowUturnLeftIcon, ShieldCheckIcon, TagIcon, BanknotesIcon, MapIcon,
ClipboardCheckIcon, CalendarDaysIcon} from './icons/Icons';
import { useAuth } from '../context/AuthContext';
import { usePermissions } from '../context/PermissionsContext';
import { useSettings } from '../context/SettingsContext';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

interface MenuItemType {
  name: string;
  path?: string;
  icon: React.ElementType;
  requiredPermissions?: string[];
  subItems?: {
    name: string;
    path: string;
    icon?: React.ElementType;
    requiredPermissions?: string[];
  }[];
}

const allMenuItems: MenuItemType[] = [
  { name: 'Tableau de Bord', path: '/dashboard', icon: HomeIcon, requiredPermissions: ['dashboard.view'] },
  { 
    name: 'Clients', 
    icon: UsersIcon,
    requiredPermissions: ['clients.view', 'clients.manage'],
    subItems: [
      { name: 'Liste des Clients', path: '/clients/liste', requiredPermissions: ['clients.view'] },
      { name: 'Carte des Clients', path: '/clients/carte', icon: MapIcon, requiredPermissions: ['clients.view'] },
      { name: 'Ajouter un client', path: '/clients/ajouter', requiredPermissions: ['clients.manage'] },
      { name: 'Importer des clients', path: '/clients/importer', requiredPermissions: ['clients.manage'] },
    ]
  },
  { 
    name: 'Articles', 
    icon: ArchiveBoxIcon,
    requiredPermissions: ['products.view', 'products.manage'],
    subItems: [
      { name: 'Liste des Produits', path: '/articles/liste', requiredPermissions: ['products.view'] },
      { name: 'Ajouter un produit', path: '/articles/ajouter', requiredPermissions: ['products.manage'] },
      { name: 'Gestion des Catégories', path: '/articles/categories', requiredPermissions: ['products.manage'] },
      { name: 'Importer des produits', path: '/articles/importer', requiredPermissions: ['products.manage'] },
    ]
  },
  { 
    name: 'Stock', 
    icon: BuildingStorefrontIcon,
    requiredPermissions: ['stock.view', 'stock.manage'],
    subItems: [
      { name: 'Liste de Stock', path: '/stock/liste', requiredPermissions: ['stock.view'] },
      { name: 'Ajustement de Stock', path: '/stock/ajustement', requiredPermissions: ['stock.manage'] },
    ]
  },
  { 
    name: 'Commandes', 
    icon: ShoppingCartIcon,
    requiredPermissions: ['orders.view.own', 'orders.view.all', 'orders.manage', 'pos.access'],
    subItems: [
      { name: 'Point de Vente', path: '/commandes/pos', requiredPermissions: ['pos.access'] },
      { name: 'Liste des commandes', path: '/commandes/liste', requiredPermissions: ['orders.view.own', 'orders.view.all'] },
      { name: 'Rappels de Suivi', path: '/commandes/rappels', icon: BoltIcon, requiredPermissions: ['orders.manage'] },
    ]
  },
  { 
    name: 'Bons de livraison', 
    icon: TruckIcon,
    requiredPermissions: ['deliverynotes.view', 'deliverynotes.manage'],
    subItems: [
      { name: 'Liste des BL', path: '/bl/liste', requiredPermissions: ['deliverynotes.view'] },
    ]
  },
  { 
    name: 'Factures', 
    icon: DocumentTextIcon,
    requiredPermissions: ['invoices.view', 'invoices.manage'],
    subItems: [
      { name: 'Liste des factures', path: '/factures/liste', requiredPermissions: ['invoices.view'] },
      { name: 'Échéances de paiement', path: '/factures/echeances', icon: CalendarDaysIcon, requiredPermissions: ['invoices.view'] },
    ]
  },
  { 
    name: 'Avoirs', 
    icon: ArrowUturnLeftIcon,
    requiredPermissions: ['creditnotes.view', 'creditnotes.manage'],
    subItems: [
      { name: 'Liste des avoirs', path: '/avoirs/liste', requiredPermissions: ['creditnotes.view'] },
    ]
  },
   { 
    name: 'Visites DPD', 
    icon: ClipboardCheckIcon,
    subItems: [
  { name: 'Liste des Visites', path: '/visits' },
  { name: 'Nouvelle Visite', path: '/visits/create' }
]
  },
  { 
    name: 'Rapports', 
    icon: ChartPieIcon,
    requiredPermissions: ['reports.view'],
    subItems: [
        { name: 'Tableau de bord', path: '/rapports', requiredPermissions: ['reports.view'] },
        { name: 'Rapport des Ventes', path: '/rapports/ventes', requiredPermissions: ['reports.view'] },
        { name: 'Rapport des Paiements', path: '/rapports/paiements', requiredPermissions: ['reports.view'] },
        { name: 'Rapport de Stock', path: '/rapports/stock', requiredPermissions: ['reports.view'] },
    ]
  },
  { 
    name: 'Paramètres', 
    icon: Cog6ToothIcon,
    requiredPermissions: ['settings.view.company', 'settings.view.users', 'settings.view.documents', 'settings.view.permissions'],
    subItems: [
        { name: 'Informations', path: '/parametres', requiredPermissions: ['settings.view.company'] },
        { name: 'Utilisateurs', path: '/parametres/utilisateurs', requiredPermissions: ['settings.view.users'] },
        { name: 'Rôles & Permissions', path: '/parametres/permissions', icon: ShieldCheckIcon, requiredPermissions: ['settings.view.permissions'] },
        { name: 'Taxes', path: '/parametres/taxes', icon: TagIcon, requiredPermissions: ['settings.view.company'] },
        { name: 'Paiements', path: '/parametres/paiements', icon: BanknotesIcon, requiredPermissions: ['settings.view.company'] },
        { name: 'Numérotation', path: '/parametres/numerotation', requiredPermissions: ['settings.view.documents'] },
        { name: 'Apparence', path: '/parametres/apparence', requiredPermissions: ['settings.view.documents'] },
    ]
  },
];

const NavItem: React.FC<{ item: MenuItemType; closeSidebar: () => void }> = ({ item, closeSidebar }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(
    item.subItems ? item.subItems.some((sub) => location.pathname.startsWith(sub.path)) : false
  );
  
  useEffect(() => {
     if (item.subItems) {
        const hasActiveSubItem = item.subItems.some((sub) => location.pathname === sub.path || (sub.path !== '/rapports' && sub.path !== '/parametres' && location.pathname.startsWith(sub.path)));
        if (hasActiveSubItem) {
            setIsOpen(true);
        }
     }
  }, [location.pathname, item.subItems]);


  if (item.subItems) {
    return (
      <div>
        <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 px-4 py-2.5 rounded-lg transition-colors duration-200">
          <div className="flex items-center">
            <item.icon className="h-5 w-5 mr-3" />
            <span className="font-medium">{item.name}</span>
          </div>
          <ChevronDownIcon className={`h-5 w-5 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        {isOpen && (
          <div className="mt-1 pl-8 space-y-1">
            {item.subItems.map((subItem) => (
              <NavLink
                key={subItem.name}
                to={subItem.path}
                onClick={closeSidebar}
                end={subItem.path.endsWith('/rapports') || subItem.path === '/parametres' || subItem.path.endsWith('/commandes/liste')}
                className={({ isActive }) =>
                  `flex items-center w-full px-4 py-2 rounded-lg transition-colors duration-200 text-sm ${
                    isActive ? 'bg-lime-600 text-white' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white'
                  }`
                }
              >
                {subItem.icon && <subItem.icon className="h-4 w-4 mr-2"/>}
                {subItem.name}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.path!}
      onClick={closeSidebar}
      end={item.path === '/dashboard'}
      className={({ isActive }) =>
        `flex items-center w-full px-4 py-2.5 rounded-lg transition-colors duration-200 ${
          isActive
            ? 'bg-lime-600 text-white shadow-md'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
        }`
      }
    >
      <item.icon className="h-5 w-5 mr-3" />
      <span className="font-medium">{item.name}</span>
    </NavLink>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { currentUser } = useAuth();
  const { hasPermission } = usePermissions();
  const { settings } = useSettings();
  
  const closeSidebar = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };
  
  // Afficher les permissions en console pour debug
  useEffect(() => {
    if (currentUser?.role) {
      console.log(`[DEBUG] Rôle actuel: ${currentUser.role}`);
      console.log('[DEBUG] Permissions vérifiées:', {
        'dashboard.view': hasPermission(currentUser.role, 'dashboard.view'),
        'orders.view.all': hasPermission(currentUser.role, 'orders.view.all'),
        'deliverynotes.view': hasPermission(currentUser.role, 'deliverynotes.view'),
        'deliverynotes.manage': hasPermission(currentUser.role, 'deliverynotes.manage'),
        'stock.view': hasPermission(currentUser.role, 'stock.view'),
      });
    }
  }, [currentUser?.role, hasPermission]);
  
  const menuItems = useMemo(() => {
    if (!currentUser) return [];

    const role = currentUser.role;

    // Filtrer les items du menu selon les permissions
    return allMenuItems
      .filter(item => {
        if (!item.requiredPermissions) return true;
        return hasPermission(role, item.requiredPermissions);
      })
      .map(item => ({
        ...item,
        subItems: item.subItems?.filter(subItem => {
          if (!subItem.requiredPermissions) return true;
          return hasPermission(role, subItem.requiredPermissions);
        })
      }))
      .filter(item => !item.subItems || item.subItems.length > 0); // Masquer les menus sans sous-items visibles

  }, [currentUser, hasPermission]);

  return (
    <>
      <div className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden print:hidden ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setSidebarOpen(false)}></div>
      <div
        className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white dark:bg-gray-800 shadow-lg transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 print:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <img src={settings.companyLogoUrl} alt="Logo" className="h-10 object-contain" />
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-500 hover:text-gray-600">
             <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-65px)]">
          {menuItems.map(item => (
            <NavItem key={item.name} item={item} closeSidebar={closeSidebar} />
          ))}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;