import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  MoonIcon,
  SunIcon,
  BellIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
} from '@heroicons/react/24/outline';

interface HeaderProps {
  setSidebarOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ setSidebarOpen }) => {
  const { currentUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-3 sm:py-4 print:hidden">
      <div className="flex items-center justify-between">
        {/* Bouton Menu Mobile */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Bars3Icon className="h-6 w-6 text-gray-600 dark:text-gray-300" />
        </button>

        {/* Titre (Desktop uniquement) */}
        <div className="hidden lg:block">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Bienvenue,{' '}
            {currentUser?.firstName ||
              currentUser?.name?.split(' ')[0] ||
              'Utilisateur'}
          </h1>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          {/* Toggle Theme */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
          >
            {theme === 'dark' ? (
              <SunIcon className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-500" />
            ) : (
              <MoonIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
            )}
          </button>

          {/* Notifications (sans compteur pour l'instant) */}
          <button
            className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Notifications"
          >
            <BellIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600 dark:text-gray-300" />
          </button>

          {/* Profil */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {currentUser?.firstName && currentUser?.lastName
                  ? `${currentUser.firstName} ${currentUser.lastName}`
                  : currentUser?.name || 'Utilisateur'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {currentUser?.role}
              </p>
            </div>
            <UserCircleIcon className="h-8 w-8 sm:h-10 sm:w-10 text-lime-600" />
          </div>

          {/* Déconnexion */}
          <button
            onClick={logout}
            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors group"
            title="Déconnexion"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600 dark:text-gray-300 group-hover:text-red-600" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
