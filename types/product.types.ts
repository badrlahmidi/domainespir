/**
 * Product Types
 *
 * Types pour la gestion des produits et du catalogue
 */

/**
 * Catégorie de produit
 */
export interface Category {
  id: string | number;
  name: string;
  description?: string;
  parentId?: string | number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Produit
 */
export interface Product {
  id: string | number;
  reference?: string;
  name: string;
  sku?: string;
  description?: string;
  category?: string;
  categoryId?: string | number;
  unit?: string;

  // Prix
  pph?: number; // Prix Pharmacie (HT)
  ppv?: number; // Prix Public de Vente
  price?: number; // Alias pour compatibilité
  costPrice?: number; // Prix d'achat
  margin?: number; // Marge

  // Stock
  stock: number;
  minStock?: number;
  maxStock?: number;
  reservedStock?: number;
  stockThreshold?: number; // Seuil d'alerte stock

  // Dates
  expiryDate?: string;

  // Media
  image?: string;
  imageUrl?: string; // Alias pour compatibilité
  images?: string[];

  // Fournisseurs
  suppliers?: string[];
  mainSupplierId?: string;

  // TVA
  taxRate?: number;
  taxRateId?: string | number;
  taxId?: string | number;

  // Consommation estimée (pour follow-ups)
  estimatedDailyConsumption?: number;

  // Statut
  isActive?: boolean;
  isArchived?: boolean;

  // Metadata
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Nouveau produit (sans id)
 */
export interface NewProduct extends Omit<Product, 'id'> {
  id?: string | number;
}

/**
 * Produit dans le panier
 */
export interface CartItem extends Product {
  quantity: number;
  discount: number; // Remise en %
  discountAmount?: number; // Montant de remise
  lineTotal?: number; // Total ligne HT
  lineTotalTTC?: number; // Total ligne TTC
  taxName?: string; // Nom de la TVA appliquée
}

/**
 * Produit depuis la base de données (snake_case)
 * Structure exacte de la table Supabase 'products'
 */
export interface DbProduct {
  id: number;
  name: string;
  price: number;
  stock: number;
  reserved_stock: number;
  image_url?: string;
  category?: string;
  stock_threshold?: number;
  tax_rate_id?: number;
  estimated_daily_consumption?: number;
}

/**
 * Mapper un produit DB vers un Product app
 * Basé sur la structure réelle de la table Supabase 'products'
 */
export function mapDbProductToProduct(db: DbProduct): Product {
  return {
    id: db.id,
    name: db.name || '',
    price: db.price || 0,
    pph: db.price || 0, // Alias pour compatibilité
    stock: db.stock || 0,
    reservedStock: db.reserved_stock ?? 0,
    imageUrl: db.image_url,
    category: db.category,
    stockThreshold: db.stock_threshold,
    taxRateId: db.tax_rate_id,
    estimatedDailyConsumption: db.estimated_daily_consumption,
  };
}

/**
 * Mapper Product app (camelCase) → DB (snake_case)
 * Ne garde que les colonnes valides de la table Supabase 'products':
 * id, name, price, stock, reserved_stock, image_url, category, stock_threshold, tax_rate_id, estimated_daily_consumption
 */
export function mapProductToDbProduct(
  app: Partial<Product> | NewProduct
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  // Colonnes directes
  if (app.name !== undefined) out.name = app.name;
  if (app.stock !== undefined) out.stock = app.stock;
  if (app.category !== undefined) out.category = app.category;

  // Prix - utiliser price ou pph (alias)
  if (app.price !== undefined) {
    out.price = app.price;
  } else if (app.pph !== undefined) {
    out.price = app.pph;
  }

  // Colonnes mappées camelCase → snake_case
  if (app.reservedStock !== undefined) out.reserved_stock = app.reservedStock;
  if (app.imageUrl !== undefined) out.image_url = app.imageUrl;
  if (app.stockThreshold !== undefined) out.stock_threshold = app.stockThreshold;
  if (app.taxRateId !== undefined) out.tax_rate_id = app.taxRateId;
  if (app.estimatedDailyConsumption !== undefined)
    out.estimated_daily_consumption = app.estimatedDailyConsumption;

  return out;
}
