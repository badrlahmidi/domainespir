/**
 * Stock Types
 *
 * Types pour la gestion du stock et des mouvements
 */

/**
 * Type de mouvement de stock
 */
export type StockMovementType =
  | 'Entrée'
  | 'Sortie'
  | 'Ajustement'
  | 'Retour'
  | 'Réservation'
  | 'Ajout'
  | 'Retrait';

export const STOCK_MOVEMENT_TYPES: StockMovementType[] = [
  'Entrée',
  'Sortie',
  'Ajustement',
  'Retour',
  'Réservation',
  'Ajout',
  'Retrait',
];

/**
 * Mouvement de stock
 */
export interface StockMovement {
  id: string | number;

  // Produit
  productId: string | number;
  productName: string;
  productReference?: string;

  // Mouvement
  type: StockMovementType;
  quantity: number;
  previousStock?: number;
  newStock?: number;

  // Détails
  date: string;
  reason?: string;
  reference?: string; // Ex: Commande #123, BL #456

  // Utilisateur
  performedBy: string;
  performedById?: string;

  // Metadata
  createdAt?: string;
}

/**
 * Ajustement de stock
 */
export interface StockAdjustment {
  id?: string | number;
  productId: string | number;
  productName?: string;
  currentStock?: number;
  newStock?: number;
  difference?: number;
  quantity?: number; // Alias pour difference
  type?: StockMovementType;
  reason?: string;
  performedBy?: string;
  user?: string; // Alias pour performedBy
  date?: string;
}

/**
 * Alerte de stock
 */
export interface StockAlert {
  id: string | number;
  productId: string | number;
  productName: string;
  productReference?: string;
  currentStock: number;
  minStock: number;
  alertType: 'low' | 'out' | 'expiring';
  severity: 'warning' | 'critical';
  createdAt: string;
}

/**
 * Ajustement de stock depuis la base de données (snake_case)
 * Structure exacte de la table Supabase 'stock_adjustments'
 */
export interface DbStockAdjustment {
  id: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  type?: string;
  reason?: string;
  date?: string;
  user_name?: string;
}

/**
 * Mapper un ajustement de stock DB vers StockAdjustment app
 * Basé sur la structure réelle de la table Supabase 'stock_adjustments'
 */
export function mapDbStockAdjustmentToStockAdjustment(
  db: DbStockAdjustment
): StockAdjustment {
  return {
    id: db.id,
    productId: db.product_id,
    productName: db.product_name || '',
    quantity: db.quantity,
    type: (db.type as StockMovementType) || 'Ajustement',
    reason: db.reason,
    date: db.date || new Date().toISOString(),
    performedBy: db.user_name || '',
  };
}

/**
 * Mapper StockAdjustment app → DB (snake_case)
 * Ne garde que les colonnes valides de la table Supabase 'stock_adjustments'
 */
export function mapStockAdjustmentToDbStockAdjustment(
  adj: Partial<StockAdjustment>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (adj.productId !== undefined) out.product_id = adj.productId;
  if (adj.productName !== undefined) out.product_name = adj.productName;
  if (adj.quantity !== undefined) out.quantity = adj.quantity;
  if (adj.type !== undefined) out.type = adj.type;
  if (adj.reason !== undefined) out.reason = adj.reason;
  if (adj.date !== undefined) out.date = adj.date;
  if (adj.performedBy !== undefined) out.user_name = adj.performedBy;

  return out;
}
