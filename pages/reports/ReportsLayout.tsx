import React from 'react';
import { Outlet } from 'react-router-dom';

const ReportsLayout: React.FC = () => {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* 
         L'en-tête global "Rapports & Analyses" a été supprimé 
         pour laisser chaque page gérer son propre titre.
         Le système d'onglets (Tabs) est également retiré 
         au profit de la navigation Sidebar.
      */}
      <Outlet />
    </div>
  );
};

export default ReportsLayout;