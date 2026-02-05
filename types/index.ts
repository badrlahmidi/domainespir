/**
 * Types Index - Point d'entrée unique pour tous les types
 *
 * IMPORTANT: Importer depuis '@/types' ou './types' au lieu de fichiers individuels
 *
 * Exemple:
 *   import { User, UserRole, Client, Product } from '@/types';
 *   // ou
 *   import type { User, UserRole } from '../types';
 */

// Auth & User types
export * from './auth.types';

// Client types
export * from './client.types';

// Product types
export * from './product.types';

// Order types
export * from './order.types';

// Invoice & Payment types
export * from './invoice.types';

// Delivery types
export * from './delivery.types';

// Stock types
export * from './stock.types';

// Visit types (Medical Visits / Visites médicales)
export * from './visit.types';

// Common/Shared types
export * from './common.types';
