
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import GerrantDashboard from './dashboard/GerrantDashboard';
import CommercialDashboard from './dashboard/CommercialDashboard';
import ReceptionDashboard from './dashboard/ReceptionDashboard';

const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return null; // Or a loading spinner
  }

  switch (currentUser.role) {
    case 'Gérant':
    case 'Admin':
      return <GerrantDashboard />;
    case 'Commercial':
      return <CommercialDashboard />;
    case 'Reception':
      return <ReceptionDashboard />;
    default:
      return (
        <div className="flex items-center justify-center h-full">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Bienvenue, {currentUser.name}</h1>
                <p className="text-gray-600 dark:text-gray-400">Votre tableau de bord est en cours de préparation.</p>
            </div>
        </div>
      );
  }
};

export default Dashboard;
