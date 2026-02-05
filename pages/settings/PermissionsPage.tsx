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
import { PERMISSION_HIERARCHY } from '@/types';

interface PermissionGroup {
  group: string;
  icon: React.ComponentType<any>;
  description: string;
  permissions: {
    id: Permission;
    label: string;
    description?: string;
    critical?: boolean;
    type?: 'view' | 'create' | 'edit' | 'delete' | 'export' | 'manage' | 'other';
  }[];
}

/**
 * Configuration des groupes de permissions avec CRUD granulaire
 * Chaque module suit le pattern: Consulter, Créer, Modifier, Supprimer, Exporter, Gérer tout
 */
const GROUPS: PermissionGroup[] = [
  {
    group: 'Tableau de Bord',
    icon: ShieldCheckIcon,
    description: 'Accès et visualisation du tableau de bord principal',
    permissions: [
      { id: 'dashboard.view', label: 'Voir le tableau de bord', type: 'view' },
    ],
  },
  {
    group: 'Clients',
    icon: UserGroupIcon,
    description: 'Gestion des clients et relations commerciales',
    permissions: [
      { id: 'clients.view', label: 'Consulter', description: 'Voir la liste et les détails des clients', type: 'view' },
      { id: 'clients.create', label: 'Créer', description: 'Ajouter de nouveaux clients', type: 'create' },
      { id: 'clients.edit', label: 'Modifier', description: 'Modifier les informations des clients', type: 'edit' },
      { id: 'clients.delete', label: 'Supprimer', description: 'Supprimer des clients', type: 'delete', critical: true },
      { id: 'clients.export', label: 'Exporter', description: 'Exporter en PDF/Excel', type: 'export' },
      { id: 'clients.manage', label: 'Gérer tout', description: 'Accès administrateur complet', type: 'manage', critical: true },
    ],
  },
  {
    group: 'Articles',
    icon: ClipboardCheckIcon,
    description: 'Gestion du catalogue produits',
    permissions: [
      { id: 'products.view', label: 'Consulter', description: 'Voir la liste et les détails des produits', type: 'view' },
      { id: 'products.create', label: 'Créer', description: 'Ajouter de nouveaux produits', type: 'create' },
      { id: 'products.edit', label: 'Modifier', description: 'Modifier les informations des produits', type: 'edit' },
      { id: 'products.delete', label: 'Supprimer', description: 'Supprimer des produits', type: 'delete', critical: true },
      { id: 'products.export', label: 'Exporter', description: 'Exporter en PDF/Excel', type: 'export' },
      { id: 'products.manage', label: 'Gérer tout', description: 'Accès administrateur complet', type: 'manage', critical: true },
    ],
  },
  {
    group: 'Stock',
    icon: ClipboardCheckIcon,
    description: 'Gestion et suivi des stocks',
    permissions: [
      { id: 'stock.view', label: 'Consulter', description: 'Voir les niveaux de stock', type: 'view' },
      { id: 'stock.adjust', label: 'Ajuster', description: 'Faire des ajustements de stock', type: 'edit', critical: true },
      { id: 'stock.export', label: 'Exporter', description: 'Exporter en PDF/Excel', type: 'export' },
      { id: 'stock.manage', label: 'Gérer tout', description: 'Accès administrateur complet', type: 'manage', critical: true },
    ],
  },
  {
    group: 'Point de Vente',
    icon: ShieldCheckIcon,
    description: 'Accès au système de caisse',
    permissions: [
      { id: 'pos.access', label: 'Accéder au POS', description: 'Utiliser le point de vente', type: 'other' },
    ],
  },
  {
    group: 'Commandes',
    icon: ClipboardCheckIcon,
    description: 'Gestion des commandes clients',
    permissions: [
      { id: 'orders.view.own', label: 'Voir ses commandes', description: 'Voir uniquement ses propres commandes', type: 'view' },
      { id: 'orders.view.all', label: 'Voir toutes', description: 'Voir toutes les commandes', type: 'view' },
      { id: 'orders.create', label: 'Créer', description: 'Créer de nouvelles commandes', type: 'create' },
      { id: 'orders.edit', label: 'Modifier', description: 'Modifier les commandes', type: 'edit' },
      { id: 'orders.cancel', label: 'Annuler', description: 'Annuler des commandes', type: 'delete' },
      { id: 'orders.delete', label: 'Supprimer', description: 'Supprimer des commandes', type: 'delete', critical: true },
      { id: 'orders.export', label: 'Exporter', description: 'Exporter en PDF/Excel', type: 'export' },
      { id: 'orders.manage', label: 'Gérer tout', description: 'Accès administrateur complet', type: 'manage', critical: true },
    ],
  },
  {
    group: 'Bons de Livraison',
    icon: ClipboardCheckIcon,
    description: 'Gestion des documents de livraison',
    permissions: [
      { id: 'deliverynotes.view', label: 'Consulter', description: 'Voir les bons de livraison', type: 'view' },
      { id: 'deliverynotes.create', label: 'Créer', description: 'Créer des bons de livraison', type: 'create' },
      { id: 'deliverynotes.edit', label: 'Modifier', description: 'Modifier les bons de livraison', type: 'edit' },
      { id: 'deliverynotes.delete', label: 'Supprimer', description: 'Supprimer des bons de livraison', type: 'delete', critical: true },
      { id: 'deliverynotes.export', label: 'Exporter', description: 'Exporter en PDF/Excel', type: 'export' },
      { id: 'deliverynotes.manage', label: 'Gérer tout', description: 'Accès administrateur complet', type: 'manage', critical: true },
    ],
  },
  {
    group: 'Factures',
    icon: ClipboardCheckIcon,
    description: 'Gestion de la facturation',
    permissions: [
      { id: 'invoices.view', label: 'Consulter', description: 'Voir les factures', type: 'view' },
      { id: 'invoices.create', label: 'Créer', description: 'Créer des factures', type: 'create' },
      { id: 'invoices.edit', label: 'Modifier', description: 'Modifier les factures', type: 'edit' },
      { id: 'invoices.delete', label: 'Supprimer', description: 'Supprimer des factures', type: 'delete', critical: true },
      { id: 'invoices.export', label: 'Exporter', description: 'Exporter en PDF/Excel', type: 'export' },
      { id: 'invoices.manage', label: 'Gérer tout', description: 'Accès administrateur complet', type: 'manage', critical: true },
    ],
  },
  {
    group: 'Avoirs',
    icon: ClipboardCheckIcon,
    description: 'Gestion des avoirs et remboursements',
    permissions: [
      { id: 'creditnotes.view', label: 'Consulter', description: 'Voir les avoirs', type: 'view' },
      { id: 'creditnotes.create', label: 'Créer', description: 'Créer des avoirs', type: 'create' },
      { id: 'creditnotes.edit', label: 'Modifier', description: 'Modifier les avoirs', type: 'edit' },
      { id: 'creditnotes.delete', label: 'Supprimer', description: 'Supprimer des avoirs', type: 'delete', critical: true },
      { id: 'creditnotes.export', label: 'Exporter', description: 'Exporter en PDF/Excel', type: 'export' },
      { id: 'creditnotes.manage', label: 'Gérer tout', description: 'Accès administrateur complet', type: 'manage', critical: true },
    ],
  },
  {
    group: 'Visites DPD',
    icon: ClipboardCheckIcon,
    description: 'Suivi et gestion des visites clients',
    permissions: [
      { id: 'visits.view', label: 'Consulter', description: 'Voir les visites clients', type: 'view' },
      { id: 'visits.create', label: 'Créer', description: 'Créer des visites', type: 'create' },
      { id: 'visits.edit', label: 'Modifier', description: 'Modifier ses propres visites', type: 'edit' },
      { id: 'visits.delete', label: 'Supprimer', description: 'Supprimer ses propres visites', type: 'delete', critical: true },
      { id: 'visits.export', label: 'Exporter', description: 'Exporter en PDF/Excel', type: 'export' },
      { id: 'visits.manage', label: 'Gérer tout', description: 'Gérer toutes les visites (admin)', type: 'manage', critical: true },
    ],
  },
  {
    group: 'Relances',
    icon: ClipboardCheckIcon,
    description: 'Gestion des relances et suivis clients',
    permissions: [
      { id: 'followups.view', label: 'Consulter', description: 'Voir les relances', type: 'view' },
      { id: 'followups.create', label: 'Créer', description: 'Créer des relances', type: 'create' },
      { id: 'followups.edit', label: 'Modifier', description: 'Modifier les relances', type: 'edit' },
      { id: 'followups.delete', label: 'Supprimer', description: 'Supprimer des relances', type: 'delete', critical: true },
      { id: 'followups.manage', label: 'Gérer tout', description: 'Accès administrateur complet', type: 'manage', critical: true },
    ],
  },
  {
    group: 'Rapports',
    icon: ClipboardCheckIcon,
    description: 'Accès aux analyses et statistiques',
    permissions: [
      { id: 'reports.view', label: 'Consulter', description: 'Voir les rapports', type: 'view' },
      { id: 'reports.export', label: 'Exporter', description: 'Exporter les rapports', type: 'export' },
    ],
  },
  {
    group: 'Paramètres',
    icon: ShieldCheckIcon,
    description: 'Configuration du système (Admin uniquement)',
    permissions: [
      { id: 'settings.view.company', label: 'Voir Société', description: 'Voir les infos société', type: 'view' },
      { id: 'settings.edit.company', label: 'Modifier Société', description: 'Modifier les infos société', type: 'edit', critical: true },
      { id: 'settings.view.documents', label: 'Voir Documents', description: 'Voir les paramètres documents', type: 'view' },
      { id: 'settings.edit.documents', label: 'Modifier Documents', description: 'Modifier les paramètres documents', type: 'edit', critical: true },
      { id: 'settings.view.taxes', label: 'Voir TVA', description: 'Voir les taux de TVA', type: 'view' },
      { id: 'settings.edit.taxes', label: 'Modifier TVA', description: 'Gérer les taux de TVA', type: 'edit', critical: true },
      { id: 'settings.view.payments', label: 'Voir Paiements', description: 'Voir les méthodes de paiement', type: 'view' },
      { id: 'settings.edit.payments', label: 'Modifier Paiements', description: 'Gérer les méthodes de paiement', type: 'edit', critical: true },
      { id: 'settings.view.users', label: 'Voir Utilisateurs', description: 'Voir la liste des utilisateurs', type: 'view', critical: true },
      { id: 'settings.manage.users', label: 'Gérer Utilisateurs', description: 'Créer/modifier/supprimer des utilisateurs', type: 'manage', critical: true },
      { id: 'settings.view.permissions', label: 'Voir Permissions', description: 'Voir les permissions des rôles', type: 'view', critical: true },
      { id: 'settings.edit.permissions', label: 'Modifier Permissions', description: 'Modifier les permissions des rôles', type: 'edit', critical: true },
    ],
  },
];

/**
 * Obtenir la couleur du badge selon le type de permission
 */
const getPermissionTypeColor = (type?: string) => {
  switch (type) {
    case 'view':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    case 'create':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
    case 'edit':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
    case 'delete':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
    case 'export':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
    case 'manage':
      return 'bg-gray-800 text-white dark:bg-gray-200 dark:text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }
};

/**
 * Obtenir l'icône emoji selon le type de permission
 */
const getPermissionTypeIcon = (type?: string) => {
  switch (type) {
    case 'view': return '👁️';
    case 'create': return '➕';
    case 'edit': return '✏️';
    case 'delete': return '🗑️';
    case 'export': return '📤';
    case 'manage': return '👑';
    default: return '⚙️';
  }
};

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
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(GROUPS.map(g => g.group)));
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

  /**
   * Vérifie si une permission est effectivement accordée (directement ou via hiérarchie)
   */
  const isPermissionGranted = (role: UserRole, permId: Permission): boolean => {
    const perms = localPermissions[role] || [];
    if (perms.includes(permId)) return true;
    
    // Vérifier si une permission "manage" couvre cette permission
    for (const [manageKey, coveredPerms] of Object.entries(PERMISSION_HIERARCHY)) {
      if (perms.includes(manageKey as Permission) && coveredPerms.includes(permId)) {
        return true;
      }
    }
    return false;
  };

  /**
   * Vérifie si une permission est couverte par une permission "manage"
   */
  const isCoveredByManage = (role: UserRole, permId: Permission): boolean => {
    const perms = localPermissions[role] || [];
    for (const [manageKey, coveredPerms] of Object.entries(PERMISSION_HIERARCHY)) {
      if (perms.includes(manageKey as Permission) && coveredPerms.includes(permId) && manageKey !== permId) {
        return true;
      }
    }
    return false;
  };

  const onToggle = (role: UserRole, perm: Permission, checked: boolean) => {
    setLocalPermissions(prev => {
      const current = new Set(prev[role] || []);
      if (checked) {
        current.add(perm);
      } else {
        current.delete(perm);
        // Si on décoche une permission "manage", on ne supprime pas automatiquement les sous-permissions
      }
      return { ...prev, [role]: Array.from(current) };
    });
  };

  /**
   * Sélectionner/désélectionner toutes les permissions d'un groupe
   */
  const onToggleGroup = (group: PermissionGroup, checked: boolean) => {
    setLocalPermissions(prev => {
      const current = new Set(prev[selectedRole] || []);
      group.permissions.forEach(perm => {
        if (checked) {
          current.add(perm.id);
        } else {
          current.delete(perm.id);
        }
      });
      return { ...prev, [selectedRole]: Array.from(current) };
    });
  };

  /**
   * Vérifie si toutes les permissions d'un groupe sont sélectionnées
   */
  const isGroupFullySelected = (group: PermissionGroup): boolean => {
    const perms = localPermissions[selectedRole] || [];
    return group.permissions.every(p => perms.includes(p.id));
  };

  /**
   * Vérifie si certaines permissions d'un groupe sont sélectionnées
   */
  const isGroupPartiallySelected = (group: PermissionGroup): boolean => {
    const perms = localPermissions[selectedRole] || [];
    const selected = group.permissions.filter(p => perms.includes(p.id)).length;
    return selected > 0 && selected < group.permissions.length;
  };

  const toggleGroupExpansion = (groupName: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupName)) {
        next.delete(groupName);
      } else {
        next.add(groupName);
      }
      return next;
    });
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
          {/* Légende des types */}
          <div className="px-6 py-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600 flex flex-wrap gap-2 items-center">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300 mr-2">Légende:</span>
            <span className={`text-xs px-2 py-1 rounded ${getPermissionTypeColor('view')}`}>👁️ Consulter</span>
            <span className={`text-xs px-2 py-1 rounded ${getPermissionTypeColor('create')}`}>➕ Créer</span>
            <span className={`text-xs px-2 py-1 rounded ${getPermissionTypeColor('edit')}`}>✏️ Modifier</span>
            <span className={`text-xs px-2 py-1 rounded ${getPermissionTypeColor('delete')}`}>🗑️ Supprimer</span>
            <span className={`text-xs px-2 py-1 rounded ${getPermissionTypeColor('export')}`}>📤 Exporter</span>
            <span className={`text-xs px-2 py-1 rounded ${getPermissionTypeColor('manage')}`}>👑 Admin</span>
          </div>
          
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {GROUPS.map(group => {
              const Icon = group.icon;
              const isExpanded = expandedGroups.has(group.group);
              const isFullySelected = isGroupFullySelected(group);
              const isPartiallySelected = isGroupPartiallySelected(group);
              const selectedCount = group.permissions.filter(p => 
                (localPermissions[selectedRole] || []).includes(p.id)
              ).length;
              
              return (
                <div key={group.group} className="bg-white dark:bg-gray-800">
                  {/* En-tête du groupe - cliquable pour expand/collapse */}
                  <div 
                    className="flex items-center justify-between px-6 py-4 bg-gray-50 dark:bg-gray-700/50 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => toggleGroupExpansion(group.group)}
                  >
                    <div className="flex items-center space-x-3">
                      <button className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                        <svg 
                          className={`h-5 w-5 transform transition-transform ${isExpanded ? 'rotate-90' : ''}`} 
                          fill="none" 
                          viewBox="0 0 24 24" 
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                      <Icon className="h-5 w-5 text-lime-600" />
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {group.group}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {group.description}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {selectedCount}/{group.permissions.length}
                      </span>
                      <label 
                        className="inline-flex items-center"
                        onClick={e => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          className="form-checkbox h-5 w-5 text-lime-600 rounded focus:ring-lime-500"
                          checked={isFullySelected}
                          ref={input => {
                            if (input) input.indeterminate = isPartiallySelected;
                          }}
                          onChange={e => onToggleGroup(group, e.target.checked)}
                        />
                        <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Tout
                        </span>
                      </label>
                    </div>
                  </div>
                  
                  {/* Liste des permissions du groupe */}
                  {isExpanded && (
                    <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
                      {group.permissions.map(perm => {
                        const isChecked = (localPermissions[selectedRole] || []).includes(perm.id);
                        const isEffectivelyGranted = isPermissionGranted(selectedRole, perm.id);
                        const coveredByManage = isCoveredByManage(selectedRole, perm.id);
                        
                        return (
                          <div
                            key={perm.id}
                            className={`flex items-center justify-between px-6 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/30 ${
                              perm.critical ? 'bg-red-50/30 dark:bg-red-900/10' : ''
                            }`}
                          >
                            <div className="flex items-center space-x-3 flex-1">
                              <span className={`text-xs px-2 py-1 rounded font-medium ${getPermissionTypeColor(perm.type)}`}>
                                {getPermissionTypeIcon(perm.type)} {perm.label}
                              </span>
                              {perm.description && (
                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                  {perm.description}
                                </span>
                              )}
                              {perm.critical && (
                                <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded">
                                  Critique
                                </span>
                              )}
                              {coveredByManage && !isChecked && (
                                <span className="text-xs px-2 py-0.5 bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-400 rounded">
                                  Via "Gérer tout"
                                </span>
                              )}
                            </div>
                            <label className="inline-flex items-center">
                              <input
                                type="checkbox"
                                className={`form-checkbox h-5 w-5 rounded focus:ring-lime-500 ${
                                  coveredByManage && !isChecked 
                                    ? 'text-lime-400 cursor-not-allowed' 
                                    : 'text-lime-600'
                                }`}
                                checked={isEffectivelyGranted}
                                disabled={coveredByManage && !isChecked}
                                onChange={e => onToggle(selectedRole, perm.id, e.target.checked)}
                              />
                              <span className={`ml-2 text-sm ${
                                isEffectivelyGranted 
                                  ? 'text-lime-600 dark:text-lime-400 font-medium' 
                                  : 'text-gray-400 dark:text-gray-500'
                              }`}>
                                {isEffectivelyGranted ? 'Oui' : 'Non'}
                              </span>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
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
