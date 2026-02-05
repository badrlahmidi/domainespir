import React from 'react';
import { Link } from 'react-router-dom';
import {
  ChartPieIcon,
  BanknotesIcon,
  ArchiveBoxIcon,
} from '../../components/icons/Icons';

const ReportCard: React.FC<{
  title: string;
  description: string;
  link: string;
  icon: React.ElementType;
}> = ({ title, description, link, icon: Icon }) => (
  <Link
    to={link}
    className="block p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300"
  >
    <div className="flex items-center mb-4">
      <div className="p-3 bg-lime-100 dark:bg-lime-900 rounded-full mr-4">
        <Icon className="h-8 w-8 text-lime-600 dark:text-lime-400" />
      </div>
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
        {title}
      </h2>
    </div>
    <p className="text-gray-600 dark:text-gray-300">{description}</p>
  </Link>
);

const ReportsDashboard: React.FC = () => {
  return (
    <div className="container mx-auto">
      <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-8">
        Centre de Rapports
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <ReportCard
          title="Rapport des Ventes"
          description="Analysez vos revenus, ventes par commercial, par client et par produit sur des périodes spécifiques."
          link="/rapports/ventes"
          icon={ChartPieIcon}
        />
        <ReportCard
          title="Rapport des Paiements"
          description="Suivez le statut de vos factures, visualisez les paiements en retard et gérez les soldes dus."
          link="/rapports/paiements"
          icon={BanknotesIcon}
        />
        <ReportCard
          title="Rapport de Stock"
          description="Consultez la valeur de votre stock, identifiez les articles en rupture ou à faible niveau, et suivez les mouvements."
          link="/rapports/stock"
          icon={ArchiveBoxIcon}
        />
      </div>
    </div>
  );
};

export default ReportsDashboard;
