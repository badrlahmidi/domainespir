
import React, { createContext, useContext, ReactNode, useCallback } from 'react';
import type { UserRole } from './AuthContext';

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
  | 'settings.view.documents';

const rolesPermissions: Record<UserRole, Permission[]> = {
  Commercial: [
    'pos.access',
    'orders.view.own',
  ],
  Reception: [
    'dashboard.view',
    'clients.view',
    'products.view',
    'stock.view',
    'orders.view.all',
    'orders.manage',
    'deliverynotes.view',
    'deliverynotes.manage',
    'invoices.view',
    'invoices.manage',
    'creditnotes.view',
    'creditnotes.manage',
  ],
  Gérant: [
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
  ],
  Admin: [
    'dashboard.view', 'clients.view', 'clients.manage', 'products.view', 'products.manage',
    'stock.view', 'stock.manage', 'pos.access', 'orders.view.own', 'orders.view.all', 'orders.manage',
    'deliverynotes.view', 'deliverynotes.manage', 'invoices.view', 'invoices.manage',
    'creditnotes.view', 'creditnotes.manage', 'reports.view', 'settings.view.company', 'settings.view.users', 'settings.view.documents'
  ],
};

interface PermissionsContextType {
  hasPermission: (role: UserRole, permission: Permission | Permission[]) => boolean;
}

const PermissionsContext = createContext<PermissionsContextType | undefined>(undefined);

export const PermissionsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const hasPermission = useCallback((role: UserRole, requiredPermission: Permission | Permission[]): boolean => {
    const userPermissions = rolesPermissions[role];
    if (!userPermissions) {
      return false;
    }
    if (Array.isArray(requiredPermission)) {
      return requiredPermission.some(p => userPermissions.includes(p));
    }
    return userPermissions.includes(requiredPermission);
  }, []);

  return (
    <PermissionsContext.Provider value={{ hasPermission }}>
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