import React from 'react';
import { Navigate } from 'react-router-dom';
import { usePermissions } from '../hooks/usePermissions';

interface PermissionGuardProps {
  children: JSX.Element;
  requiredModule:
    | 'dashboard'
    | 'clients'
    | 'products'
    | 'stock'
    | 'orders'
    | 'delivery_notes'
    | 'invoices'
    | 'visits'
    | 'settings'
    | 'reports';
}

const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  requiredModule,
}) => {
  const { canAccess } = usePermissions();

  if (!canAccess(requiredModule)) {
    console.warn(`[SECURITY] Accès refusé au module: ${requiredModule}`);
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default PermissionGuard;
