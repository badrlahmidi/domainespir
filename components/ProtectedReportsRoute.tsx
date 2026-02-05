import React, { ReactElement } from 'react';
import { Navigate } from 'react-router-dom';
import { usePermissions } from '../hooks/usePermissions';

interface ProtectedReportsRouteProps {
  children: ReactElement;
}

/**
 * Composant de protection pour les routes de rapports.
 * Redirige vers /dashboard si l'utilisateur n'a pas l'accès aux rapports.
 *
 * IMPORTANT: Ce composant doit être au niveau du Router pour empêcher
 * complètement le rendu des composants enfants si pas d'accès.
 */
const ProtectedReportsRoute: React.FC<ProtectedReportsRouteProps> = ({
  children,
}) => {
  const { canAccess } = usePermissions();

  // Vérification synchrone - empêche complètement le rendu des enfants
  if (!canAccess('reports')) {
    return <Navigate to="/dashboard" replace />;
  }

  // Si permissions OK, rendre les composants enfants normalement
  return children;
};

export default ProtectedReportsRoute;
