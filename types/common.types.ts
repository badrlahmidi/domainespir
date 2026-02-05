/**
 * Common Types
 *
 * Types partagés et utilitaires
 */

/**
 * Réponse API générique
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * TaxRate / Taux de TVA
 */
export interface TaxRate {
  id: string | number;
  name: string;
  rate: number;
  isDefault?: boolean;
}

import { PaymentMethod } from './client.types';
export type { PaymentMethod };

/**
 * Note de commande
 */
export interface OrderNote {
  id?: string;
  orderId?: string | number;
  advanceAmount?: number;
  checkNumber?: string;
  paymentMethod?: string;
  paymentMethods?: PaymentMethod[];
  expectedPaymentDate?: string;
  desiredDeliveryDate?: string;
  notes?: string;
  additionalNotes?: string;
  createdAt?: string;
}

/**
 * Notification globale
 */
export interface GlobalNotification {
  id: string;
  type:
    | 'stock_alert'
    | 'order'
    | 'payment'
    | 'delivery'
    | 'info'
    | 'warning'
    | 'error'
    | 'success'
    | 'low_stock'
    | 'overdue_invoice'
    | 'new_order';
  title?: string;
  message: string;
  read?: boolean;
  isRead: boolean;
  createdAt?: string;
  timestamp?: number; // Unix timestamp
  link?: string;
  entityId?: string | number;
  entityType?: string;
}

/**
 * Jours de la semaine pour les plannings
 */
export type DealerSchedule =
  | 'Lundi'
  | 'Mardi'
  | 'Mercredi'
  | 'Jeudi'
  | 'Vendredi'
  | 'Samedi'
  | 'Dimanche'
  | 'Matin'
  | 'Après-midi'
  | 'Journée';

export const DEALER_SCHEDULES: DealerSchedule[] = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
];

/**
 * Options de pagination
 */
export interface PaginationOptions {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Résultat paginé
 */
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Filtre générique
 */
export interface FilterOption {
  field: string;
  operator:
    | 'eq'
    | 'neq'
    | 'gt'
    | 'gte'
    | 'lt'
    | 'lte'
    | 'like'
    | 'in'
    | 'between';
  value: unknown;
}

/**
 * Option de sélection (pour dropdowns)
 */
export interface SelectOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

/**
 * Coordonnées géographiques
 */
export interface GeoLocation {
  lat: number;
  lng: number;
}

/**
 * Plage de dates
 */
export interface DateRange {
  start: string;
  end: string;
}

/**
 * Notification
 */
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

/**
 * Configuration d'entreprise
 */
export interface CompanySettings {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logo?: string;
  ice?: string;
  rc?: string;
  patent?: string;
  if?: string;
  cnss?: string;
  bankName?: string;
  bankAccount?: string;
  rib?: string;
}

/**
 * Configuration de TVA
 */
export interface TaxConfig {
  id: string | number;
  name: string;
  rate: number;
  isDefault?: boolean;
}

/**
 * Statut de suivi (Follow-up)
 */
export type FollowUpStatus =
  | 'pending'
  | 'completed'
  | 'cancelled'
  | 'En attente'
  | 'Contacté'
  | 'Injoignable'
  | 'Annulé';

/**
 * Suivi de modification (Follow-up)
 */
export interface FollowUp {
  id: string | number;
  entityType?: 'client' | 'order' | 'invoice' | 'visit';
  entityId?: string | number;
  type?: 'call' | 'email' | 'visit' | 'note' | 'reminder';
  title?: string;
  description?: string;
  dueDate?: string;
  reminderDate?: string;
  completedAt?: string;
  assignedTo?: string;
  priority?: 'low' | 'medium' | 'high';
  status: FollowUpStatus;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  // Propriétés spécifiques aux relances produits
  clientId?: string | number;
  clientName?: string;
  productId?: string | number;
  productName?: string;
  salesperson?: string;
  lastOrderId?: string | number;
  lastOrderDate?: string;
  lastOrderQuantity?: number;
}

/**
 * Données de création de follow-up
 */
export interface FollowUpCreationData {
  type?: 'call' | 'email' | 'visit' | 'note' | 'reminder';
  title?: string;
  description?: string;
  createdBy?: string;
  createdAt?: string;
  status?: FollowUpStatus;
  entityType?: 'client' | 'order' | 'invoice' | 'visit';
  entityId?: string | number;
  reminderDate?: string;
  dueDate?: string;
  clientId?: string | number;
  clientName?: string;
  productId?: string | number;
  productName?: string;
  salesperson?: string;
  lastOrderId?: string | number;
  lastOrderDate?: string;
  lastOrderQuantity?: number;
}

/**
 * Statut d'échéancier de paiement
 */
export type PaymentScheduleStatus =
  | 'pending'
  | 'partial'
  | 'paid'
  | 'overdue'
  | 'En attente'
  | 'Encaissé'
  | 'Payé'
  | 'Rejeté';

/**
 * Échéancier de paiement
 */
export interface PaymentSchedule {
  id: string | number;
  invoiceId?: string | number;
  clientId?: string | number;
  clientName?: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  paidAmount?: number;
  method?: string;
  reference?: string;
  status: PaymentScheduleStatus;
  notes?: string;
  // Propriétés chèque
  checkNumber?: string;
  bankName?: string;
  accountNumber?: string;
  encashmentDate?: string;
  rejectionReason?: string;
  // Metadata
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

/**
 * Permission
 */
export type Permission =
  | 'dashboard.view'
  | 'clients.view'
  | 'clients.manage'
  | 'products.view'
  | 'products.manage'
  | 'stock.view'
  | 'stock.manage'
  | 'pos.access'
  | 'orders.view.own'
  | 'orders.view.all'
  | 'orders.manage'
  | 'deliverynotes.view'
  | 'deliverynotes.manage'
  | 'invoices.view'
  | 'invoices.manage'
  | 'creditnotes.view'
  | 'creditnotes.manage'
  | 'visits.view'
  | 'visits.create'
  | 'visits.edit'
  | 'visits.delete'
  | 'visits.manage'
  | 'reports.view'
  | 'settings.view.company'
  | 'settings.view.users'
  | 'settings.view.documents'
  | 'settings.view.permissions';

/**
 * Liste des permissions
 */
export const ALL_PERMISSIONS: Permission[] = [
  'dashboard.view',
  'clients.view',
  'clients.manage',
  'products.view',
  'products.manage',
  'stock.view',
  'stock.manage',
  'pos.access',
  'orders.view.own',
  'orders.view.all',
  'orders.manage',
  'deliverynotes.view',
  'deliverynotes.manage',
  'invoices.view',
  'invoices.manage',
  'creditnotes.view',
  'creditnotes.manage',
  'visits.view',
  'visits.create',
  'visits.edit',
  'visits.delete',
  'visits.manage',
  'reports.view',
  'settings.view.company',
  'settings.view.users',
  'settings.view.documents',
  'settings.view.permissions',
];
