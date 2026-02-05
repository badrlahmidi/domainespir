import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';
import { cn } from '@/utils/cn';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backTo?: { label: string; path: string };
  actions?: ReactNode;
  className?: string;
}

/**
 * En-tête de page standard : titre, sous-titre, lien retour optionnel, actions.
 */
export function PageHeader({
  title,
  subtitle,
  backTo,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6',
        className
      )}
      aria-label="En-tête de page"
    >
      <div className="min-w-0">
        {backTo && (
          <Link
            to={backTo.path}
            className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-lime-600 dark:hover:text-lime-400 mb-2 transition"
          >
            <ChevronLeftIcon className="h-4 w-4" aria-hidden />
            {backTo.label}
          </Link>
        )}
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 truncate">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </header>
  );
}
