/**
 * Invoice & Payment Types
 *
 * Types pour la facturation et les paiements
 */

import type { CartItem } from './product.types';
import type { PaymentMethod } from './client.types';

/**
 * Statut de facture
 */
export type InvoiceStatus =
  | 'Non payée'
  | 'Partiellement payée'
  | 'Payée partiellement' // Alias
  | 'Payée'
  | 'Impayée' // Alias
  | 'En retard'
  | 'Annulée';

export const INVOICE_STATUSES: InvoiceStatus[] = [
  'Non payée',
  'Impayée',
  'Partiellement payée',
  'Payée partiellement',
  'Payée',
  'En retard',
  'Annulée',
];

/**
 * Statut de paiement
 */
export type PaymentPaymentStatus = 'En attente' | 'Encaissé' | 'Rejeté';

export const PAYMENT_PAYMENT_STATUSES: PaymentPaymentStatus[] = [
  'En attente',
  'Encaissé',
  'Rejeté',
];

/**
 * Paiement
 */
export interface Payment {
  id: string | number;
  invoiceId: string | number;
  date: string;
  amount: number;
  method: PaymentMethod;
  reference?: string;
  checkDate?: string;
  checkNumber?: string;
  bankName?: string;
  status: PaymentPaymentStatus;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Client de facture
 */
export interface InvoiceClient {
  id: string | number;
  pvName: string;
  name?: string;
  ice?: string;
  address?: string;
  city?: string;
  creationDate?: string;
  updatedAt?: string;
  originVisitId?: string | number;
  pvType?: string;
  pvStatus?: string;
  pvAddress?: string;
  pvQuarter?: string;
  phone?: string;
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
 * Facture
 */
export interface Invoice {
  id: string | number;
  invoiceNumber?: string;

  // Commandes liées
  orderIds: (string | number)[];

  // Client
  client: InvoiceClient;
  clientId?: string | number;
  clientName?: string;

  // Bon de livraison
  deliveryNoteId?: string | number;

  // Dates
  date: string;
  dueDate: string;

  // Articles
  items: CartItem[];

  // Montants
  subtotal: number;
  taxAmount?: number;
  taxTotal?: number; // Alias
  discount?: number;
  total: number;
  paidAmount?: number;
  remainingAmount?: number;

  // Statut
  status: InvoiceStatus;

  // Paiements
  payments: Payment[];

  // Notes
  notes?: string;

  // Metadata
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

/**
 * Statut d'avoir
 */
export type CreditNoteStatus =
  | 'Ouvert'
  | 'Validé'
  | 'Utilisé'
  | 'Remboursé'
  | 'Annulé';

export const CREDIT_NOTE_STATUSES: CreditNoteStatus[] = [
  'Ouvert',
  'Validé',
  'Utilisé',
  'Remboursé',
  'Annulé',
];

/**
 * Client de l'avoir
 */
export interface CreditNoteClient {
  id: string | number;
  pvName?: string;
  name?: string;
  creationDate?: string;
  updatedAt?: string;
  originVisitId?: string | number;
  pvType?: string;
  pvStatus?: string;
  pvAddress?: string;
  pvQuarter?: string;
  city?: string;
  phone?: string;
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
 * Avoir (Credit Note)
 */
export interface CreditNote {
  id: string | number;
  creditNoteNumber?: string;
  numero_avoir?: string; // Legacy

  // Facture/Commande d'origine
  originalInvoiceId?: string | number;
  orderId?: string | number;

  // Client - deux formats
  clientId?: string | number;
  client_id?: string | number; // Legacy
  clientName?: string;
  client_name?: string; // Legacy
  client?: CreditNoteClient;

  // Dates
  date: string;
  date_emission?: string; // Legacy

  // Articles retournés
  items: CartItem[];

  // Montants
  total: number;
  montant_total?: number; // Legacy
  subtotal?: number;
  taxTotal?: number;
  usedAmount?: number;
  remainingAmount?: number;

  // Raison
  reason: string;
  motif?: string; // Legacy

  // Statut
  status: CreditNoteStatus;
  statut?: string; // Legacy

  // Utilisation
  usedOnInvoiceId?: string | number;
  usedAt?: string;

  // Notes
  notes?: string;

  // Metadata
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

/**
 * Facture depuis la base de données (snake_case)
 */
export interface DbInvoice {
  id: number;
  invoice_number?: string;
  order_ids?: number[];
  client_id?: number;
  client_name?: string;
  client_ice?: string;
  client_address?: string;
  date?: string;
  due_date?: string;
  items?: any;
  subtotal?: number;
  tax_amount?: number;
  discount?: number;
  total?: number;
  paid_amount?: number;
  remaining_amount?: number;
  status?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
}

/**
 * Mapper une facture DB vers une Invoice app
 */
export function mapDbInvoiceToInvoice(
  db: DbInvoice,
  payments: Payment[] = []
): Invoice {
  return {
    id: db.id,
    invoiceNumber: db.invoice_number,
    orderIds: db.order_ids || [],
    client: {
      id: db.client_id || 0,
      pvName: db.client_name || '',
      ice: db.client_ice,
      address: db.client_address,
    },
    clientId: db.client_id,
    clientName: db.client_name,
    date: db.date || new Date().toISOString(),
    dueDate: db.due_date || new Date().toISOString(),
    items: db.items || [],
    subtotal: db.subtotal || 0,
    taxAmount: db.tax_amount || 0,
    discount: db.discount,
    total: db.total || 0,
    paidAmount: db.paid_amount,
    remainingAmount: db.remaining_amount,
    status: (db.status as InvoiceStatus) || 'Non payée',
    payments,
    notes: db.notes,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
    createdBy: db.created_by,
  };
}
