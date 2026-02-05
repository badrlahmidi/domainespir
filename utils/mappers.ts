/**
 * Mappers centralisés DB (snake_case) ↔ App (camelCase)
 *
 * Utiliser ce module dans les Contexts pour éviter la duplication
 * et garder une seule source de vérité pour les mappings.
 *
 * @see ROADMAP_10_10.md Phase 2 & 3
 */

import {
  mapDbClientToClient,
  mapClientToDbClient,
  type Client,
  type NewClient,
  type DbClient,
} from '../types/client.types';
import {
  mapDbProductToProduct,
  mapProductToDbProduct,
  type Product,
  type NewProduct,
  type DbProduct,
} from '../types/product.types';

// ============ Client ============

/** DB → App (alias pour cohérence avec les contextes) */
export const mapDbClientToAppClient = (db: DbClient): Client =>
  mapDbClientToClient(db);

/** App → DB (pour insert/update) */
export function mapAppClientToDbClient(
  client: Partial<NewClient | Client>
): Record<string, unknown> {
  return mapClientToDbClient(client);
}

// ============ Product ============

/** DB → App (alias pour cohérence avec les contextes) */
export const mapDbProductToAppProduct = (db: DbProduct): Product =>
  mapDbProductToProduct(db);

/** App → DB (pour insert/update) */
export function mapAppProductToDbProduct(
  app: Partial<Product> | NewProduct
): Record<string, unknown> {
  return mapProductToDbProduct(app);
}

// ============ Ré-exports pour usage direct ============

export {
  mapDbClientToClient,
  mapClientToDbClient,
  mapDbProductToProduct,
  mapProductToDbProduct,
};
