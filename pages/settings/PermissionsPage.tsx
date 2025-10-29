import React, { useState, useEffect, useRef } from 'react';
import { usePermissions, Permission, UserRole } from '../../context/PermissionsContext';
import { useNotification } from '../../context/NotificationContext';
import { ShieldCheckIcon, UserGroupIcon, ClipboardCheckIcon, ExclamationTriangleIcon, TemplateIcon } from '../../components/icons/Icons';
import RoleTemplatesModal from '../../components/RoleTemplatesModal';

/* NOTE: UX Improvements
 - Auto-scroll to the permissions table after selecting a role
 - Clear inline info when a role has no permissions loaded
*/

// ... keep all previous code, only show diffs for clarity ...

const PermissionsPage: React.FC = () => {
  const { permissionsMap, updateRolePermissions, loading } = usePermissions();
  const [localPermissions, setLocalPermissions] = useState(permissionsMap);
  const [selectedRole, setSelectedRole] = useState<UserRole>('Gérant');
  const [hasChanges, setHasChanges] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const { showNotification } = useNotification();

  const tableRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLocalPermissions(permissionsMap);
    setHasChanges(false);
  }, [permissionsMap]);

  const handlePermissionChange = (role: UserRole, permission: Permission, checked: boolean) => {
    setLocalPermissions(prev => {
      const currentPermissions = prev[role] || [];
      const newPermissions = checked ? [...currentPermissions, permission] : currentPermissions.filter(p => p !== permission);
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
      showNotification('Permissions mises à jour avec succès.', 'success');
      setHasChanges(false);
    } catch (error) {
      showNotification("Erreur lors de la mise à jour des permissions.", 'error');
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    if (hasChanges) { setShowConfirmDialog(true); return; }
    setSelectedRole(role);
    setTimeout(() => tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const roles: UserRole[] = ['Gérant', 'Reception', 'Commercial', 'Logistique'];

  const getPermissionCount = (role: UserRole) => localPermissions[role]?.length || 0;
  const getTotalPermissions = () => {
    // 22 total in current groups (kept from original logic)
    return Object.values(localPermissions).reduce((acc, arr) => acc, 22);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-600"></div>
        <span className="ml-3 text-gray-600 dark:text-gray-400">Chargement des permissions...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* ... header & role cards unchanged ... */}

      {/* Permissions Table */}
      <div ref={tableRef} className="bg-white dark:bg-gray-800 rounded-lg shadow">
        {/* existing header + button Modèles */}
        {/* existing table rendering */}

        {!localPermissions[selectedRole]?.length && (
          <div className="p-4 text-sm text-amber-700 bg-amber-50 dark:bg-amber-900/30">
            Aucune permission chargée pour {selectedRole}. Vérifiez la table role_permissions et rechargez la page.
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionsPage;