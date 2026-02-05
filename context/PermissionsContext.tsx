import React, {
  createContext,
  useContext,
  ReactNode,
  useCallback,
  useState,
  useEffect,
} from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import type { UserRole, Permission } from '@/types';

// Ré-exporter pour la compatibilité avec les imports existants
export type { UserRole, Permission } from '@/types';

interface UpdateOptions {
  silent?: boolean;
}

interface PermissionsContextType {
  permissionsMap: Record<UserRole, Permission[]>;
  loading: boolean;
  hasPermission: (
    role: UserRole,
    permission: Permission | Permission[]
  ) => boolean;
  updateRolePermissions: (
    role: UserRole,
    permissions: Permission[],
    options?: UpdateOptions
  ) => Promise<void>;
}

const PermissionsContext = createContext<PermissionsContextType | undefined>(
  undefined
);

export const PermissionsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [permissionsMap, setPermissionsMap] = useState<
    Record<UserRole, Permission[]>
  >({} as Record<UserRole, Permission[]>);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  // Fonction pour charger les permissions
  const fetchPermissions = useCallback(async () => {
    const { data, error } = await supabase.from('role_permissions').select('*');
    if (error) {
      console.error('Error fetching permissions:', error);
    } else if (data) {
      const map = data.reduce(
        (acc, record) => {
          acc[record.role] = record.permissions;
          return acc;
        },
        {} as Record<UserRole, Permission[]>
      );

      setPermissionsMap(map);
    }
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    // Charger les permissions initiales
    const loadInitialPermissions = async () => {
      setLoading(true);
      await fetchPermissions();
      setLoading(false);
    };

    loadInitialPermissions();

    // Écouter les changements en temps réel
    const channel = supabase
      .channel('role_permissions_changes')
      .on(
        'postgres_changes',
        {
          event: '*', // Écouter tous les événements (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'role_permissions',
        },
        payload => {
          // Recharger les permissions automatiquement
          fetchPermissions();

          // Notifier l'utilisateur si ce n'est pas lui qui a fait le changement
          if (payload.eventType === 'UPDATE') {
            showNotification('Les permissions ont été mises à jour', 'info');
          }
        }
      )
      .subscribe();

    // Cleanup : Se désabonner quand le composant est démonté
    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, fetchPermissions, showNotification]);

  const hasPermission = useCallback(
    (role: UserRole, permission: Permission | Permission[]): boolean => {
      if (!permissionsMap[role]) return false;

      // SÉCURITÉ CRITIQUE: Bloquer toute permission settings.* pour les non-Admins
      const permissions = Array.isArray(permission) ? permission : [permission];
      const hasSettingsPermission = permissions.some(p =>
        p.startsWith('settings.')
      );

      if (hasSettingsPermission && role !== 'Admin') {
        console.warn(
          `[SECURITY] Tentative d'accès aux paramètres refusée pour le rôle: ${role}`
        );
        return false;
      }

      return permissions.some(p => permissionsMap[role].includes(p));
    },
    [permissionsMap]
  );

  const updateRolePermissions = useCallback(
    async (
      role: UserRole,
      permissions: Permission[],
      options?: UpdateOptions
    ) => {
      const { error } = await supabase
        .from('role_permissions')
        .upsert(
          { role, permissions, updated_at: new Date().toISOString() },
          { onConflict: 'role' }
        );

      if (error) {
        throw error;
      }

      setPermissionsMap(prev => ({
        ...prev,
        [role]: permissions,
      }));

      if (!options?.silent) {
        showNotification(
          `Permissions mises à jour pour le rôle ${role}`,
          'success'
        );
      }
    },
    [showNotification]
  );

  return (
    <PermissionsContext.Provider
      value={{ permissionsMap, loading, hasPermission, updateRolePermissions }}
    >
      {children}
    </PermissionsContext.Provider>
  );
};

export const usePermissionsContext = () => {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error(
      'usePermissionsContext must be used within PermissionsProvider'
    );
  }
  return context;
};

// Export alias pour compatibilité avec les anciens imports
export const usePermissions = usePermissionsContext;
