import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRightIcon } from '@heroicons/react/24/outline';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

/**
 * Fil d'Ariane pour la navigation. Dernier élément sans path = page courante.
 */
const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  const location = useLocation();

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Fil d'Ariane"
      className={`flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 ${className}`}
    >
      <Link
        to="/"
        className="hover:text-lime-600 dark:hover:text-lime-400 transition"
      >
        Accueil
      </Link>
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        const isCurrent = isLast && !item.path;
        return (
          <React.Fragment key={i}>
            <ChevronRightIcon
              className="h-4 w-4 flex-shrink-0 text-gray-400"
              aria-hidden
            />
            {item.path && !isCurrent ? (
              <Link
                to={item.path}
                className="hover:text-lime-600 dark:hover:text-lime-400 transition truncate max-w-[12rem] sm:max-w-none"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className="font-medium text-gray-900 dark:text-white truncate max-w-[12rem] sm:max-w-none"
                aria-current="page"
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
