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
 */
export interface DbProduct {
  id: number;
  reference?: string;
  name?: string;
  nom?: string;
  description?: string;
  category?: string;
  category_id?: number;
  unit?: string;
  pph?: number;
  prix?: number;
  ppv?: number;
  cost_price?: number;
  margin?: number;
  stock?: number;
  min_stock?: number;
  max_stock?: number;
  reserved_stock?: number;
  expiry_date?: string;
  image?: string;
  images?: string[];
  suppliers?: string[];
  main_supplier_id?: string;
  tax_rate?: number;
  tax_rate_id?: string | number;
  tax_id?: number;
  stock_threshold?: number;
  image_url?: string;
  estimated_daily_consumption?: number;
  is_active?: boolean;
  is_archived?: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Mapper un produit DB vers un Product app
 */
export function mapDbProductToProduct(db: DbProduct): Product {
  return {
    id: db.id,
    reference: db.reference || '',
    name: db.name || db.nom || '',
    description: db.description,
    category: db.category,
    categoryId: db.category_id,
    unit: db.unit,
    pph: db.pph || db.prix || 0,
    ppv: db.ppv || 0,
    price: db.pph ?? db.prix ?? 0,
    costPrice: db.cost_price,
    margin: db.margin,
    stock: db.stock || 0,
    minStock: db.min_stock || 0,
    maxStock: db.max_stock,
    reservedStock: db.reserved_stock ?? 0,
    stockThreshold: db.stock_threshold,
    expiryDate: db.expiry_date,
    image: db.image,
    imageUrl: db.image_url || db.image,
    images: db.images,
    suppliers: db.suppliers,
    mainSupplierId: db.main_supplier_id,
    taxRate: db.tax_rate,
    taxRateId: db.tax_rate_id,
    taxId: db.tax_id,
    estimatedDailyConsumption: db.estimated_daily_consumption,
    isActive: db.is_active ?? true,
    isArchived: db.is_archived ?? false,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

/**
 * Mapper Product app (camelCase) → DB (snake_case)
 */
export function mapProductToDbProduct(
  app: Partial<Product> | NewProduct
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...app } as Record<string, unknown>;
  if ('reservedStock' in app) out.reserved_stock = app.reservedStock;
  if ('imageUrl' in app) out.image_url = app.imageUrl;
  if ('stockThreshold' in app) out.stock_threshold = app.stockThreshold;
  if ('taxRateId' in app) out.tax_rate_id = app.taxRateId;
  if ('estimatedDailyConsumption' in app)
    out.estimated_daily_consumption = app.estimatedDailyConsumption;
  if ('costPrice' in app) out.cost_price = app.costPrice;
  if ('categoryId' in app) out.category_id = app.categoryId;
  if ('mainSupplierId' in app) out.main_supplier_id = app.mainSupplierId;
  if ('minStock' in app) out.min_stock = app.minStock;
  if ('maxStock' in app) out.max_stock = app.maxStock;
  if ('expiryDate' in app) out.expiry_date = app.expiryDate;
  if ('isActive' in app) out.is_active = app.isActive;
  if ('isArchived' in app) out.is_archived = app.isArchived;
  // Retirer les clés camelCase déjà mappées
  delete out.reservedStock;
  delete out.imageUrl;
  delete out.stockThreshold;
  delete out.taxRateId;
  delete out.estimatedDailyConsumption;
  delete out.costPrice;
  delete out.categoryId;
  delete out.mainSupplierId;
  delete out.minStock;
  delete out.maxStock;
  delete out.expiryDate;
  delete out.isActive;
  delete out.isArchived;
  return out;
}
