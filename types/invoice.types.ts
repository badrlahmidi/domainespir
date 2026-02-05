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
 * Structure exacte de la table Supabase 'invoices'
 */
export interface DbInvoice {
  id: string; // text dans la DB!
  date?: string;
  due_date?: string;
  client_id?: number;
  subtotal?: number;
  tax_total?: number;
  total?: number;
  status?: string;
  payments?: Payment[];
}

/**
 * Table de liaison invoice_orders
 */
export interface DbInvoiceOrder {
  invoice_id: string;
  order_id: string;
}

/**
 * Mapper une facture DB vers une Invoice app
 * Basé sur la structure réelle de la table Supabase 'invoices'
 */
export function mapDbInvoiceToInvoice(
  db: DbInvoice,
  client?: InvoiceClient,
  orderIds: string[] = [],
  items: CartItem[] = []
): Invoice {
  return {
    id: db.id,
    orderIds: orderIds,
    client: client || { id: db.client_id || 0, pvName: '' },
    clientId: db.client_id,
    date: db.date || new Date().toISOString().split('T')[0],
    dueDate: db.due_date || new Date().toISOString().split('T')[0],
    items: items,
    subtotal: db.subtotal || 0,
    taxTotal: db.tax_total || 0,
    taxAmount: db.tax_total || 0,
    total: db.total || 0,
    status: (db.status as InvoiceStatus) || 'Non payée',
    payments: db.payments || [],
  };
}

/**
 * Mapper Invoice app → DB (snake_case)
 * Ne garde que les colonnes valides de la table Supabase 'invoices'
 */
export function mapInvoiceToDbInvoice(
  invoice: Partial<Invoice>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (invoice.id !== undefined) out.id = invoice.id;
  if (invoice.date !== undefined) out.date = invoice.date;
  if (invoice.dueDate !== undefined) out.due_date = invoice.dueDate;
  if (invoice.clientId !== undefined) out.client_id = invoice.clientId;
  if (invoice.subtotal !== undefined) out.subtotal = invoice.subtotal;
  if (invoice.taxTotal !== undefined) out.tax_total = invoice.taxTotal;
  if (invoice.total !== undefined) out.total = invoice.total;
  if (invoice.status !== undefined) out.status = invoice.status;
  if (invoice.payments !== undefined) out.payments = invoice.payments;

  return out;
}

/**
 * Avoir depuis la base de données (snake_case)
 * Structure exacte de la table Supabase 'credit_notes'
 */
export interface DbCreditNote {
  id: string; // text dans la DB!
  order_id?: string;
  date?: string;
  client_id?: number;
  subtotal?: number;
  tax_total?: number;
  total?: number;
  reason?: string;
  status?: string;
  items?: CartItem[];
}

/**
 * Mapper un avoir DB vers un CreditNote app
 * Basé sur la structure réelle de la table Supabase 'credit_notes'
 */
export function mapDbCreditNoteToCreditNote(
  db: DbCreditNote
): CreditNote {
  return {
    id: db.id,
    orderId: db.order_id,
    clientId: db.client_id,
    date: db.date || new Date().toISOString().split('T')[0],
    items: db.items || [],
    subtotal: db.subtotal || 0,
    taxTotal: db.tax_total || 0,
    total: db.total || 0,
    reason: db.reason || '',
    status: (db.status as CreditNoteStatus) || 'Ouvert',
  };
}

/**
 * Mapper CreditNote app → DB (snake_case)
 * Ne garde que les colonnes valides de la table Supabase 'credit_notes'
 */
export function mapCreditNoteToDbCreditNote(
  cn: Partial<CreditNote>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (cn.id !== undefined) out.id = cn.id;
  if (cn.orderId !== undefined) out.order_id = cn.orderId;
  if (cn.date !== undefined) out.date = cn.date;
  if (cn.clientId !== undefined) out.client_id = cn.clientId;
  if (cn.subtotal !== undefined) out.subtotal = cn.subtotal;
  if (cn.taxTotal !== undefined) out.tax_total = cn.taxTotal;
  if (cn.total !== undefined) out.total = cn.total;
  if (cn.reason !== undefined) out.reason = cn.reason;
  if (cn.status !== undefined) out.status = cn.status;
  if (cn.items !== undefined) out.items = cn.items;

  return out;
}

/**
 * Échéance de paiement depuis la base de données (snake_case)
 * Structure exacte de la table Supabase 'payment_schedules'
 */
export interface DbPaymentSchedule {
  id: string; // uuid
  invoice_id?: string;
  due_date?: string;
  amount?: number;
  method?: string;
  status?: string;
  check_number?: string;
  bank_name?: string;
  account_number?: string;
  notes?: string;
  encashment_date?: string;
  rejection_reason?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
}

/**
 * Échéance de paiement app
 */
export interface PaymentSchedule {
  id: string;
  invoiceId?: string;
  dueDate?: string;
  amount?: number;
  method?: string;
  status?: string;
  checkNumber?: string;
  bankName?: string;
  accountNumber?: string;
  notes?: string;
  encashmentDate?: string;
  rejectionReason?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

/**
 * Mapper une échéance DB vers PaymentSchedule app
 */
export function mapDbPaymentScheduleToPaymentSchedule(
  db: DbPaymentSchedule
): PaymentSchedule {
  return {
    id: db.id,
    invoiceId: db.invoice_id,
    dueDate: db.due_date,
    amount: db.amount,
    method: db.method,
    status: db.status,
    checkNumber: db.check_number,
    bankName: db.bank_name,
    accountNumber: db.account_number,
    notes: db.notes,
    encashmentDate: db.encashment_date,
    rejectionReason: db.rejection_reason,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
    createdBy: db.created_by,
  };
}

/**
 * Mapper PaymentSchedule app → DB (snake_case)
 */
export function mapPaymentScheduleToDbPaymentSchedule(
  ps: Partial<PaymentSchedule>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (ps.id !== undefined) out.id = ps.id;
  if (ps.invoiceId !== undefined) out.invoice_id = ps.invoiceId;
  if (ps.dueDate !== undefined) out.due_date = ps.dueDate;
  if (ps.amount !== undefined) out.amount = ps.amount;
  if (ps.method !== undefined) out.method = ps.method;
  if (ps.status !== undefined) out.status = ps.status;
  if (ps.checkNumber !== undefined) out.check_number = ps.checkNumber;
  if (ps.bankName !== undefined) out.bank_name = ps.bankName;
  if (ps.accountNumber !== undefined) out.account_number = ps.accountNumber;
  if (ps.notes !== undefined) out.notes = ps.notes;
  if (ps.encashmentDate !== undefined) out.encashment_date = ps.encashmentDate;
  if (ps.rejectionReason !== undefined) out.rejection_reason = ps.rejectionReason;

  return out;
}
