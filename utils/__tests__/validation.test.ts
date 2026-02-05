/**
 * Validation Utilities Tests
 */
import { describe, it, expect } from 'vitest';
import {
  validate,
  validateField,
  isValidEmail,
  isValidPhone,
  isValidUrl,
  hasErrors,
  passwordRules,
  type ValidationSchema,
} from '../validation';

describe('isValidEmail', () => {
  it('returns true for valid emails', () => {
    expect(isValidEmail('test@example.com')).toBe(true);
    expect(isValidEmail('user.name@domain.org')).toBe(true);
    expect(isValidEmail('user+tag@example.co.uk')).toBe(true);
  });

  it('returns false for invalid emails', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('invalid')).toBe(false);
    expect(isValidEmail('missing@domain')).toBe(false);
    expect(isValidEmail('@nodomain.com')).toBe(false);
    expect(isValidEmail('spaces in@email.com')).toBe(false);
  });
});

describe('isValidPhone', () => {
  it('returns true for valid French phone numbers', () => {
    expect(isValidPhone('0612345678')).toBe(true);
    expect(isValidPhone('06 12 34 56 78')).toBe(true);
    expect(isValidPhone('+33612345678')).toBe(true);
    expect(isValidPhone('+33 6 12 34 56 78')).toBe(true);
  });

  it('returns false for invalid phone numbers', () => {
    expect(isValidPhone('')).toBe(false);
    expect(isValidPhone('123')).toBe(false);
    expect(isValidPhone('abcdefghij')).toBe(false);
  });
});

describe('isValidUrl', () => {
  it('returns true for valid URLs', () => {
    expect(isValidUrl('https://example.com')).toBe(true);
    expect(isValidUrl('http://localhost:3000')).toBe(true);
    expect(isValidUrl('https://sub.domain.org/path?query=value')).toBe(true);
  });

  it('returns false for invalid URLs', () => {
    expect(isValidUrl('')).toBe(false);
    expect(isValidUrl('not-a-url')).toBe(false);
    expect(isValidUrl('example.com')).toBe(false);
  });
});

describe('validateField', () => {
  it('validates required fields', () => {
    const rules = { required: true };

    expect(validateField('', rules)).toBe('Ce champ est requis');
    expect(validateField(null, rules)).toBe('Ce champ est requis');
    expect(validateField(undefined, rules)).toBe('Ce champ est requis');
    expect(validateField('   ', rules)).toBe('Ce champ est requis');
    expect(validateField('value', rules)).toBeUndefined();
  });

  it('uses custom required message', () => {
    const rules = { required: true, requiredMessage: 'Email obligatoire' };

    expect(validateField('', rules)).toBe('Email obligatoire');
  });

  it('validates minLength', () => {
    const rules = { minLength: 5 };

    expect(validateField('abc', rules)).toBe('Minimum 5 caractères requis');
    expect(validateField('abcde', rules)).toBeUndefined();
    expect(validateField('abcdef', rules)).toBeUndefined();
  });

  it('validates maxLength', () => {
    const rules = { maxLength: 5 };

    expect(validateField('abcdef', rules)).toBe(
      'Maximum 5 caractères autorisés'
    );
    expect(validateField('abcde', rules)).toBeUndefined();
    expect(validateField('abc', rules)).toBeUndefined();
  });

  it('validates email format', () => {
    const rules = { email: true };

    expect(validateField('invalid', rules)).toBe('Adresse email invalide');
    expect(validateField('test@example.com', rules)).toBeUndefined();
  });

  it('validates phone format', () => {
    const rules = { phone: true };

    expect(validateField('abc', rules)).toBe('Numéro de téléphone invalide');
    expect(validateField('0612345678', rules)).toBeUndefined();
  });

  it('validates URL format', () => {
    const rules = { url: true };

    expect(validateField('not-url', rules)).toBe('URL invalide');
    expect(validateField('https://example.com', rules)).toBeUndefined();
  });

  it('validates regex pattern', () => {
    const rules = { pattern: /^[A-Z]+$/ };

    expect(validateField('abc', rules)).toBe('Format invalide');
    expect(validateField('ABC', rules)).toBeUndefined();
  });

  it('validates min/max for numbers', () => {
    expect(validateField(5, { min: 10 })).toBe('La valeur minimale est 10');
    expect(validateField(15, { min: 10 })).toBeUndefined();

    expect(validateField(15, { max: 10 })).toBe('La valeur maximale est 10');
    expect(validateField(5, { max: 10 })).toBeUndefined();
  });

  it('runs custom validation', () => {
    const rules = {
      custom: (value: string) => {
        if (value === 'forbidden') return 'Valeur interdite';
        return undefined;
      },
    };

    expect(validateField('forbidden', rules)).toBe('Valeur interdite');
    expect(validateField('allowed', rules)).toBeUndefined();
  });

  it('skips validation for empty non-required fields', () => {
    const rules = { minLength: 5 };

    expect(validateField('', rules)).toBeUndefined();
    expect(validateField(null, rules)).toBeUndefined();
  });
});

describe('validate', () => {
  it('validates all fields in schema', () => {
    const schema: ValidationSchema = {
      email: { required: true, email: true },
      name: { required: true, minLength: 2 },
    };

    const errors = validate({ email: '', name: 'A' }, schema);

    expect(errors.email).toBe('Ce champ est requis');
    expect(errors.name).toBe('Minimum 2 caractères requis');
  });

  it('returns empty object when all valid', () => {
    const schema: ValidationSchema = {
      email: { required: true, email: true },
      name: { required: true },
    };

    const errors = validate(
      { email: 'test@example.com', name: 'John' },
      schema
    );

    expect(Object.keys(errors)).toHaveLength(0);
  });

  it('only includes fields with errors', () => {
    const schema: ValidationSchema = {
      email: { required: true },
      name: { required: true },
      optional: { minLength: 5 },
    };

    const errors = validate(
      { email: 'test@example.com', name: '', optional: '' },
      schema
    );

    expect(errors.email).toBeUndefined();
    expect(errors.name).toBe('Ce champ est requis');
    expect(errors.optional).toBeUndefined();
  });
});

describe('hasErrors', () => {
  it('returns true when there are errors', () => {
    expect(hasErrors({ email: 'Invalid' })).toBe(true);
  });

  it('returns false when no errors', () => {
    expect(hasErrors({})).toBe(false);
  });
});

describe('passwordRules', () => {
  it('requires password to be non-empty', () => {
    expect(validateField('', passwordRules)).toBe('Ce champ est requis');
  });

  it('requires minimum 12 characters', () => {
    expect(validateField('Short1!Aa', passwordRules)).toBe(
      'Minimum 12 caractères requis'
    );
  });

  it('requires uppercase letter', () => {
    expect(validateField('lowercaseonly12!', passwordRules)).toContain(
      'majuscule'
    );
  });

  it('requires lowercase letter', () => {
    expect(validateField('UPPERCASEONLY12!', passwordRules)).toContain(
      'minuscule'
    );
  });

  it('requires digit', () => {
    expect(validateField('NoDigitsHere!!Aa', passwordRules)).toContain(
      'chiffre'
    );
  });

  it('requires special character', () => {
    expect(validateField('NoSpecial1234Aa', passwordRules)).toContain(
      'caractère spécial'
    );
  });

  it('accepts valid password', () => {
    expect(validateField('MySecure123!Pass', passwordRules)).toBeUndefined();
  });
});
