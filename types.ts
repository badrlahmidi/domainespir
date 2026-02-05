/**
 * Types Root - Backward Compatibility Layer
 *
 * DEPRECATED: Préférez importer depuis './types' au lieu de ce fichier
 *
 * Ce fichier existe uniquement pour la compatibilité avec les imports existants.
 * Tous les types sont maintenant dans le dossier ./types/
 *
 * Exemple d'import recommandé:
 *   import { User, UserRole, Client, Product } from './types';
 */

// Ré-exporter tous les types du nouveau dossier
export * from './types/index';

// Types legacy pour compatibilité (à supprimer progressivement)
// Ces alias permettent aux anciens imports de continuer à fonctionner

/**
 * @deprecated Utilisez ClientType depuis './types'
 */
export type { ClientType } from './types/client.types';

/**
 * @deprecated Utilisez PVType depuis './types'
 */
export type { PVType } from './types/client.types';
