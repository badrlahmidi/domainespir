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
  | 'visits.create'
  | 'visits.edit'
  | 'visits.delete'
  | 'visits.manage'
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

  // Fonction pour charger les permissions
  const fetchPermissions = useCallback(async () => {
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

    // 🔥 NOUVEAU : Écouter les changements en temps réel
    console.log('[PERMISSIONS] Abonnement aux changements en temps réel...');
    
    const channel = supabase
      .channel('role_permissions_changes')
      .on(
        'postgres_changes',
        {
          event: '*', // Écouter tous les événements (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'role_permissions'
        },
        (payload) => {
          console.log('[PERMISSIONS] Changement détecté:', payload);
          
          // Recharger les permissions automatiquement
          fetchPermissions();
          
          // Notifier l'utilisateur si ce n'est pas lui qui a fait le changement
          if (payload.eventType === 'UPDATE') {
            showNotification({
              type: 'info',
              message: 'Les permissions ont été mises à jour'
            });
          }
        }
      )
      .subscribe();

    // Cleanup : Se désabonner quand le composant est démonté
    return () => {
      console.log('[PERMISSIONS] Désabonnement des changements en temps réel');
      supabase.removeChannel(channel);
    };
  }, [currentUser, fetchPermissions, showNotification]);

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
      .upsert({ role, permissions, updated_at: new Date().toISOString() }, { onConflict: 'role' });

    if (error) {
      throw error;
    }

    // La mise à jour locale sera faite automatiquement par le listener Realtime
    // Mais on le fait quand même pour une réactivité immédiate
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