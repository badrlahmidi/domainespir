/**
 * FormField Component
 *
 * A wrapper component that provides consistent layout for form fields.
 * Handles labels, required indicators, help text, and error states.
 */
import { ReactNode, HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Field label */
  label?: string;
  /** HTML for attribute (links label to input) */
  htmlFor?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Error message */
  error?: string;
  /** Help text displayed below the field */
  helpText?: string;
  /** Field children (input, select, etc.) */
  children: ReactNode;
  /** Inline layout (label and input side by side) */
  inline?: boolean;
  /** Label width for inline layout */
  labelWidth?: string;
}

export function FormField({
  className,
  label,
  htmlFor,
  required = false,
  error,
  helpText,
  children,
  inline = false,
  labelWidth = 'w-1/3',
  ...props
}: FormFieldProps) {
  const errorId = error ? `${htmlFor}-error` : undefined;
  const helpId = helpText && !error ? `${htmlFor}-help` : undefined;

  if (inline) {
    return (
      <div className={cn('flex items-start gap-4', className)} {...props}>
        {label && (
          <label
            htmlFor={htmlFor}
            className={cn(
              'text-sm font-medium text-gray-700 dark:text-gray-300 pt-2',
              labelWidth
            )}
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="flex-1">
          {children}
          {error && (
            <p id={errorId} className="mt-1 text-sm text-red-500" role="alert">
              {error}
            </p>
          )}
          {helpText && !error && (
            <p
              id={helpId}
              className="mt-1 text-sm text-gray-500 dark:text-gray-400"
            >
              {helpText}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-1', className)} {...props}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p id={errorId} className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
      {helpText && !error && (
        <p id={helpId} className="text-sm text-gray-500 dark:text-gray-400">
          {helpText}
        </p>
      )}
    </div>
  );
}

FormField.displayName = 'FormField';

export default FormField;
