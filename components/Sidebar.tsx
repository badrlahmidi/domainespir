import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  HomeIcon, ChartPieIcon, UsersIcon, ArchiveBoxIcon, ShoppingCartIcon,
  TruckIcon, DocumentTextIcon, Cog6ToothIcon, ChevronDownIcon, XMarkIcon, 
  BuildingStorefrontIcon, ArrowUturnLeftIcon, BoltIcon, BanknotesIcon, TagIcon, MapIcon, ShieldCheckIcon
} from './icons/Icons';
import { useAuth } from '../context/AuthContext';
import { usePermissions, Permission } from '../context/PermissionsContext';
import { useSettings } from '../context/SettingsContext';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

interface MenuItemType {
  name: string;
  path?: string;
  icon: React.ElementType;
  permission: Permission | Permission[];
  subItems?: {
    name: string;
    path: string;
    permission: Permission | Permission[];
    icon?: React.ElementType;
  }[];
}


const allMenuItems: MenuItemType[] = [
  { name: 'Tableau de Bord', path: '/dashboard', icon: HomeIcon, permission: 'dashboard.view' },
  { name: 'Clients', icon: UsersIcon, permission: 'clients.view',
    subItems: [
      { name: 'Liste des Clients', path: '/clients/liste', permission: 'clients.view' },
      { name: 'Carte des Clients', path: '/clients/carte', permission: 'clients.view', icon: MapIcon },
      { name: 'Ajouter un client', path: '/clients/ajouter', permission: 'clients.manage' },
      { name: 'Importer des clients', path: '/clients/importer', permission: 'clients.manage' },
    ]
  },
  { name: 'Articles', icon: ArchiveBoxIcon, permission: 'products.view',
    subItems: [
      { name: 'Liste des Produits', path: '/articles/liste', permission: 'products.view' },
      { name: 'Ajouter un produit', path: '/articles/ajouter', permission: 'products.manage' },
      { name: 'Gestion des Catégories', path: '/articles/categories', permission: 'products.manage' },
      { name: 'Importer des produits', path: '/articles/importer', permission: 'products.manage' },
    ]
  },
  { name: 'Stock', icon: BuildingStorefrontIcon, permission: 'stock.view',
    subItems: [
      { name: 'Liste de Stock', path: '/stock/liste', permission: 'stock.view' },
      { name: 'Ajustement de Stock', path: '/stock/ajustement', permission: 'stock.manage' },
    ]
  },
  { name: 'Commandes', icon: ShoppingCartIcon, permission: ['pos.access', 'orders.view.own', 'orders.view.all'],
    subItems: [
      { name: 'Point de Vente', path: '/commandes/pos', permission: 'pos.access' },
      { name: 'Liste des commandes', path: '/commandes/liste', permission: ['orders.view.own', 'orders.view.all'] },
      { name: 'Rappels de Suivi', path: '/commandes/rappels', icon: BoltIcon, permission: ['orders.view.own', 'orders.view.all'] },
    ]
  },
  { name: 'Bons de livraison', icon: TruckIcon, permission: 'deliverynotes.view',
    subItems: [
      { name: 'Liste des BL', path: '/bl/liste', permission: 'deliverynotes.view' },
    ]
  },
  { name: 'Factures', icon: DocumentTextIcon, permission: 'invoices.view',
    subItems: [
      { name: 'Liste des factures', path: '/factures/liste', permission: 'invoices.view' },
    ]
  },
  { name: 'Avoirs', icon: ArrowUturnLeftIcon, permission: 'creditnotes.view',
    subItems: [
      { name: 'Liste des avoirs', path: '/avoirs/liste', permission: 'creditnotes.view' },
    ]
  },
  { name: 'Rapports', icon: ChartPieIcon, permission: 'reports.view',
    subItems: [
        { name: 'Tableau de bord', path: '/rapports', permission: 'reports.view' },
        { name: 'Rapport des Ventes', path: '/rapports/ventes', permission: 'reports.view' },
        { name: 'Rapport des Paiements', path: '/rapports/paiements', permission: 'reports.view' },
        { name: 'Rapport de Stock', path: '/rapports/stock', permission: 'reports.view' },
    ]
  },
  { name: 'Paramètres', icon: Cog6ToothIcon, permission: ['settings.view.company', 'settings.view.users', 'settings.view.documents', 'settings.view.permissions'],
     subItems: [
        { name: 'Informations', path: '/parametres', permission: 'settings.view.company' },
        { name: 'Utilisateurs', path: '/parametres/utilisateurs', permission: 'settings.view.users' },
        { name: 'Rôles & Permissions', path: '/parametres/permissions', icon: ShieldCheckIcon, permission: 'settings.view.permissions' },
        { name: 'Taxes', path: '/parametres/taxes', icon: TagIcon, permission: 'settings.view.documents' },
        { name: 'Paiements', path: '/parametres/paiements', icon: BanknotesIcon, permission: 'settings.view.documents' },
        { name: 'Numérotation', path: '/parametres/numerotation', permission: 'settings.view.documents' },
        { name: 'Apparence', path: '/parametres/apparence', permission: 'settings.view.documents' },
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
                    isActive ? 'bg-lime-600 text-white' : ''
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
  
  const menuItems = useMemo(() => {
    if (!currentUser) return [];

    return allMenuItems
      .filter(item => hasPermission(currentUser.role, item.permission))
      .map(item => {
        if (item.subItems) {
          return {
            ...item,
            subItems: item.subItems.filter(sub => hasPermission(currentUser.role, sub.permission)),
          };
        }
        return item;
      })
      .filter(item => !item.subItems || item.subItems.length > 0);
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