import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedSettingsRouteProps {
  children: JSX.Element;
}

const ProtectedSettingsRoute: React.FC<ProtectedSettingsRouteProps> = ({
  children,
}) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-gray-900">
        <div className="text-gray-800 dark:text-white">Chargement...</div>
      </div>
    );
  }

  // SÉCURITÉ CRITIQUE: Seuls les Admins peuvent accéder aux paramètres
  // Les paramètres contiennent des sections sensibles (Rôles, Permissions, Accès complet)
  // AUCUN autre rôle ne doit avoir accès à cette zone
  const hasAccess = currentUser && currentUser.role === 'Admin';
  return hasAccess ? children : <Navigate to="/" replace />;
};

export default ProtectedSettingsRoute;
