import React, { useState, useEffect } from 'react';
import { usePermissions, Permission, UserRole } from '../../context/PermissionsContext';
import { useNotification } from '../../context/NotificationContext';
import { ShieldCheckIcon, UserGroupIcon, ClipboardCheckIcon, ExclamationTriangleIcon, TemplateIcon } from '../../components/icons/Icons';
import RoleTemplatesModal from '../../components/RoleTemplatesModal';

interface PermissionGroup {
  group: string;
  icon: React.ComponentType<any>;
  description: string;
  permissions: { id: Permission, label: string, description?: string, critical?: boolean }[];
}

const allPermissions: PermissionGroup[] = [
    {
        group: 'Tableau de Bord',
        icon: ShieldCheckIcon,
        description: 'Accès et visualisation du tableau de bord principal',
        permissions: [
            { id: 'dashboard.view', label: 'Voir le tableau de bord', description: 'Accéder à la page d\'accueil avec les statistiques' }
        ]
    },
    {
        group: 'Clients',
        icon: UserGroupIcon,
        description: 'Gestion des clients et relations commerciales',
        permissions: [
            { id: 'clients.view', label: 'Consulter', description: 'Voir la liste et les détails des clients' },
            { id: 'clients.manage', label: 'Gérer', description: 'Ajouter, modifier et supprimer des clients', critical: true }
        ]
    },
    {
        group: 'Articles',
        icon: ClipboardCheckIcon,
        description: 'Gestion du catalogue produits',
        permissions: [
            { id: 'products.view', label: 'Consulter', description: 'Voir les produits et leurs informations' },
            { id: 'products.manage', label: 'Gérer', description: 'Modifier les prix, ajouter/supprimer des produits', critical: true }
        ]
    },
    {
        group: 'Stock',
        icon: ClipboardCheckIcon,
        description: 'Gestion et suivi des stocks',
        permissions: [
            { id: 'stock.view', label: 'Consulter', description: 'Voir les niveaux de stock et historique' },
            { id: 'stock.manage', label: 'Ajuster', description: 'Effectuer des ajustements de stock', critical: true }
        ]
    },
    {
        group: 'Point de Vente',
        icon: ShieldCheckIcon,
        description: 'Accès au système de caisse',
        permissions: [
            { id: 'pos.access', label: 'Accéder au POS', description: 'Utiliser le système de point de vente' }
        ]
    },
    {
        group: 'Commandes',
        icon: ClipboardCheckIcon,
        description: 'Gestion des commandes clients',
        permissions: [
            { id: 'orders.view.own', label: 'Ses commandes', description: 'Voir uniquement ses propres commandes' },
            { id: 'orders.view.all', label: 'Toutes les commandes', description: 'Voir toutes les commandes de l\'équipe' },
            { id: 'orders.manage', label: 'Gérer', description: 'Valider, annuler et modifier les commandes', critical: true }
        ]
    },
    {
        group: 'Bons de Livraison',
        icon: ClipboardCheckIcon,
        description: 'Gestion des documents de livraison',
        permissions: [
            { id: 'deliverynotes.view', label: 'Consulter', description: 'Voir les bons de livraison' },
            { id: 'deliverynotes.manage', label: 'Gérer', description: 'Créer et modifier les bons de livraison' }
        ]
    },
    {
        group: 'Factures',
        icon: ClipboardCheckIcon,
        description: 'Gestion de la facturation',
        permissions: [
            { id: 'invoices.view', label: 'Consulter', description: 'Voir les factures et leur statut' },
            { id: 'invoices.manage', label: 'Gérer', description: 'Créer, modifier et envoyer des factures', critical: true }
        ]
    },
    {
        group: 'Avoirs',
        icon: ClipboardCheckIcon,
        description: 'Gestion des avoirs et remboursements',
        permissions: [
            { id: 'creditnotes.view', label: 'Consulter', description: 'Voir les avoirs émis' },
            { id: 'creditnotes.manage', label: 'Gérer', description: 'Créer et traiter les avoirs', critical: true }
        ]
    },
    {
        group: 'Rapports',
        icon: ClipboardCheckIcon,
        description: 'Accès aux analyses et statistiques',
        permissions: [
            { id: 'reports.view', label: 'Consulter les rapports', description: 'Accéder aux rapports de ventes et analytiques' }
        ]
    },
    {
        group: 'Paramètres',
        icon: ShieldCheckIcon,
        description: 'Configuration du système',
        permissions: [
            { id: 'settings.view.company', label: 'Infos Société', description: 'Voir et modifier les informations de l\'entreprise' },
            { id: 'settings.view.documents', label: 'Documents & Apparence', description: 'Configurer les modèles et l\'apparence' },
            { id: 'settings.view.users', label: 'Utilisateurs', description: 'Gérer les comptes utilisateurs', critical: true },
            { id: 'settings.view.permissions', label: 'Permissions', description: 'Gérer les rôles et permissions', critical: true }
        ]
    }
];

const roleDescriptions = {
    'Gérant': {
        description: 'Accès complet à toutes les fonctionnalités de gestion',
        color: 'bg-purple-100 text-purple-800 border-purple-200',
        icon: '👑'
    },
    'Reception': {
        description: 'Gestion des commandes et accueil clients',
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: '📞'
    },
    'Commercial': {
        description: 'Ventes et relation client',
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: '💼'
    }
};

const PermissionsPage: React.FC = () => {
    const { permissionsMap, updateRolePermissions, loading } = usePermissions();
    const [localPermissions, setLocalPermissions] = useState(permissionsMap);
    const [selectedRole, setSelectedRole] = useState<UserRole>('Gérant');
    const [hasChanges, setHasChanges] = useState(false);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const { showNotification } = useNotification();

    useEffect(() => {
        setLocalPermissions(permissionsMap);
        setHasChanges(false);
    }, [permissionsMap]);

    const handlePermissionChange = (role: UserRole, permission: Permission, checked: boolean) => {
        setLocalPermissions(prev => {
            const currentPermissions = prev[role] || [];
            const newPermissions = checked
                ? [...currentPermissions, permission]
                : currentPermissions.filter(p => p !== permission);
            return { ...prev, [role]: [...new Set(newPermissions)] };
        });
        setHasChanges(true);
    };

    const handleSave = async () => {
        setShowConfirmDialog(false);
        try {
            for (const role in localPermissions) {
                if (role !== 'Admin') {
                    await updateRolePermissions(role as UserRole, localPermissions[role as UserRole]);
                }
            }
            showNotification("Permissions mises à jour avec succès.", "success");
            setHasChanges(false);
        } catch (error) {
            showNotification("Erreur lors de la mise à jour des permissions.", "error");
        }
    };

    const handleRoleSelect = (role: UserRole) => {
        if (hasChanges) {
            setShowConfirmDialog(true);
            return;
        }
        setSelectedRole(role);
    };

    const confirmRoleChange = () => {
        setLocalPermissions(permissionsMap);
        setHasChanges(false);
        setShowConfirmDialog(false);
    };

    const handleApplyTemplate = (permissions: Permission[]) => {
        setLocalPermissions(prev => ({
            ...prev,
            [selectedRole]: permissions
        }));
        setHasChanges(true);
    };

    const getPermissionCount = (role: UserRole) => {
        return localPermissions[role]?.length || 0;
    };

    const getTotalPermissions = () => {
        return allPermissions.reduce((total, group) => total + group.permissions.length, 0);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-600"></div>
                <span className="ml-3 text-gray-600 dark:text-gray-400">Chargement des permissions...</span>
            </div>
        );
    }

    const roles: UserRole[] = ['Gérant', 'Reception', 'Commercial'];

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <ShieldCheckIcon className="h-8 w-8 text-lime-600" />
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gestion des Rôles et Permissions</h1>
                            <p className="text-gray-600 dark:text-gray-400">Configurez les accès pour chaque profil utilisateur</p>
                        </div>
                    </div>
                    {hasChanges && (
                        <div className="flex items-center space-x-3">
                            <span className="text-amber-600 dark:text-amber-400 text-sm font-medium flex items-center">
                                <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                                Modifications non sauvegardées
                            </span>
                            <button
                                onClick={() => setShowConfirmDialog(true)}
                                className="bg-lime-600 hover:bg-lime-700 text-white font-medium py-2 px-6 rounded-lg shadow-md transition duration-300"
                            >
                                Enregistrer
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Role Selection */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Sélectionner un Rôle</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {roles.map(role => {
                        const roleInfo = roleDescriptions[role];
                        const permissionCount = getPermissionCount(role);
                        const totalPermissions = getTotalPermissions();
                        const percentage = Math.round((permissionCount / totalPermissions) * 100);
                        
                        return (
                            <div
                                key={role}
                                className={`cursor-pointer rounded-lg border-2 p-4 transition-all duration-200 hover:shadow-md ${
                                    selectedRole === role 
                                        ? 'border-lime-500 bg-lime-50 dark:bg-lime-900/20' 
                                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                }`}
                                onClick={() => handleRoleSelect(role)}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-2xl">{roleInfo.icon}</span>
                                        <h3 className="font-semibold text-gray-900 dark:text-white">{role}</h3>
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${roleInfo.color}`}>
                                        {permissionCount}/{totalPermissions}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{roleInfo.description}</p>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div 
                                        className="bg-lime-600 h-2 rounded-full transition-all duration-300" 
                                        style={{ width: `${percentage}%` }}
                                    ></div>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{percentage}% des permissions</p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Permissions Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <span className="text-2xl">{roleDescriptions[selectedRole].icon}</span>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Permissions pour {selectedRole}</h2>
                                <p className="text-gray-600 dark:text-gray-400">{roleDescriptions[selectedRole].description}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowTemplateModal(true)}
                            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition duration-300"
                        >
                            <TemplateIcon className="h-4 w-4" />
                            <span>Modèles</span>
                        </button>
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="py-4 px-6 text-left font-semibold text-gray-700 dark:text-gray-200">Module</th>
                                <th className="py-4 px-6 text-left font-semibold text-gray-700 dark:text-gray-200">Permission</th>
                                <th className="py-4 px-6 text-center font-semibold text-gray-700 dark:text-gray-200">Accordée</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {allPermissions.map((group) => (
                                <React.Fragment key={group.group}>
                                    {group.permissions.map((perm, permIndex) => {
                                        const isChecked = localPermissions[selectedRole]?.includes(perm.id) || false;
                                        const IconComponent = group.icon;
                                        
                                        return (
                                            <tr key={perm.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                                {permIndex === 0 && (
                                                    <td rowSpan={group.permissions.length} className="py-4 px-6 border-r border-gray-200 dark:border-gray-700 align-top">
                                                        <div className="flex items-center space-x-3">
                                                            <IconComponent className="h-5 w-5 text-gray-500" />
                                                            <div>
                                                                <div className="font-semibold text-gray-900 dark:text-white">{group.group}</div>
                                                                <div className="text-xs text-gray-500 dark:text-gray-400">{group.description}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                )}
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <div className="flex items-center space-x-2">
                                                                <span className="font-medium text-gray-900 dark:text-white">{perm.label}</span>
                                                                {perm.critical && (
                                                                    <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">Critique</span>
                                                                )}
                                                            </div>
                                                            {perm.description && (
                                                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{perm.description}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    <label className="inline-flex items-center">
                                                        <input
                                                            type="checkbox"
                                                            className="form-checkbox h-5 w-5 text-lime-600 rounded focus:ring-lime-500 focus:ring-offset-0"
                                                            checked={isChecked}
                                                            onChange={(e) => handlePermissionChange(selectedRole, perm.id, e.target.checked)}
                                                        />
                                                        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                                                            {isChecked ? 'Accordée' : 'Refusée'}
                                                        </span>
                                                    </label>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Confirmation Dialog */}
            {showConfirmDialog && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
                        <div className="flex items-center space-x-3 mb-4">
                            <ExclamationTriangleIcon className="h-6 w-6 text-amber-500" />
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Modifications non sauvegardées</h3>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Vous avez des modifications non sauvegardées. Que souhaitez-vous faire ?
                        </p>
                        <div className="flex space-x-3">
                            <button
                                onClick={handleSave}
                                className="flex-1 bg-lime-600 hover:bg-lime-700 text-white font-medium py-2 px-4 rounded-lg transition duration-300"
                            >
                                Enregistrer
                            </button>
                            <button
                                onClick={confirmRoleChange}
                                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition duration-300"
                            >
                                Abandonner
                            </button>
                            <button
                                onClick={() => setShowConfirmDialog(false)}
                                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-lg transition duration-300"
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Template Modal */}
            <RoleTemplatesModal
                isOpen={showTemplateModal}
                onClose={() => setShowTemplateModal(false)}
                selectedRole={selectedRole}
                onApplyTemplate={handleApplyTemplate}
                currentPermissions={localPermissions[selectedRole] || []}
            />
        </div>
    );
};

export default PermissionsPage;