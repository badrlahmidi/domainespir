import React from 'react';
import { useAuth } from '../context/AuthContext';
import GerrantDashboard from './dashboard/GerrantDashboard';
import CommercialDashboard from './dashboard/CommercialDashboard';
import ReceptionDashboard from './dashboard/ReceptionDashboard';
import DelegateDashboard from './dashboard/DelegateDashboard';

const Dashboard: React.FC = () => {
  try {
    const { currentUser } = useAuth();

    if (!currentUser) {
      return null; // Or a loading spinner
    }

    const userRole = currentUser?.role || 'Commercial';

    switch (userRole) {
      case 'Gérant':
      case 'Admin':
        return <GerrantDashboard />;
      case 'Commercial':
        return <CommercialDashboard />;
      case 'Reception':
        return <ReceptionDashboard />;
      case 'Délégué':
        return <DelegateDashboard />;
      default:
        return <CommercialDashboard />;
    }
  } catch (error) {
    console.error('Dashboard routing error:', error);
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
            Erreur
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Une erreur s'est produite lors du chargement du tableau de bord.
          </p>
        </div>
      </div>
    );
  }
};

export default Dashboard;
