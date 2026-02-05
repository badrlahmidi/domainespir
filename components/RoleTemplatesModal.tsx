import React, { useState } from 'react';
import { Permission, UserRole } from '../context/PermissionsContext';
import { useNotification } from '../context/NotificationContext';
import {
  XMarkIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  ClipboardCheckIcon,
} from './icons/Icons';

interface RoleTemplate {
  name: string;
  description: string;
  icon: string;
  permissions: Permission[];
  color: string;
}

const roleTemplates: Partial<Record<UserRole, RoleTemplate[]>> = {
  Gérant: [
    {
      name: 'Gérant Complet',
      description: 'Accès total à toutes les fonctionnalités (recommandé)',
      icon: '👑',
      color: 'bg-purple-50 border-purple-200 text-purple-800',
      permissions: [
        'dashboard.view',
        'clients.view',
        'clients.manage',
        'products.view',
        'products.manage',
        'stock.view',
        'stock.manage',
        'pos.access',
        'orders.view.all',
        'orders.manage',
        'deliverynotes.view',
        'deliverynotes.manage',
        'invoices.view',
        'invoices.manage',
        'creditnotes.view',
        'creditnotes.manage',
        'reports.view',
        'settings.view.company',
        'settings.view.documents',
        'settings.view.users',
        'settings.view.permissions',
      ],
    },
    {
      name: 'Gérant Opérationnel',
      description: 'Gestion quotidienne sans accès aux paramètres critiques',
      icon: '⚙️',
      color: 'bg-blue-50 border-blue-200 text-blue-800',
      permissions: [
        'dashboard.view',
        'clients.view',
        'clients.manage',
        'products.view',
        'products.manage',
        'stock.view',
        'stock.manage',
        'pos.access',
        'orders.view.all',
        'orders.manage',
        'deliverynotes.view',
        'deliverynotes.manage',
        'invoices.view',
        'invoices.manage',
        'creditnotes.view',
        'creditnotes.manage',
        'reports.view',
        'settings.view.company',
      ],
    },
  ],
  Reception: [
    {
      name: 'Réception Standard',
      description: 'Accueil clients et gestion des commandes (recommandé)',
      icon: '📞',
      color: 'bg-green-50 border-green-200 text-green-800',
      permissions: [
        'dashboard.view',
        'clients.view',
        'products.view',
        'stock.view',
        'pos.access',
        'orders.view.all',
        'orders.manage',
        'deliverynotes.view',
      ],
    },
    {
      name: 'Réception Avancée',
      description: 'Réception avec gestion des documents et clients',
      icon: '📋',
      color: 'bg-blue-50 border-blue-200 text-blue-800',
      permissions: [
        'dashboard.view',
        'clients.view',
        'clients.manage',
        'products.view',
        'stock.view',
        'pos.access',
        'orders.view.all',
        'orders.manage',
        'deliverynotes.view',
        'deliverynotes.manage',
        'invoices.view',
      ],
    },
    {
      name: 'Réception Limitée',
      description: 'Accès minimal pour la prise de commandes uniquement',
      icon: '🔒',
      color: 'bg-gray-50 border-gray-200 text-gray-800',
      permissions: [
        'dashboard.view',
        'clients.view',
        'products.view',
        'pos.access',
        'orders.view.own',
      ],
    },
  ],
  Commercial: [
    {
      name: 'Commercial Standard',
      description: 'Ventes et suivi client complet (recommandé)',
      icon: '💼',
      color: 'bg-green-50 border-green-200 text-green-800',
      permissions: [
        'dashboard.view',
        'clients.view',
        'clients.manage',
        'products.view',
        'stock.view',
        'pos.access',
        'orders.view.own',
        'orders.manage',
        'deliverynotes.view',
        'invoices.view',
        'reports.view',
      ],
    },
    {
      name: 'Commercial Senior',
      description: 'Commercial avec accès élargi aux données équipe',
      icon: '🎯',
      color: 'bg-purple-50 border-purple-200 text-purple-800',
      permissions: [
        'dashboard.view',
        'clients.view',
        'clients.manage',
        'products.view',
        'stock.view',
        'pos.access',
        'orders.view.all',
        'orders.manage',
        'deliverynotes.view',
        'deliverynotes.manage',
        'invoices.view',
        'invoices.manage',
        'reports.view',
      ],
    },
    {
      name: 'Commercial Junior',
      description: 'Commercial débutant avec permissions restreintes',
      icon: '🌟',
      color: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      permissions: [
        'dashboard.view',
        'clients.view',
        'products.view',
        'stock.view',
        'pos.access',
        'orders.view.own',
      ],
    },
  ],
};

interface RoleTemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedRole: UserRole;
  onApplyTemplate: (permissions: Permission[]) => void;
  currentPermissions: Permission[];
}

const RoleTemplatesModal: React.FC<RoleTemplatesModalProps> = ({
  isOpen,
  onClose,
  selectedRole,
  onApplyTemplate,
  currentPermissions,
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<RoleTemplate | null>(
    null
  );
  const { showNotification } = useNotification();

  if (!isOpen) return null;

  const handleApplyTemplate = () => {
    if (!selectedTemplate) return;

    onApplyTemplate(selectedTemplate.permissions);
    showNotification(
      `Modèle "${selectedTemplate.name}" appliqué avec succès.`,
      'success'
    );
    onClose();
  };

  const templates = roleTemplates[selectedRole] || [];

  const getMatchPercentage = (templatePermissions: Permission[]) => {
    const matches = templatePermissions.filter(p =>
      currentPermissions.includes(p)
    ).length;
    return Math.round((matches / templatePermissions.length) * 100);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <ShieldCheckIcon className="h-6 w-6 text-lime-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Modèles pour {selectedRole}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Sélectionnez un modèle prédéfini pour configurer rapidement les
                permissions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {templates.map((template, index) => {
              const matchPercentage = getMatchPercentage(template.permissions);
              const isCurrentMatch =
                matchPercentage === 100 &&
                currentPermissions.length === template.permissions.length;

              return (
                <div
                  key={index}
                  className={`cursor-pointer rounded-lg border-2 p-4 transition-all duration-200 hover:shadow-lg ${
                    selectedTemplate?.name === template.name
                      ? 'border-lime-500 bg-lime-50 dark:bg-lime-900/20'
                      : isCurrentMatch
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : `border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600`
                  }`}
                  onClick={() => setSelectedTemplate(template)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{template.icon}</span>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {template.name}
                      </h3>
                    </div>
                    {isCurrentMatch && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                        Actuel
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                    {template.description}
                  </p>

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500">
                      {template.permissions.length} permissions
                    </span>
                    <span className="text-xs text-gray-500">
                      {matchPercentage}% correspondance
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div
                      className="bg-lime-600 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${matchPercentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Template Details */}
          {selectedTemplate && (
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-4">
                <span className="text-3xl">{selectedTemplate.icon}</span>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedTemplate.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedTemplate.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {selectedTemplate.permissions.map(permission => (
                  <div
                    key={permission}
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      currentPermissions.includes(permission)
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {permission.split('.').pop()}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {selectedTemplate
              ? `${selectedTemplate.permissions.length} permissions seront appliquées`
              : 'Sélectionnez un modèle'}
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleApplyTemplate}
              disabled={!selectedTemplate}
              className="px-6 py-2 bg-lime-600 hover:bg-lime-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              Appliquer le modèle
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleTemplatesModal;
