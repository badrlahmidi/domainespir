import { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface TableContainerProps {
  children: ReactNode;
  className?: string;
  /** Pour overflow-x-auto autour du tableau */
  scrollable?: boolean;
}

/**
 * Conteneur standard pour tableaux : fond, bordure, ombre, overflow optionnel.
 */
export function TableContainer({
  children,
  className,
  scrollable = true,
}: TableContainerProps) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden',
        scrollable && 'overflow-x-auto',
        className
      )}
    >
      {children}
    </div>
  );
}
