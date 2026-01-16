import React, { createContext, useContext, ReactNode, useCallback, useState, useEffect } from 'react';
import type { UserRole as AuthUserRole } from './AuthContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';

export type UserRole = AuthUserRole;

export type Permission =
  | 'dashboard.view'
  | 'clients.view'
  | 'clients.manage'
  | 'products.view'
  | 'products.manage'
  | 'stock.view'
  | 'stock.manage'
  | 'pos.access'
  | 'orders.view.own'
  | 'orders.view.all'
  | 'orders.manage'
  | 'deliverynotes.view'
  | 'deliverynotes.manage'
  | 'invoices.view'
  | 'invoices.manage'
  | 'creditnotes.view'
  | 'creditnotes.manage'
  | 'visits.view'
  | 'reports.view'
  | 'settings.view.company'
  | 'settings.view.users'
  | 'settings.view.documents'
  | 'settings.view.permissions';

interface PermissionsContextType {
  permissionsMap: Record<UserRole, Permission[]>;
  loading: boolean;
  hasPermission: (role: UserRole, permission: Permission | Permission[]) => boolean;
  updateRolePermissions: (role: UserRole, permissions: Permission[]) => Promise<void>;
}

const PermissionsContext = createContext<PermissionsContextType | undefined>(undefined);

export const PermissionsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [permissionsMap, setPermissionsMap] = useState<Record<UserRole, Permission[]>>({} as any);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  useEffect(() => {
    const fetchPermissions = async () => {
      setLoading(true);
          console.log('[PERMISSIONS] Chargement des permissions...');
      const { data, error } = await supabase.from('role_permissions').select('*');
      if (error) {
        console.error("Error fetching permissions:", error);
      } else if (data) {
        const map = data.reduce((acc, record) => {
          acc[record.role] = record.permissions;
          return acc;
        }, {} as Record<UserRole, Permission[]>);
        
        setPermissionsMap(map);
              console.log('[PERMISSIONS] Permissions chargées pour les rôles:', Object.keys(map));
      }
      setLoading(false);
    };

    if (currentUser) {
      fetchPermissions();
    }
  }, [currentUser]);

  const hasPermission = useCallback((role: UserRole, permission: Permission | Permission[]): boolean => {
    if (!permissionsMap[role]) return false;
        // SÉCURITÉ CRITIQUE: Bloquer toute permission settings.* pour les non-Admins
    const permissions = Array.isArray(permission) ? permission : [permission];
    const hasSettingsPermission = permissions.some(p => p.startsWith('settings.'));
    
    if (hasSettingsPermission && role !== 'Admin') {
      console.warn(`[SECURITY] Tentative d'accès aux paramètres refusée pour le rôle: ${role}`);
      return false;
    }

    

    return permissions.some(p => permissionsMap[role].includes(p));
  }, [permissionsMap]);

  const updateRolePermissions = useCallback(async (role: UserRole, permissions: Permission[]) => {
    const { error } = await supabase
      .from('role_permissions')
      .upsert({ role, permissions }, { onConflict: 'role' });

    if (error) {
      throw error;
    }

    setPermissionsMap(prev => ({
      ...prev,
      [role]: permissions
    }));

    showNotification({
      type: 'success',
      message: `Permissions mises à jour pour le rôle ${role}`
    });
  }, [showNotification]);

  return (
    <PermissionsContext.Provider value={{ permissionsMap, loading, hasPermission, updateRolePermissions }}>
      {children}
    </PermissionsContext.Provider>
  );
};

export const usePermissionsContext = () => {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error('usePermissionsContext must be used within PermissionsProvider');
  }
  return context;
};

          // Export alias pour compatibilité avec les anciens imports
export const usePermissions = usePermissionsContext;
