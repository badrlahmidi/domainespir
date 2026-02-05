/**
 * Badge Component
 *
 * A small status indicator component for labels, tags, and statuses.
 */
import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils/cn';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Badge color variant */
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  /** Badge size */
  size?: 'sm' | 'md' | 'lg';
  /** Show as pill (more rounded) */
  pill?: boolean;
  /** Show dot indicator */
  dot?: boolean;
}

const variants = {
  default: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  primary: 'bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-400',
  success:
    'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  warning:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  danger: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
};

const dotColors = {
  default: 'bg-gray-500',
  primary: 'bg-lime-500',
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
};

const sizes = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-0.5',
  lg: 'text-base px-3 py-1',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      pill = false,
      dot = false,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center font-medium',
          pill ? 'rounded-full' : 'rounded',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full mr-1.5',
              dotColors[variant]
            )}
            aria-hidden="true"
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

/**
 * Status Badge - Preset for common status values
 */
export interface StatusBadgeProps extends Omit<BadgeProps, 'variant'> {
  status: 'active' | 'inactive' | 'pending' | 'approved' | 'rejected' | 'draft';
}

const statusVariants: Record<
  StatusBadgeProps['status'],
  BadgeProps['variant']
> = {
  active: 'success',
  inactive: 'default',
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
  draft: 'info',
};

const statusLabels: Record<StatusBadgeProps['status'], string> = {
  active: 'Actif',
  inactive: 'Inactif',
  pending: 'En attente',
  approved: 'Approuvé',
  rejected: 'Rejeté',
  draft: 'Brouillon',
};

export function StatusBadge({ status, children, ...props }: StatusBadgeProps) {
  return (
    <Badge variant={statusVariants[status]} dot {...props}>
      {children || statusLabels[status]}
    </Badge>
  );
}

StatusBadge.displayName = 'StatusBadge';

export default Badge;
