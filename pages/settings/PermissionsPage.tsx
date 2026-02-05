import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  usePermissions,
  Permission,
  UserRole,
} from '../../context/PermissionsContext';
import { useNotification } from '../../context/NotificationContext';
import {
  ShieldCheckIcon,
  UserGroupIcon,
  ClipboardCheckIcon,
  ExclamationTriangleIcon,
  TemplateIcon,
  RefreshIcon,
} from '../../components/icons/Icons';

interface PermissionGroup {
  group: string;
  icon: React.ComponentType<any>;
  description: string;
  permissions: {
    id: Permission;
    label: string;
    description?: string;
    critical?: boolean;
  }[];
}

const GROUPS: PermissionGroup[] = [
  {
    group: 'Tableau de Bord',
    icon: ShieldCheckIcon,
    description: 'Accès et visualisation du tableau de bord principal',
    permissions: [{ id: 'dashboard.view', label: 'Voir le tableau de bord' }],
  },
  {
    group: 'Clients',
    icon: UserGroupIcon,
    description: 'Gestion des clients et relations commerciales',
    permissions: [
      { id: 'clients.view', label: 'Consulter' },
      { id: 'clients.manage', label: 'Gérer', critical: true },
    ],
  },
  {
    group: 'Articles',
    icon: ClipboardCheckIcon,
    description: 'Gestion du catalogue produits',
    permissions: [
      { id: 'products.view', label: 'Consulter' },
      { id: 'products.manage', label: 'Gérer', critical: true },
    ],
  },
  {
    group: 'Stock',
    icon: ClipboardCheckIcon,
    description: 'Gestion et suivi des stocks',
    permissions: [
      { id: 'stock.view', label: 'Consulter' },
      { id: 'stock.manage', label: 'Ajuster', critical: true },
    ],
  },
  {
    group: 'Point de Vente',
    icon: ShieldCheckIcon,
    description: 'Accès au système de caisse',
    permissions: [{ id: 'pos.access', label: 'Accéder au POS' }],
  },
  {
    group: 'Commandes',
    icon: ClipboardCheckIcon,
    description: 'Gestion des commandes clients',
    permissions: [
      { id: 'orders.view.own', label: 'Ses commandes' },
      { id: 'orders.view.all', label: 'Toutes les commandes' },
      { id: 'orders.manage', label: 'Gérer', critical: true },
    ],
  },
  {
    group: 'Bons de Livraison',
    icon: ClipboardCheckIcon,
    description: 'Gestion des documents de livraison',
    permissions: [
      { id: 'deliverynotes.view', label: 'Consulter' },
      { id: 'deliverynotes.manage', label: 'Gérer' },
    ],
  },
  {
    group: 'Factures',
    icon: ClipboardCheckIcon,
    description: 'Gestion de la facturation',
    permissions: [
      { id: 'invoices.view', label: 'Consulter' },
      { id: 'invoices.manage', label: 'Gérer', critical: true },
    ],
  },

  {
    group: 'Visites DPD',
    icon: ClipboardCheckIcon,
    description: 'Suivi et gestion des visites clients',
    permissions: [
      {
        id: 'visits.view',
        label: 'Consulter',
        description: 'Voir les visites clients',
      },
      { id: 'visits.create', label: 'Créer', description: 'Créer des visites' },
      {
        id: 'visits.edit',
        label: 'Éditer',
        description: 'Modifier ses propres visites',
      },
      {
        id: 'visits.delete',
        label: 'Supprimer',
        description: 'Supprimer ses propres visites',
      },
      {
        id: 'visits.manage',
        label: 'Gérer tout',
        description: 'Gérer toutes les visites (admin)',
      },
    ],
  },
  {
    group: 'Avoirs',
    icon: ClipboardCheckIcon,
    description: 'Gestion des avoirs et remboursements',
    permissions: [
      { id: 'creditnotes.view', label: 'Consulter' },
      { id: 'creditnotes.manage', label: 'Gérer', critical: true },
    ],
  },
  {
    group: 'Rapports',
    icon: ClipboardCheckIcon,
    description: 'Accès aux analyses et statistiques',
    permissions: [{ id: 'reports.view', label: 'Consulter les rapports' }],
  },
  {
    group: 'Paramètres',
    icon: ShieldCheckIcon,
    description: 'Configuration du système',
    permissions: [
      { id: 'settings.view.company', label: 'Infos Société' },
      { id: 'settings.view.documents', label: 'Documents & Apparence' },
      { id: 'settings.view.users', label: 'Utilisateurs', critical: true },
      { id: 'settings.view.permissions', label: 'Permissions', critical: true },
    ],
  },
];

const ROLES: UserRole[] = [
  'Gérant',
  'Reception',
  'Commercial',
  'Délégué',
  'Logistique',
];
const PermissionsPage: React.FC = () => {
  const { permissionsMap, updateRolePermissions, loading } = usePermissions();
  const [localPermissions, setLocalPermissions] = useState<
    Record<UserRole, Permission[]>
  >({} as Record<UserRole, Permission[]>);
  const [selectedRole, setSelectedRole] = useState<UserRole>('Gérant');
  const [isSaving, setIsSaving] = useState(false);
  const { showNotification } = useNotification();
  const tableRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!loading) {
      // Initialiser les rôles manquants avec un tableau vide
      const initializedMap = { ...permissionsMap };
      ROLES.forEach(role => {
        if (!initializedMap[role]) {
          initializedMap[role] = [];
        }
      });
      setLocalPermissions(initializedMap);
    }
  }, [permissionsMap, loading]);

  const totalPermissions = useMemo(
    () => GROUPS.reduce((acc, g) => acc + g.permissions.length, 0),
    []
  );

  const permissionCount = (role: UserRole) =>
    localPermissions[role]?.length || 0;

  const onToggle = (role: UserRole, perm: Permission, checked: boolean) => {
    setLocalPermissions(prev => {
      const current = new Set(prev[role] || []);
      if (checked) current.add(perm);
      else current.delete(perm);
      return { ...prev, [role]: Array.from(current) };
    });
    // hasChanges supprimé - bouton toujours actif
  };

  const onSave = async () => {
    if (!selectedRole) return;
    setIsSaving(true);
    try {
      await updateRolePermissions(
        selectedRole,
        localPermissions[selectedRole] || []
      );
    } catch (e) {
      showNotification('Erreur lors de la sauvegarde.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const onSaveAll = async () => {
    setIsSaving(true);
    try {
      for (const role of ROLES) {
        await updateRolePermissions(role, localPermissions[role] || [], {
          silent: true,
        });
      }
      showNotification(
        'Toutes les permissions ont été enregistrées en base de données.',
        'success'
      );
    } catch (e) {
      showNotification(
        'Erreur lors de la sauvegarde de toutes les permissions.',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const onSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setTimeout(
      () =>
        tableRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        }),
      100
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-600"></div>
        <span className="ml-3 text-gray-600 dark:text-gray-400">
          Chargement des permissions...
        </span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="rounded-lg bg-lime-50 dark:bg-lime-900/20 border border-lime-200 dark:border-lime-800 p-4 text-sm text-lime-800 dark:text-lime-200">
        <strong>Appliqué à 100 % :</strong> les permissions sont enregistrées
        directement en base de données (table{' '}
        <code className="bg-lime-100 dark:bg-lime-900/40 px-1 rounded">
          role_permissions
        </code>
        ). La barre latérale et l’accès aux pages se mettent à jour
        immédiatement pour tous les rôles.
      </div>

      {/* Sélection de rôle */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Sélectionner un Rôle
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {ROLES.map(role => {
            const count = permissionCount(role);
            const pct = Math.round((count / totalPermissions) * 100);
            return (
              <div
                key={role}
                onClick={() => onSelectRole(role)}
                className={`cursor-pointer rounded-lg border-2 p-4 transition-all ${selectedRole === role ? 'border-lime-500 bg-lime-50 dark:bg-lime-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {role}
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs font-medium border bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                    {count}/{totalPermissions}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-lime-600 h-2 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  {pct}% des permissions
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Table des permissions */}
      <div
        ref={tableRef}
        className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ShieldCheckIcon className="h-6 w-6 text-lime-600" />
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Permissions pour {selectedRole}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Cochez les accès à accorder au rôle sélectionné
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onSave}
              disabled={isSaving}
              className="px-4 py-2 rounded-lg bg-lime-600 hover:bg-lime-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Enregistrement…' : `Enregistrer ${selectedRole}`}
            </button>
            <button
              onClick={onSaveAll}
              disabled={isSaving}
              className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Enregistrement…' : 'Enregistrer tout'}
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="py-4 px-6 text-left font-semibold text-gray-700 dark:text-gray-200">
                  Module
                </th>
                <th className="py-4 px-6 text-left font-semibold text-gray-700 dark:text-gray-200">
                  Permission
                </th>
                <th className="py-4 px-6 text-center font-semibold text-gray-700 dark:text-gray-200">
                  Accordée
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {GROUPS.map(group => (
                <React.Fragment key={group.group}>
                  {group.permissions.map((perm, idx) => {
                    const isChecked = (
                      localPermissions[selectedRole] || []
                    ).includes(perm.id);
                    const Icon = group.icon;
                    return (
                      <tr
                        key={perm.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      >
                        {idx === 0 && (
                          <td
                            rowSpan={group.permissions.length}
                            className="py-4 px-6 border-r border-gray-200 dark:border-gray-700 align-top"
                          >
                            <div className="flex items-center space-x-3">
                              <Icon className="h-5 w-5 text-gray-500" />
                              <div>
                                <div className="font-semibold text-gray-900 dark:text-white">
                                  {group.group}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  {group.description}
                                </div>
                              </div>
                            </div>
                          </td>
                        )}
                        <td className="py-4 px-6">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {perm.label}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <label className="inline-flex items-center">
                            <input
                              type="checkbox"
                              className="form-checkbox h-5 w-5 text-lime-600 rounded focus:ring-lime-500"
                              checked={isChecked}
                              onChange={e =>
                                onToggle(
                                  selectedRole,
                                  perm.id,
                                  e.target.checked
                                )
                              }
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
        {!localPermissions[selectedRole]?.length && (
          <div className="p-4 text-sm text-amber-700 bg-amber-50 dark:bg-amber-900/30">
            Aucune permission chargée pour {selectedRole}. Vérifiez la table
            role_permissions et rechargez la page.
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionsPage;
