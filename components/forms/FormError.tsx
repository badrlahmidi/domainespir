/**
 * FormError Component
 *
 * Displays form-level or field-level error messages.
 */
import { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';
import { AlertCircle, XCircle } from 'lucide-react';

export interface FormErrorProps extends HTMLAttributes<HTMLDivElement> {
  /** Error message */
  message?: string;
  /** Multiple error messages */
  messages?: string[];
  /** Error variant */
  variant?: 'inline' | 'banner';
  /** Show icon */
  showIcon?: boolean;
  /** Allow dismissing */
  onDismiss?: () => void;
}

export function FormError({
  className,
  message,
  messages = [],
  variant = 'inline',
  showIcon = true,
  onDismiss,
  ...props
}: FormErrorProps) {
  const allMessages = message ? [message, ...messages] : messages;

  if (allMessages.length === 0) {
    return null;
  }

  if (variant === 'banner') {
    return (
      <div
        className={cn(
          'p-4 rounded-lg border',
          'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
          className
        )}
        role="alert"
        {...props}
      >
        <div className="flex items-start gap-3">
          {showIcon && (
            <AlertCircle
              className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5"
              aria-hidden="true"
            />
          )}
          <div className="flex-1">
            {allMessages.length === 1 ? (
              <p className="text-sm text-red-700 dark:text-red-300">
                {allMessages[0]}
              </p>
            ) : (
              <ul className="list-disc list-inside space-y-1">
                {allMessages.map((msg, index) => (
                  <li
                    key={index}
                    className="text-sm text-red-700 dark:text-red-300"
                  >
                    {msg}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="text-red-500 hover:text-red-700 dark:hover:text-red-300"
              aria-label="Fermer"
            >
              <XCircle className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Inline variant
  return (
    <div
      className={cn('flex items-center gap-1.5 text-red-500', className)}
      role="alert"
      {...props}
    >
      {showIcon && (
        <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
      )}
      <span className="text-sm">{allMessages[0]}</span>
    </div>
  );
}

FormError.displayName = 'FormError';

/**
 * FormSuccess Component
 *
 * Displays form success messages.
 */
export interface FormSuccessProps extends HTMLAttributes<HTMLDivElement> {
  message?: string;
  showIcon?: boolean;
  onDismiss?: () => void;
}

export function FormSuccess({
  className,
  message,
  showIcon = true,
  onDismiss,
  ...props
}: FormSuccessProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      className={cn(
        'p-4 rounded-lg border',
        'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
        className
      )}
      role="status"
      {...props}
    >
      <div className="flex items-center gap-3">
        {showIcon && (
          <svg
            className="w-5 h-5 text-green-500 flex-shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        )}
        <p className="text-sm text-green-700 dark:text-green-300 flex-1">
          {message}
        </p>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-green-500 hover:text-green-700 dark:hover:text-green-300"
            aria-label="Fermer"
          >
            <XCircle className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}

FormSuccess.displayName = 'FormSuccess';

export default FormError;
