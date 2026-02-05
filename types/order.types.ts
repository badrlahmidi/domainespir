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
 */
export interface DbOrder {
  id: number;
  order_number?: string;
  client_id?: number;
  client_name?: string;
  client_code?: string;
  salesperson?: string;
  salesperson_id?: string;
  date?: string;
  delivery_date?: string;
  validated_at?: string;
  items?: any;
  total_ht?: number;
  total_tva?: number;
  total_ttc?: number;
  discount?: number;
  discount_amount?: number;
  status?: string;
  payment_status?: string;
  payment_method?: string;
  paid_amount?: number;
  remaining_amount?: number;
  delivery_address?: string;
  delivery_note_id?: string;
  invoice_id?: string;
  invoice_number?: string;
  notes?: string;
  internal_notes?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
}

/**
 * Mapper une commande DB vers une Order app
 */
export function mapDbOrderToOrder(db: DbOrder): Order {
  return {
    id: db.id,
    orderNumber: db.order_number,
    clientId: db.client_id || 0,
    clientName: db.client_name || '',
    clientCode: db.client_code,
    salesperson: db.salesperson || '',
    salespersonId: db.salesperson_id,
    date: db.date || new Date().toISOString(),
    deliveryDate: db.delivery_date,
    validatedAt: db.validated_at,
    items: db.items || [],
    totalHT: db.total_ht || 0,
    totalTVA: db.total_tva,
    totalTTC: db.total_ttc || 0,
    discount: db.discount,
    discountAmount: db.discount_amount,
    status: (db.status as OrderStatus) || 'Brouillon',
    paymentStatus: (db.payment_status as PaymentStatus) || 'Non payé',
    paymentMethod: db.payment_method,
    paidAmount: db.paid_amount,
    remainingAmount: db.remaining_amount,
    deliveryAddress: db.delivery_address,
    deliveryNoteId: db.delivery_note_id,
    invoiceId: db.invoice_id,
    invoiceNumber: db.invoice_number,
    notes: db.notes,
    internalNotes: db.internal_notes,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
    createdBy: db.created_by,
  };
}
