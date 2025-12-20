import React, { useState, useEffect, useRef } from 'react';
import { Bars3Icon, BellIcon, UserCircleIcon, ChevronDownIcon, ClipboardDocumentCheckIcon } from './icons/Icons';import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { useNavigate } from 'react-router-dom';
import { useGlobalNotification } from '../context/GlobalNotificationContext';
import NotificationPanel from './NotificationPanel';
import { useClients } from '../context/ClientContext';
import { useProducts } from '../context/ProductContext';
import { useOrders } from '../context/OrderContext';
import { useDebounce } from '../hooks/useDebounce';
import GlobalSearchResults from './GlobalSearchResults';
import type { Client, Product, Order } from '../types';

interface SearchResults {
    clients: Client[];
    products: Product[];
    orders: Order[];
}

interface HeaderProps {
  setSidebarOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ setSidebarOpen }) => {
  const { currentUser, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isPanelOpen, setPanelOpen] = useState(false);
  const { notifications } = useGlobalNotification();
  const navigate = useNavigate();

  // Global Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResults>({ clients: [], products: [], orders: [] });
  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  
  // Data for search
  const { clients } = useClients();
  const { products } = useProducts();
  const { orders } = useOrders();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    if (debouncedSearchTerm) {
      const term = debouncedSearchTerm.toLowerCase();
      const filteredClients = clients.filter(c => c.name.toLowerCase().includes(term)).slice(0, 5);
      const filteredProducts = products.filter(p => p.name.toLowerCase().includes(term)).slice(0, 5);
      const filteredOrders = orders.filter(o => o.id.toLowerCase().includes(term)).slice(0, 5);
      setSearchResults({ clients: filteredClients, products: filteredProducts, orders: filteredOrders });
      setIsResultsOpen(true);
    } else {
      setIsResultsOpen(false);
    }
  }, [debouncedSearchTerm, clients, products, orders]);
  
   useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsResultsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const closeSearch = () => {
    setSearchTerm('');
    setIsResultsOpen(false);
  }
  
  if (!currentUser) return null;

  return (
    <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm print:hidden">
      <div className="flex items-center">
        <button onClick={() => setSidebarOpen(true)} className="text-gray-500 focus:outline-none lg:hidden">
          <Bars3Icon className="h-6 w-6" />
        </button>
        <div className="relative ml-4 hidden md:block" ref={searchContainerRef}>
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="none">
                    <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
            </span>
            <input 
                type="text" 
                className="w-full py-2 pl-10 pr-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:border-lime-500 dark:focus:border-lime-500 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40" 
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onFocus={() => { if(searchTerm) setIsResultsOpen(true) }}
             />
             {isResultsOpen && <GlobalSearchResults results={searchResults} closePanel={closeSearch} />}
        </div>
      </div>

      <div className="flex items-center">
        <ThemeToggle />
           <button onClick={() => navigate('/visits')} title="Visites Médicales" className="mx-4 text-gray-600 dark:text-gray-300 hover:text-lime-600 dark:hover:text-lime-400 focus:outline-none transition-colors"><ClipboardDocumentCheckIcon className="h-6 w-6" /></button>
        <div className="relative">
          <button
            id="notification-bell"
            onClick={() => setPanelOpen(!isPanelOpen)}
            className="relative mx-4 text-gray-600 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none"
          >
            <BellIcon className="h-6 w-6" />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>
          {isPanelOpen && <NotificationPanel closePanel={() => setPanelOpen(false)} />}
        </div>


        <div className="relative">
          <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center space-x-2 focus:outline-none">
            <UserCircleIcon className="h-8 w-8 text-gray-600 dark:text-gray-300" />
            <span className="text-gray-700 dark:text-gray-200 hidden sm:inline">{currentUser.name}</span>
            <ChevronDownIcon className={`h-4 w-4 text-gray-600 dark:text-gray-300 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {dropdownOpen && (
            <div 
                className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5"
                onMouseLeave={() => setDropdownOpen(false)}
            >
              <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{currentUser.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{currentUser.role}</p>
              </div>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); handleLogout(); }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Déconnexion
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
