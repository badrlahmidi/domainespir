/**
 * Spinner Component
 *
 * Loading indicator with multiple sizes and variants.
 */
import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils/cn';
import { Loader2 } from 'lucide-react';

export interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  /** Spinner size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Spinner color variant */
  variant?: 'default' | 'primary' | 'white';
  /** Loading text (visually hidden by default) */
  label?: string;
  /** Show label visually */
  showLabel?: boolean;
}

const sizes = {
  xs: 'w-3 h-3',
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12',
};

const variants = {
  default: 'text-gray-400 dark:text-gray-500',
  primary: 'text-lime-600 dark:text-lime-500',
  white: 'text-white',
};

export const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(
  (
    {
      className,
      size = 'md',
      variant = 'default',
      label = 'Chargement...',
      showLabel = false,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        role="status"
        className={cn('inline-flex items-center gap-2', className)}
        {...props}
      >
        <Loader2
          className={cn('animate-spin', sizes[size], variants[variant])}
          aria-hidden="true"
        />
        <span
          className={
            showLabel ? 'text-sm text-gray-500 dark:text-gray-400' : 'sr-only'
          }
        >
          {label}
        </span>
      </div>
    );
  }
);

Spinner.displayName = 'Spinner';

/**
 * Full Page Spinner
 *
 * Centers a spinner in the middle of its container.
 */
export interface PageSpinnerProps extends SpinnerProps {
  /** Whether to use full screen height */
  fullScreen?: boolean;
}

export function PageSpinner({
  fullScreen = false,
  size = 'lg',
  showLabel = true,
  ...props
}: PageSpinnerProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-center',
        fullScreen
          ? 'fixed inset-0 bg-white/80 dark:bg-gray-900/80 z-50'
          : 'w-full py-12'
      )}
    >
      <Spinner size={size} showLabel={showLabel} {...props} />
    </div>
  );
}

PageSpinner.displayName = 'PageSpinner';

/**
 * Inline Spinner
 *
 * Small spinner for use inline with text.
 */
export function InlineSpinner({ size = 'xs', ...props }: SpinnerProps) {
  return <Spinner size={size} {...props} />;
}

InlineSpinner.displayName = 'InlineSpinner';

export default Spinner;
