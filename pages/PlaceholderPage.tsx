import React from 'react';
import { Link } from 'react-router-dom';
import { ChartPieIcon, Cog6ToothIcon } from '../components/icons/Icons';

interface PlaceholderPageProps {
  title: string;
}

const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ title }) => {
  const is404 = title.includes('404');
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="p-6 bg-lime-100 dark:bg-lime-900 rounded-full mb-6">
        {title.includes('Rapport') && (
          <ChartPieIcon className="h-16 w-16 text-lime-600 dark:text-lime-400" />
        )}
        {title.includes('Paramètre') && (
          <Cog6ToothIcon className="h-16 w-16 text-lime-600 dark:text-lime-400" />
        )}
        {!title.includes('Rapport') && !title.includes('Paramètre') && (
          <Cog6ToothIcon className="h-16 w-16 text-lime-600 dark:text-lime-400" />
        )}
      </div>
      <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
        {is404 ? 'Page introuvable' : title}
      </h1>
      <p className="text-lg text-gray-500 dark:text-gray-400 mb-6">
        {is404
          ? 'L’adresse demandée n’existe pas ou a été déplacée.'
          : 'Cette fonctionnalité est en cours de développement.'}
      </p>
      {is404 && (
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-lime-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-lime-700 transition"
        >
          Retour à l’accueil
        </Link>
      )}
    </div>
  );
};

export default PlaceholderPage;
