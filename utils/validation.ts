/**
 * Form Validation Utilities
 *
 * Provides a flexible validation system for forms with:
 * - Declarative validation rules
 * - French error messages
 * - Custom validation functions
 * - React hook for form validation
 */

import { useState, useCallback } from 'react';

// ============================================
// Types
// ============================================

export interface ValidationRule {
  /** Field is required */
  required?: boolean;
  /** Minimum string length */
  minLength?: number;
  /** Maximum string length */
  maxLength?: number;
  /** Minimum numeric value */
  min?: number;
  /** Maximum numeric value */
  max?: number;
  /** Regex pattern to match */
  pattern?: RegExp;
  /** Validate as email */
  email?: boolean;
  /** Validate as phone number */
  phone?: boolean;
  /** Validate as URL */
  url?: boolean;
  /** Custom validation function */
  custom?: (value: any, formData?: any) => string | undefined;
  /** Custom error message for required */
  requiredMessage?: string;
}

export interface ValidationSchema {
  [field: string]: ValidationRule;
}

export interface ValidationErrors {
  [field: string]: string;
}

// ============================================
// Validation Functions
// ============================================

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates phone number format (French/international)
 */
export function isValidPhone(phone: string): boolean {
  // Accept various formats: +33, 0033, 06, etc.
  const phoneRegex =
    /^(?:(?:\+|00)(?:33|212|213|216|34|39)[\s.-]?)?(?:\(?\d{1,3}\)?[\s.-]?)?\d{2,3}[\s.-]?\d{2,3}[\s.-]?\d{2,4}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * Validates URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates a single field against its rules
 */
export function validateField(
  value: any,
  rules: ValidationRule,
  formData?: any
): string | undefined {
  // Required check
  if (rules.required) {
    if (value === undefined || value === null || value === '') {
      return rules.requiredMessage || 'Ce champ est requis';
    }
    if (typeof value === 'string' && !value.trim()) {
      return rules.requiredMessage || 'Ce champ est requis';
    }
    if (Array.isArray(value) && value.length === 0) {
      return rules.requiredMessage || 'Ce champ est requis';
    }
  }

  // Skip other validations if value is empty and not required
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  // String validations
  if (typeof value === 'string') {
    if (rules.minLength && value.length < rules.minLength) {
      return `Minimum ${rules.minLength} caractères requis`;
    }
    if (rules.maxLength && value.length > rules.maxLength) {
      return `Maximum ${rules.maxLength} caractères autorisés`;
    }
    if (rules.email && !isValidEmail(value)) {
      return 'Adresse email invalide';
    }
    if (rules.phone && !isValidPhone(value)) {
      return 'Numéro de téléphone invalide';
    }
    if (rules.url && !isValidUrl(value)) {
      return 'URL invalide';
    }
    if (rules.pattern && !rules.pattern.test(value)) {
      return 'Format invalide';
    }
  }

  // Numeric validations
  if (typeof value === 'number') {
    if (rules.min !== undefined && value < rules.min) {
      return `La valeur minimale est ${rules.min}`;
    }
    if (rules.max !== undefined && value > rules.max) {
      return `La valeur maximale est ${rules.max}`;
    }
  }

  // Custom validation
  if (rules.custom) {
    const customError = rules.custom(value, formData);
    if (customError) {
      return customError;
    }
  }

  return undefined;
}

/**
 * Validates all fields in a form
 */
export function validate<T extends Record<string, any>>(
  data: T,
  schema: ValidationSchema
): ValidationErrors {
  const errors: ValidationErrors = {};

  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    const error = validateField(value, rules, data);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
}

/**
 * Checks if form has any errors
 */
export function hasErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

// ============================================
// React Hook
// ============================================

export interface UseValidationOptions {
  /** Validate on blur */
  validateOnBlur?: boolean;
  /** Validate on change */
  validateOnChange?: boolean;
}

export interface UseValidationReturn<T> {
  /** Current validation errors */
  errors: ValidationErrors;
  /** Validate a single field */
  validateField: (field: keyof T, value: any) => boolean;
  /** Validate all fields */
  validateAll: (data: T) => boolean;
  /** Clear all errors */
  clearErrors: () => void;
  /** Clear a specific field error */
  clearFieldError: (field: keyof T) => void;
  /** Set a custom error */
  setError: (field: keyof T, message: string) => void;
  /** Check if form is valid */
  isValid: boolean;
}

/**
 * React hook for form validation
 *
 * @example
 * ```tsx
 * const schema: ValidationSchema = {
 *   email: { required: true, email: true },
 *   password: { required: true, minLength: 8 },
 * };
 *
 * const { errors, validateAll, clearErrors } = useValidation<FormData>(schema);
 *
 * const handleSubmit = (data: FormData) => {
 *   if (validateAll(data)) {
 *     // Form is valid
 *   }
 * };
 * ```
 */
export function useValidation<T extends Record<string, any>>(
  schema: ValidationSchema,
  _options: UseValidationOptions = {}
): UseValidationReturn<T> {
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validateFieldFn = useCallback(
    (field: keyof T, value: any): boolean => {
      const fieldName = field as string;
      const rules = schema[fieldName];

      if (!rules) {
        return true;
      }

      const error = validateField(value, rules);

      setErrors(prev => {
        if (error) {
          return { ...prev, [fieldName]: error };
        }
        const { [fieldName]: _, ...rest } = prev;
        return rest;
      });

      return !error;
    },
    [schema]
  );

  const validateAll = useCallback(
    (data: T): boolean => {
      const allErrors = validate(data, schema);
      setErrors(allErrors);
      return Object.keys(allErrors).length === 0;
    },
    [schema]
  );

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearFieldError = useCallback((field: keyof T) => {
    setErrors(prev => {
      const { [field as string]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  const setError = useCallback((field: keyof T, message: string) => {
    setErrors(prev => ({ ...prev, [field as string]: message }));
  }, []);

  return {
    errors,
    validateField: validateFieldFn,
    validateAll,
    clearErrors,
    clearFieldError,
    setError,
    isValid: Object.keys(errors).length === 0,
  };
}

// ============================================
// Common Validation Schemas
// ============================================

/**
 * Password validation rules
 */
export const passwordRules: ValidationRule = {
  required: true,
  minLength: 12,
  custom: (password: string) => {
    if (!password) return undefined;

    const checks = [
      { test: /[A-Z]/, message: 'une majuscule' },
      { test: /[a-z]/, message: 'une minuscule' },
      { test: /[0-9]/, message: 'un chiffre' },
      {
        test: /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/,
        message: 'un caractère spécial',
      },
    ];

    const missing = checks
      .filter(c => !c.test.test(password))
      .map(c => c.message);

    if (missing.length > 0) {
      return `Le mot de passe doit contenir au moins ${missing.join(', ')}`;
    }

    return undefined;
  },
};

/**
 * Email validation rules
 */
export const emailRules: ValidationRule = {
  required: true,
  email: true,
};

/**
 * Phone validation rules
 */
export const phoneRules: ValidationRule = {
  phone: true,
};

/**
 * Name validation rules
 */
export const nameRules: ValidationRule = {
  required: true,
  minLength: 2,
  maxLength: 100,
};

export default {
  validate,
  validateField,
  hasErrors,
  useValidation,
  isValidEmail,
  isValidPhone,
  isValidUrl,
  passwordRules,
  emailRules,
  phoneRules,
  nameRules,
};
