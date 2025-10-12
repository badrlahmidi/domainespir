import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  HomeIcon, ChartPieIcon, UsersIcon, ArchiveBoxIcon, ShoppingCartIcon,
  TruckIcon, DocumentTextIcon, Cog6ToothIcon, ChevronDownIcon, XMarkIcon, 
  BuildingStorefrontIcon, ArrowUturnLeftIcon, BoltIcon, BanknotesIcon, TagIcon, MapIcon, ShieldCheckIcon
} from './icons/Icons';
import { useAuth, UserRole } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { Permission } from '../context/PermissionsContext'; // On garde le type pour la compatibilité

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

interface MenuItemType {
  name: string;
  path?: string;
  icon: React.ElementType;
  subItems?: {
    name: string;
    path: string;
    icon?: React.ElementType;
  }[];
}

// On retire les permissions de la définition ici, car on va gérer la logique directement.
const allMenuItems: MenuItemType[] = [
  { name: 'Tableau de Bord', path: '/dashboard', icon: HomeIcon },
  { name: 'Clients', icon: UsersIcon,
    subItems: [
      { name: 'Liste des Clients', path: '/clients/liste' },
      { name: 'Carte des Clients', path: '/clients/carte', icon: MapIcon },
      { name: 'Ajouter un client', path: '/clients/ajouter' },
      { name: 'Importer des clients', path: '/clients/importer' },
    ]
  },
  { name: 'Articles', icon: ArchiveBoxIcon,
    subItems: [
      { name: 'Liste des Produits', path: '/articles/liste' },
      { name: 'Ajouter un produit', path: '/articles/ajouter' },
      { name: 'Gestion des Catégories', path: '/articles/categories' },
      { name: 'Importer des produits', path: '/articles/importer' },
    ]
  },
  { name: 'Stock', icon: BuildingStorefrontIcon,
    subItems: [
      { name: 'Liste de Stock', path: '/stock/liste' },
      { name: 'Ajustement de Stock', path: '/stock/ajustement' },
    ]
  },
  { name: 'Commandes', icon: ShoppingCartIcon,
    subItems: [
      { name: 'Point de Vente', path: '/commandes/pos' },
      { name: 'Liste des commandes', path: '/commandes/liste' },
      { name: 'Rappels de Suivi', path: '/commandes/rappels', icon: BoltIcon },
    ]
  },
  { name: 'Bons de livraison', icon: TruckIcon,
    subItems: [
      { name: 'Liste des BL', path: '/bl/liste' },
    ]
  },
  { name: 'Factures', icon: DocumentTextIcon,
    subItems: [
      { name: 'Liste des factures', path: '/factures/liste' },
    ]
  },
  { name: 'Avoirs', icon: ArrowUturnLeftIcon,
    subItems: [
      { name: 'Liste des avoirs', path: '/avoirs/liste' },
    ]
  },
  { name: 'Rapports', icon: ChartPieIcon,
    subItems: [
        { name: 'Tableau de bord', path: '/rapports' },
        { name: 'Rapport des Ventes', path: '/rapports/ventes' },
        { name: 'Rapport des Paiements', path: '/rapports/paiements' },
        { name: 'Rapport de Stock', path: '/rapports/stock' },
    ]
  },
  { name: 'Paramètres', icon: Cog6ToothIcon,
     subItems: [
        { name: 'Informations', path: '/parametres' },
        { name: 'Utilisateurs', path: '/parametres/utilisateurs' },
        { name: 'Rôles & Permissions', path: '/parametres/permissions', icon: ShieldCheckIcon },
        { name: 'Taxes', path: '/parametres/taxes', icon: TagIcon },
        { name: 'Paiements', path: '/parametres/paiements', icon: BanknotesIcon },
        { name: 'Numérotation', path: '/parametres/numerotation' },
        { name: 'Apparence', path: '/parametres/apparence' },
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
  const { settings } = useSettings();
  
  const closeSidebar = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };
  
  const menuItems = useMemo(() => {
    if (!currentUser) return [];

    const role = currentUser.role;
    let allowedModules: string[] = [];

    // --- DÉFINITION DES RÈGLES D'ACCÈS PAR RÔLE ---
    switch (role) {
        case 'Admin':
            // L'admin a accès à tout
            allowedModules = allMenuItems.map(item => item.name);
            break;
        case 'Gérant':
            // Le gérant a accès à tout sauf aux paramètres
            allowedModules = allMenuItems
                .map(item => item.name)
                .filter(name => name !== 'Paramètres');
            break;
        case 'Reception':
            // La réception a accès à tout sauf aux rapports et aux paramètres
            allowedModules = allMenuItems
                .map(item => item.name)
                .filter(name => name !== 'Rapports' && name !== 'Paramètres');
            break;
        case 'Commercial':
            // Le commercial n'a accès qu'à son tableau de bord, ses clients et ses commandes.
            // On inclut les Articles pour qu'il puisse les voir dans le POS.
            allowedModules = ['Tableau de Bord', 'Clients', 'Articles', 'Commandes'];
            break;
        default:
            // Par défaut (si un rôle inconnu est assigné), on n'affiche que le tableau de bord.
            allowedModules = ['Tableau de Bord'];
            break;
    }
    
    // On filtre la liste complète des menus pour ne garder que ceux autorisés pour le rôle.
    return allMenuItems.filter(item => allowedModules.includes(item.name));

  }, [currentUser]);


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