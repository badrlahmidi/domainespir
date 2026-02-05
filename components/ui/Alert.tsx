/**
 * Alert Component
 *
 * Accessible alert/notification component for displaying messages.
 * Supports different severity levels and optional dismiss functionality.
 */
import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils/cn';
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  /** Alert severity */
  variant?: 'info' | 'success' | 'warning' | 'error';
  /** Alert title */
  title?: string;
  /** Allow dismissing the alert */
  dismissible?: boolean;
  /** Callback when dismissed */
  onDismiss?: () => void;
  /** Icon to display (or false to hide icon) */
  icon?: React.ReactNode | false;
}

const variants = {
  info: {
    container:
      'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
    icon: 'text-blue-500',
    title: 'text-blue-800 dark:text-blue-300',
    text: 'text-blue-700 dark:text-blue-400',
  },
  success: {
    container:
      'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
    icon: 'text-green-500',
    title: 'text-green-800 dark:text-green-300',
    text: 'text-green-700 dark:text-green-400',
  },
  warning: {
    container:
      'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
    icon: 'text-yellow-500',
    title: 'text-yellow-800 dark:text-yellow-300',
    text: 'text-yellow-700 dark:text-yellow-400',
  },
  error: {
    container:
      'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
    icon: 'text-red-500',
    title: 'text-red-800 dark:text-red-300',
    text: 'text-red-700 dark:text-red-400',
  },
};

const defaultIcons = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle,
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      className,
      variant = 'info',
      title,
      dismissible = false,
      onDismiss,
      icon,
      children,
      ...props
    },
    ref
  ) => {
    const styles = variants[variant];
    const DefaultIcon = defaultIcons[variant];
    const showIcon = icon !== false;
    const IconComponent = icon || (
      <DefaultIcon className={cn('w-5 h-5', styles.icon)} />
    );

    return (
      <div
        ref={ref}
        role="alert"
        className={cn('p-4 rounded-lg border', styles.container, className)}
        {...props}
      >
        <div className="flex gap-3">
          {showIcon && (
            <div className="flex-shrink-0" aria-hidden="true">
              {IconComponent}
            </div>
          )}

          <div className="flex-1 min-w-0">
            {title && (
              <h3 className={cn('text-sm font-medium mb-1', styles.title)}>
                {title}
              </h3>
            )}
            <div className={cn('text-sm', styles.text)}>{children}</div>
          </div>

          {dismissible && onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className={cn(
                'flex-shrink-0 p-1 rounded-lg transition-colors',
                'hover:bg-black/5 dark:hover:bg-white/5',
                styles.icon
              )}
              aria-label="Fermer l'alerte"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }
);

Alert.displayName = 'Alert';

/**
 * AlertTitle Component
 *
 * For more complex alert structures.
 */
export function AlertTitle({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('text-sm font-medium', className)} {...props}>
      {children}
    </h3>
  );
}

AlertTitle.displayName = 'AlertTitle';

/**
 * AlertDescription Component
 *
 * For more complex alert structures.
 */
export function AlertDescription({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-sm', className)} {...props}>
      {children}
    </p>
  );
}

AlertDescription.displayName = 'AlertDescription';

export default Alert;
