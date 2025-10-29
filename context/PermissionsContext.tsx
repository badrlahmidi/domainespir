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
        const { data, error } = await supabase.from('role_permissions').select('*');
        if (error) {
            console.error("Error fetching permissions:", error);
        } else if (data) {
            const map = data.reduce((acc, record) => {
                acc[record.role] = record.permissions;
                return acc;
            }, {} as Record<UserRole, Permission[]>);

            // Valeurs par défaut pour Logistique
            if (!map['Logistique' as UserRole]) {
              map['Logistique' as UserRole] = [
                'orders.view.all',
                'deliverynotes.manage',
                'deliverynotes.view',
                'stock.view'
              ];
              // Persister immédiatement en base pour que Paramètres reflète le rôle
              await supabase.from('role_permissions').upsert({ role: 'Logistique', permissions: map['Logistique' as UserRole] }, { onConflict: 'role' });
            }

            setPermissionsMap(map);
        }
        setLoading(false);
    };

    if (currentUser) {
        fetchPermissions();
    }
  }, [currentUser]);

  const hasPermission = useCallback((role: UserRole, requiredPermission: Permission | Permission[]): boolean => {
    if (loading || !permissionsMap) return false;
    const userPermissions = permissionsMap[role];
    if (!userPermissions) {
      return false;
    }
    if (Array.isArray(requiredPermission)) {
      return requiredPermission.some(p => userPermissions.includes(p));
    }
    return userPermissions.includes(requiredPermission);
  }, [permissionsMap, loading]);

  const updateRolePermissions = async (role: UserRole, permissions: Permission[]) => {
    const { error } = await supabase
        .from('role_permissions')
        .upsert({ role, permissions }, { onConflict: 'role' });
    
    if (error) {
        showNotification(`Erreur lors de la mise à jour des permissions pour le rôle ${role}.`, "error");
    } else {
        setPermissionsMap(prev => ({ ...prev, [role]: permissions }));
        showNotification(`Permissions mises à jour pour le rôle ${role}.`, 'success');
    }
  };

  return (
    <PermissionsContext.Provider value={{ permissionsMap, loading, hasPermission, updateRolePermissions }}>
      {children}
    </PermissionsContext.Provider>
  );
};

export const usePermissions = (): PermissionsContextType => {
  const context = useContext(PermissionsContext);
  if (context === undefined) {
    throw new Error('usePermissions must be used within a PermissionsProvider');
  }
  return context;
};
