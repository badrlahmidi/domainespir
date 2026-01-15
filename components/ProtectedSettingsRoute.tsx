import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePermissions as usePermissionsContext } from '../context/PermissionsContext';

interface ProtectedSettingsRouteProps {
  children: JSX.Element;
}

const ProtectedSettingsRoute: React.FC<ProtectedSettingsRouteProps> = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const { hasPermission } = usePermissionsContext();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-gray-900">
        <div className="text-gray-800 dark:text-white">Chargement...</div>
      </div>
    );
  }

  // Vérifier si l'utilisateur a AU MOINS UNE permission settings.*
  const settingsPermissions = [
    'settings.view.company',
    'settings.view.users', 
    'settings.view.documents',
    'settings.view.permissions'
  ] as any;

  const hasAccess = currentUser && hasPermission(currentUser.role, settingsPermissions);

  return hasAccess ? children : <Navigate to="/" replace />;
};

export default ProtectedSettingsRoute;
