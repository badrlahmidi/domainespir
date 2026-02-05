/**
 * Order Types
 *
 * Types pour la gestion des commandes
 */

import type { CartItem } from './product.types';

/**
 * Statut de commande
 */
export type OrderStatus =
  | 'Brouillon'
  | 'Validée'
  | 'Expédiée'
  | 'Livrée'
  | 'Livré' // Alias masculin
  | 'Annulée'
  | 'En attente'
  | 'Facturé';

export const ORDER_STATUSES: OrderStatus[] = [
  'Brouillon',
  'En attente',
  'Validée',
  'Expédiée',
  'Livrée',
  'Livré',
  'Facturé',
  'Annulée',
];

/**
 * Statut de paiement
 */
export type PaymentStatus = 'Non payé' | 'Partiellement payé' | 'Payé';

export const PAYMENT_STATUSES: PaymentStatus[] = [
  'Non payé',
  'Partiellement payé',
  'Payé',
];

/**
 * Client simplifié pour Order
 */
export interface OrderClient {
  id: string | number;
  pvName?: string;
  name?: string;
  city?: string;
  phone?: string;
  address?: string;
  creationDate?: string;
  updatedAt?: string;
  originVisitId?: string | number;
  pvType?: string;
  pvStatus?: string;
  pvAddress?: string;
  pvQuarter?: string;
  managerName?: string;
  managerPhone?: string;
  buyerName?: string;
  buyerFunction?: string;
  buyerAvailability?: string;
  buyerPresent?: boolean;
  dealerName?: string;
  dealerPhone?: string;
  dealerInfluence?: string;
  dealerMotivation?: string;
  dealerHasContract?: boolean;
  dealerSchedule?: any[];
  currentStock?: string;
  photoTaken?: boolean;
  activationType?: string;
  wholesalerName?: string;
  selectedPack?: string | object;
  notes?: string;
  latitude?: number;
  longitude?: number;
}

/**
 * Note de commande intégrée
 */
export interface OrderNoteData {
  advanceAmount?: number;
  checkNumber?: string;
  paymentMethod?: string;
  paymentMethods?: string[];
  expectedPaymentDate?: string;
  desiredDeliveryDate?: string;
  notes?: string;
  additionalNotes?: string;
}

/**
 * Commande
 */
export interface Order {
  id: string | number;
  orderNumber?: string;

  // Client - deux formats supportés
  clientId?: string | number;
  clientName?: string;
  clientCode?: string;
  client?: OrderClient; // Format objet

  // Commercial
  salesperson: string;
  salespersonId?: string;

  // Dates
  date: string;
  deliveryDate?: string;
  validatedAt?: string;

  // Articles
  items: CartItem[];

  // Totaux - multiples formats pour compatibilité
  totalHT?: number;
  totalTVA?: number;
  totalTTC?: number;
  subtotal?: number; // Alias
  taxTotal?: number; // Alias pour totalTVA
  total?: number; // Alias pour totalTTC
  discount?: number;
  discountAmount?: number;
  globalDiscount?: number;

  // Statut
  status: OrderStatus;
  paymentStatus?: PaymentStatus;

  // Paiement
  paymentMethod?: string;
  paidAmount?: number;
  remainingAmount?: number;

  // Livraison
  deliveryAddress?: string;
  deliveryNoteId?: string;

  // Facturation
  invoiceId?: string;
  invoiceNumber?: string;

  // Avoir
  creditNoteId?: string | number;

  // Note de commande
  orderNote?: OrderNoteData;

  // Notes
  notes?: string;
  internalNotes?: string;

  // Metadata
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

/**
 * Commande depuis la base de données (snake_case)
 * Structure exacte de la table Supabase 'orders'
 */
export interface DbOrder {
  id: string; // text dans la DB!
  date?: string;
  client_id?: number;
  subtotal?: number;
  tax_total?: number;
  total?: number;
  salesperson?: string;
  status?: string;
  delivery_note_id?: string;
  invoice_id?: string;
  credit_note_id?: string;
  global_discount?: number;
  order_note?: OrderNoteData;
}

/**
 * Item de commande depuis la base de données
 * Structure exacte de la table Supabase 'order_items'
 */
export interface DbOrderItem {
  id: number;
  order_id: string;
  product_id: number;
  quantity: number;
  discount?: number;
  price_at_order?: number;
  tax_rate_at_order?: number;
  tax_name_at_order?: string;
}

/**
 * Mapper une commande DB vers une Order app
 * Basé sur la structure réelle de la table Supabase 'orders'
 */
export function mapDbOrderToOrder(db: DbOrder, items: CartItem[] = []): Order {
  return {
    id: db.id,
    clientId: db.client_id || 0,
    salesperson: db.salesperson || '',
    date: db.date || new Date().toISOString().split('T')[0],
    items: items,
    subtotal: db.subtotal || 0,
    taxTotal: db.tax_total || 0,
    total: db.total || 0,
    totalHT: db.subtotal || 0,
    totalTVA: db.tax_total || 0,
    totalTTC: db.total || 0,
    globalDiscount: db.global_discount || 0,
    status: (db.status as OrderStatus) || 'En attente',
    deliveryNoteId: db.delivery_note_id,
    invoiceId: db.invoice_id,
    creditNoteId: db.credit_note_id,
    orderNote: db.order_note,
  };
}

/**
 * Mapper Order app → DB (snake_case)
 * Ne garde que les colonnes valides de la table Supabase 'orders'
 */
export function mapOrderToDbOrder(
  order: Partial<Order>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (order.id !== undefined) out.id = order.id;
  if (order.date !== undefined) out.date = order.date;
  if (order.clientId !== undefined) out.client_id = order.clientId;
  if (order.subtotal !== undefined) out.subtotal = order.subtotal;
  if (order.taxTotal !== undefined) out.tax_total = order.taxTotal;
  if (order.total !== undefined) out.total = order.total;
  if (order.salesperson !== undefined) out.salesperson = order.salesperson;
  if (order.status !== undefined) out.status = order.status;
  if (order.deliveryNoteId !== undefined) out.delivery_note_id = order.deliveryNoteId;
  if (order.invoiceId !== undefined) out.invoice_id = order.invoiceId;
  if (order.creditNoteId !== undefined) out.credit_note_id = order.creditNoteId;
  if (order.globalDiscount !== undefined) out.global_discount = order.globalDiscount;
  if (order.orderNote !== undefined) out.order_note = order.orderNote;

  return out;
}

/**
 * Mapper DbOrderItem vers CartItem app
 */
export function mapDbOrderItemToCartItem(
  item: DbOrderItem,
  productName: string = ''
): CartItem {
  return {
    id: item.product_id,
    name: productName,
    price: item.price_at_order || 0,
    stock: 0,
    quantity: item.quantity,
    discount: item.discount || 0,
    taxRate: item.tax_rate_at_order,
    taxName: item.tax_name_at_order,
  };
}

/**
 * Mapper CartItem vers DbOrderItem
 */
export function mapCartItemToDbOrderItem(
  item: CartItem,
  orderId: string
): Record<string, unknown> {
  return {
    order_id: orderId,
    product_id: item.id,
    quantity: item.quantity,
    discount: item.discount || 0,
    price_at_order: item.price || 0,
    tax_rate_at_order: item.taxRate || 0,
    tax_name_at_order: item.taxName || '',
  };
}
