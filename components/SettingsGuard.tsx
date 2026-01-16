import React, { ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

interface SettingsGuardProps {
  children: ReactNode;
}

const SettingsGuard: React.FC<SettingsGuardProps> = ({ children }) => {
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    // SÉCURITÉ: Vérification en temps réel du rôle
    if (!currentUser || currentUser.role !== 'Admin') {
      console.error(`[SECURITY ALERT] Accès non autorisé aux paramètres détecté! Rôle: ${currentUser?.role}`);
      showNotification({
        type: 'error',
        message: 'Accès refusé. Cette section est réservée aux administrateurs.'
      });
      navigate('/', { replace: true });
    }
  }, [currentUser, navigate, showNotification]);

  // Ne render que si c'est un Admin
  if (!currentUser || currentUser.role !== 'Admin') {
    return null;
  }

  return <>{children}</>;
};

export default SettingsGuard;
