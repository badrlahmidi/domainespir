import React, { useState, useEffect } from 'react';
import { usePermissions, Permission, UserRole } from '../../context/PermissionsContext';
import { useNotification } from '../../context/NotificationContext';
import { ShieldCheckIcon } from '../../components/icons/Icons';

const allPermissions: { group: string, permissions: { id: Permission, label: string }[] }[] = [
    { group: 'Tableau de Bord', permissions: [{ id: 'dashboard.view', label: 'Voir le tableau de bord' }] },
    { group: 'Clients', permissions: [{ id: 'clients.view', label: 'Voir' }, { id: 'clients.manage', label: 'Gérer (Ajouter/Modifier/Supprimer)' }] },
    { group: 'Articles', permissions: [{ id: 'products.view', label: 'Voir' }, { id: 'products.manage', label: 'Gérer' }] },
    { group: 'Stock', permissions: [{ id: 'stock.view', label: 'Voir' }, { id: 'stock.manage', label: 'Ajuster' }] },
    { group: 'Point de Vente', permissions: [{ id: 'pos.access', label: 'Accéder au POS' }] },
    { group: 'Commandes', permissions: [{ id: 'orders.view.own', label: 'Voir ses propres commandes' }, { id: 'orders.view.all', label: 'Voir toutes les commandes' }, { id: 'orders.manage', label: 'Gérer (Valider/Annuler)' }] },
    { group: 'Bons de Livraison', permissions: [{ id: 'deliverynotes.view', label: 'Voir' }, { id: 'deliverynotes.manage', label: 'Gérer' }] },
    { group: 'Factures', permissions: [{ id: 'invoices.view', label: 'Voir' }, { id: 'invoices.manage', label: 'Gérer' }] },
    { group: 'Avoirs', permissions: [{ id: 'creditnotes.view', label: 'Voir' }, { id: 'creditnotes.manage', label: 'Gérer' }] },
    { group: 'Rapports', permissions: [{ id: 'reports.view', label: 'Voir les rapports' }] },
    { group: 'Paramètres', permissions: [
        { id: 'settings.view.company', label: 'Voir Infos Société' },
        { id: 'settings.view.documents', label: 'Voir Docs & Apparence' },
        { id: 'settings.view.users', label: 'Gérer les Utilisateurs' },
        { id: 'settings.view.permissions', label: 'Gérer les Permissions' },
    ] },
];

const PermissionsPage: React.FC = () => {
    const { permissionsMap, updateRolePermissions, loading } = usePermissions();
    const [localPermissions, setLocalPermissions] = useState(permissionsMap);
    const { showNotification } = useNotification();

    useEffect(() => {
        setLocalPermissions(permissionsMap);
    }, [permissionsMap]);

    const handlePermissionChange = (role: UserRole, permission: Permission, checked: boolean) => {
        setLocalPermissions(prev => {
            const currentPermissions = prev[role] || [];
            const newPermissions = checked
                ? [...currentPermissions, permission]
                : currentPermissions.filter(p => p !== permission);
            return { ...prev, [role]: [...new Set(newPermissions)] };
        });
    };

    const handleSave = async () => {
        for (const role in localPermissions) {
            if (role !== 'Admin') {
                await updateRolePermissions(role as UserRole, localPermissions[role as UserRole]);
            }
        }
        showNotification("Permissions mises à jour avec succès.", "success");
    };

    if (loading) {
        return <div>Chargement des permissions...</div>;
    }

    const roles: UserRole[] = ['Gérant', 'Reception', 'Commercial'];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">Gestion des Rôles et Permissions</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b dark:border-gray-600">
                            <th className="py-3 px-2 text-left font-semibold text-gray-700 dark:text-gray-200">Module</th>
                            <th className="py-3 px-2 text-left font-semibold text-gray-700 dark:text-gray-200">Permission</th>
                            {roles.map(role => (
                                <th key={role} className="py-3 px-2 text-center font-semibold text-gray-700 dark:text-gray-200">{role}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {allPermissions.map((group, groupIndex) => (
                            <React.Fragment key={group.group}>
                                {group.permissions.map((perm, permIndex) => (
                                    <tr key={perm.id} className="border-b dark:border-gray-700">
                                        {permIndex === 0 && (
                                            <td rowSpan={group.permissions.length} className="py-3 px-2 font-bold text-gray-800 dark:text-gray-100 border-r dark:border-gray-600 align-top">
                                                {group.group}
                                            </td>
                                        )}
                                        <td className="py-3 px-2 text-gray-600 dark:text-gray-300">{perm.label}</td>
                                        {roles.map(role => (
                                            <td key={`${role}-${perm.id}`} className="py-3 px-2 text-center">
                                                <input
                                                    type="checkbox"
                                                    className="h-5 w-5 text-lime-600 rounded focus:ring-lime-500"
                                                    checked={localPermissions[role]?.includes(perm.id) || false}
                                                    onChange={(e) => handlePermissionChange(role, perm.id, e.target.checked)}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex justify-end pt-6 mt-4 border-t dark:border-gray-600">
                <button onClick={handleSave} className="bg-lime-600 hover:bg-lime-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300">
                    Enregistrer les modifications
                </button>
            </div>
        </div>
    );
};

export default PermissionsPage;