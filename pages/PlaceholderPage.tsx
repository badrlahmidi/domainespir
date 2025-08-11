import React from 'react';
import { ChartPieIcon, Cog6ToothIcon } from '../../components/icons/Icons';

interface PlaceholderPageProps {
  title: string;
}

const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ title }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
        <div className="p-6 bg-lime-100 dark:bg-lime-900 rounded-full mb-6">
            {title.includes("Rapport") && <ChartPieIcon className="h-16 w-16 text-lime-600 dark:text-lime-400" />}
            {title.includes("Paramètre") && <Cog6ToothIcon className="h-16 w-16 text-lime-600 dark:text-lime-400" />}
            {!title.includes("Rapport") && !title.includes("Paramètre") && <Cog6ToothIcon className="h-16 w-16 text-lime-600 dark:text-lime-400" />}
        </div>
      <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">{title}</h1>
      <p className="text-lg text-gray-500 dark:text-gray-400">
        Cette fonctionnalité est en cours de développement.
      </p>
    </div>
  );
};

export default PlaceholderPage;