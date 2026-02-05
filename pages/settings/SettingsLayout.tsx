import React, { useMemo } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Cog6ToothIcon,
  SearchIcon,
  ChevronDownIcon,
} from '../../components/icons/Icons';
import { useAuth } from '../../context/AuthContext';
import { usePermissions, Permission } from '../../context/PermissionsContext';
import SettingsGuard from '../../components/SettingsGuard';

const tabsDef: {
  name: string;
  path: string;
  exact: boolean;
  permission: Permission;
}[] = [
  {
    name: 'Informations',
    path: '/parametres',
    exact: true,
    permission: 'settings.view.company',
  },
  {
    name: 'Utilisateurs',
    path: '/parametres/utilisateurs',
    exact: false,
    permission: 'settings.view.users',
  },
  {
    name: 'Rôles & Permissions',
    path: '/parametres/permissions',
    exact: false,
    permission: 'settings.view.permissions',
  },
  {
    name: 'Taxes',
    path: '/parametres/taxes',
    exact: false,
    permission: 'settings.view.documents',
  },
  {
    name: 'Paiements',
    path: '/parametres/paiements',
    exact: false,
    permission: 'settings.view.documents',
  },
  {
    name: 'Numérotation',
    path: '/parametres/numerotation',
    exact: false,
    permission: 'settings.view.documents',
  },
  {
    name: 'Apparence',
    path: '/parametres/apparence',
    exact: false,
    permission: 'settings.view.documents',
  },
];

const SettingsLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { hasPermission } = usePermissions();

  const tabs = useMemo(
    () =>
      tabsDef.filter(
        t => currentUser && hasPermission(currentUser.role, t.permission)
      ),
    [currentUser, hasPermission]
  );

  return (
    <SettingsGuard>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <Cog6ToothIcon className="h-7 w-7 text-lime-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                Paramètres
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
                Gérez toutes les options système dans une seule fenêtre
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <div className="relative">
              <input
                className="pl-3 pr-8 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md focus:outline-none focus:ring-1 focus:ring-lime-500"
                placeholder="Rechercher un réglage..."
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                ⌘K
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-0">
          <div className="px-3 sm:px-4 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
            <nav className="flex gap-2 sm:gap-4" aria-label="Tabs">
              {tabs.map(tab => (
                <NavLink
                  key={tab.name}
                  to={tab.path}
                  end={tab.exact}
                  className={({ isActive }) =>
                    `whitespace-nowrap px-3 sm:px-4 py-3 text-sm font-medium border-b-2 ${isActive ? 'border-lime-500 text-lime-600 dark:text-lime-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'}`
                  }
                >
                  {tab.name}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Single window content area */}
          <div className="p-3 sm:p-6">{children}</div>
        </div>
      </div>
    </SettingsGuard>
  );
};

export default SettingsLayout;
