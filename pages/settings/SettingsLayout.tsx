import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Cog6ToothIcon, UsersIcon } from '../../components/icons/Icons';
import { useAuth } from '../../context/AuthContext';
import { usePermissions, Permission } from '../../context/PermissionsContext';

const SettingsLayout: React.FC<{children: React.ReactNode}> = ({ children }) => {
    const location = useLocation();
    const { currentUser } = useAuth();
    const { hasPermission } = usePermissions();

    const allTabs: { name: string; path: string; exact: boolean; permission: Permission }[] = [
        { name: 'Informations', path: '/parametres', exact: true, permission: 'settings.view.company' },
        { name: 'Utilisateurs', path: '/parametres/utilisateurs', exact: false, permission: 'settings.view.users' },
        { name: 'Rôles & Permissions', path: '/parametres/permissions', exact: false, permission: 'settings.view.permissions' },
        { name: 'Taxes', path: '/parametres/taxes', exact: false, permission: 'settings.view.documents' },
        { name: 'Paiements', path: '/parametres/paiements', exact: false, permission: 'settings.view.documents' },
        { name: 'Numérotation', path: '/parametres/numerotation', exact: false, permission: 'settings.view.documents' },
        { name: 'Apparence', path: '/parametres/apparence', exact: false, permission: 'settings.view.documents' },
    ];
    
    const tabs = allTabs.filter(tab => currentUser && hasPermission(currentUser.role, tab.permission));

    return (
        <div className="container mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <Cog6ToothIcon className="h-8 w-8 text-gray-800 dark:text-white" />
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Paramètres</h1>
            </div>

            <div className="mb-6">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
                        {tabs.map((tab) => (
                                <NavLink
                                    key={tab.name}
                                    to={tab.path}
                                    end={tab.exact}
                                    className={({ isActive }) =>
                                      `whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                                          isActive
                                              ? 'border-lime-500 text-lime-600 dark:text-lime-400'
                                              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-500'
                                      }`
                                    }
                                >
                                    {tab.name}
                                </NavLink>
                             )
                        )}
                    </nav>
                </div>
            </div>

            {children}
        </div>
    );
};

export default SettingsLayout;