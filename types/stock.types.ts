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
 * Mouvement de stock depuis la base de données (snake_case)
 */
export interface DbStockMovement {
  id: number;
  product_id?: number;
  product_name?: string;
  product_reference?: string;
  type?: string;
  quantity?: number;
  previous_stock?: number;
  new_stock?: number;
  date?: string;
  reason?: string;
  reference?: string;
  performed_by?: string;
  performed_by_id?: string;
  created_at?: string;
}

/**
 * Mapper un mouvement de stock DB vers StockMovement app
 */
export function mapDbStockMovementToStockMovement(
  db: DbStockMovement
): StockMovement {
  return {
    id: db.id,
    productId: db.product_id || 0,
    productName: db.product_name || '',
    productReference: db.product_reference,
    type: (db.type as StockMovementType) || 'Ajustement',
    quantity: db.quantity || 0,
    previousStock: db.previous_stock,
    newStock: db.new_stock,
    date: db.date || new Date().toISOString(),
    reason: db.reason,
    reference: db.reference,
    performedBy: db.performed_by || '',
    performedById: db.performed_by_id,
    createdAt: db.created_at,
  };
}
