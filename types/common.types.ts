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

/**
 * TaxRate depuis la base de données (snake_case)
 * Structure exacte de la table Supabase 'tax_rates'
 */
export interface DbTaxRate {
  id: number;
  name?: string;
  rate?: number;
  is_default?: boolean;
}

/**
 * Mapper TaxRate DB vers TaxRate app
 */
export function mapDbTaxRateToTaxRate(db: DbTaxRate): TaxRate {
  return {
    id: db.id,
    name: db.name || '',
    rate: db.rate || 0,
    isDefault: db.is_default,
  };
}

/**
 * Follow-up / Relance client
 */
export interface FollowUp {
  id: string;
  clientId?: number;
  clientName?: string;
  productId?: number;
  productName?: string;
  salesperson?: string;
  lastOrderId?: string;
  lastOrderDate?: string;
  lastOrderQuantity?: number;
  reminderDate?: string;
  status?: string;
}

/**
 * Follow-up depuis la base de données (snake_case)
 * Structure exacte de la table Supabase 'follow_ups'
 */
export interface DbFollowUp {
  id: string; // text
  client_id?: number;
  client_name?: string;
  product_id?: number;
  product_name?: string;
  salesperson?: string;
  last_order_id?: string;
  last_order_date?: string;
  last_order_quantity?: number;
  reminder_date?: string;
  status?: string;
}

/**
 * Mapper FollowUp DB vers FollowUp app
 */
export function mapDbFollowUpToFollowUp(db: DbFollowUp): FollowUp {
  return {
    id: db.id,
    clientId: db.client_id,
    clientName: db.client_name,
    productId: db.product_id,
    productName: db.product_name,
    salesperson: db.salesperson,
    lastOrderId: db.last_order_id,
    lastOrderDate: db.last_order_date,
    lastOrderQuantity: db.last_order_quantity,
    reminderDate: db.reminder_date,
    status: db.status,
  };
}

/**
 * Mapper FollowUp app → DB (snake_case)
 */
export function mapFollowUpToDbFollowUp(
  fu: Partial<FollowUp>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (fu.id !== undefined) out.id = fu.id;
  if (fu.clientId !== undefined) out.client_id = fu.clientId;
  if (fu.clientName !== undefined) out.client_name = fu.clientName;
  if (fu.productId !== undefined) out.product_id = fu.productId;
  if (fu.productName !== undefined) out.product_name = fu.productName;
  if (fu.salesperson !== undefined) out.salesperson = fu.salesperson;
  if (fu.lastOrderId !== undefined) out.last_order_id = fu.lastOrderId;
  if (fu.lastOrderDate !== undefined) out.last_order_date = fu.lastOrderDate;
  if (fu.lastOrderQuantity !== undefined) out.last_order_quantity = fu.lastOrderQuantity;
  if (fu.reminderDate !== undefined) out.reminder_date = fu.reminderDate;
  if (fu.status !== undefined) out.status = fu.status;

  return out;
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
 * Permission - Système CRUD granulaire pour tous les modules
 * 
 * Convention de nommage:
 * - module.view      = Consulter/Lire
 * - module.create    = Créer/Ajouter
 * - module.edit      = Modifier/Éditer
 * - module.delete    = Supprimer
 * - module.export    = Exporter (PDF, Excel)
 * - module.manage    = Accès administrateur complet (inclut tout)
 */
export type Permission =
  // Dashboard
  | 'dashboard.view'
  
  // Clients - CRUD complet
  | 'clients.view'
  | 'clients.create'
  | 'clients.edit'
  | 'clients.delete'
  | 'clients.export'
  | 'clients.manage' // Rétrocompatibilité - accès total
  
  // Articles/Produits - CRUD complet
  | 'products.view'
  | 'products.create'
  | 'products.edit'
  | 'products.delete'
  | 'products.export'
  | 'products.manage' // Rétrocompatibilité - accès total
  
  // Stock
  | 'stock.view'
  | 'stock.adjust'
  | 'stock.export'
  | 'stock.manage' // Rétrocompatibilité - accès total
  
  // Point de Vente
  | 'pos.access'
  
  // Commandes - CRUD complet
  | 'orders.view.own'
  | 'orders.view.all'
  | 'orders.create'
  | 'orders.edit'
  | 'orders.delete'
  | 'orders.cancel'
  | 'orders.export'
  | 'orders.manage' // Rétrocompatibilité - accès total
  
  // Bons de Livraison - CRUD complet
  | 'deliverynotes.view'
  | 'deliverynotes.create'
  | 'deliverynotes.edit'
  | 'deliverynotes.delete'
  | 'deliverynotes.export'
  | 'deliverynotes.manage' // Rétrocompatibilité - accès total
  
  // Factures - CRUD complet
  | 'invoices.view'
  | 'invoices.create'
  | 'invoices.edit'
  | 'invoices.delete'
  | 'invoices.export'
  | 'invoices.manage' // Rétrocompatibilité - accès total
  
  // Avoirs - CRUD complet
  | 'creditnotes.view'
  | 'creditnotes.create'
  | 'creditnotes.edit'
  | 'creditnotes.delete'
  | 'creditnotes.export'
  | 'creditnotes.manage' // Rétrocompatibilité - accès total
  
  // Visites DPD - CRUD complet (déjà existant)
  | 'visits.view'
  | 'visits.create'
  | 'visits.edit'
  | 'visits.delete'
  | 'visits.export'
  | 'visits.manage'
  
  // Rapports
  | 'reports.view'
  | 'reports.export'
  
  // Relances/Follow-ups
  | 'followups.view'
  | 'followups.create'
  | 'followups.edit'
  | 'followups.delete'
  | 'followups.manage'
  
  // Paramètres - Granulaire par section
  | 'settings.view.company'
  | 'settings.edit.company'
  | 'settings.view.users'
  | 'settings.manage.users'
  | 'settings.view.documents'
  | 'settings.edit.documents'
  | 'settings.view.permissions'
  | 'settings.edit.permissions'
  | 'settings.view.taxes'
  | 'settings.edit.taxes'
  | 'settings.view.payments'
  | 'settings.edit.payments';

/**
 * Liste complète des permissions organisées par module
 */
export const ALL_PERMISSIONS: Permission[] = [
  // Dashboard
  'dashboard.view',
  
  // Clients
  'clients.view',
  'clients.create',
  'clients.edit',
  'clients.delete',
  'clients.export',
  'clients.manage',
  
  // Produits
  'products.view',
  'products.create',
  'products.edit',
  'products.delete',
  'products.export',
  'products.manage',
  
  // Stock
  'stock.view',
  'stock.adjust',
  'stock.export',
  'stock.manage',
  
  // POS
  'pos.access',
  
  // Commandes
  'orders.view.own',
  'orders.view.all',
  'orders.create',
  'orders.edit',
  'orders.delete',
  'orders.cancel',
  'orders.export',
  'orders.manage',
  
  // Bons de livraison
  'deliverynotes.view',
  'deliverynotes.create',
  'deliverynotes.edit',
  'deliverynotes.delete',
  'deliverynotes.export',
  'deliverynotes.manage',
  
  // Factures
  'invoices.view',
  'invoices.create',
  'invoices.edit',
  'invoices.delete',
  'invoices.export',
  'invoices.manage',
  
  // Avoirs
  'creditnotes.view',
  'creditnotes.create',
  'creditnotes.edit',
  'creditnotes.delete',
  'creditnotes.export',
  'creditnotes.manage',
  
  // Visites
  'visits.view',
  'visits.create',
  'visits.edit',
  'visits.delete',
  'visits.export',
  'visits.manage',
  
  // Rapports
  'reports.view',
  'reports.export',
  
  // Relances
  'followups.view',
  'followups.create',
  'followups.edit',
  'followups.delete',
  'followups.manage',
  
  // Paramètres
  'settings.view.company',
  'settings.edit.company',
  'settings.view.users',
  'settings.manage.users',
  'settings.view.documents',
  'settings.edit.documents',
  'settings.view.permissions',
  'settings.edit.permissions',
  'settings.view.taxes',
  'settings.edit.taxes',
  'settings.view.payments',
  'settings.edit.payments',
];

/**
 * Helper pour vérifier si une permission "manage" couvre une permission spécifique
 * Exemple: 'clients.manage' couvre 'clients.create', 'clients.edit', 'clients.delete'
 */
export const PERMISSION_HIERARCHY: Record<string, Permission[]> = {
  'clients.manage': ['clients.view', 'clients.create', 'clients.edit', 'clients.delete', 'clients.export'],
  'products.manage': ['products.view', 'products.create', 'products.edit', 'products.delete', 'products.export'],
  'stock.manage': ['stock.view', 'stock.adjust', 'stock.export'],
  'orders.manage': ['orders.view.own', 'orders.view.all', 'orders.create', 'orders.edit', 'orders.delete', 'orders.cancel', 'orders.export'],
  'deliverynotes.manage': ['deliverynotes.view', 'deliverynotes.create', 'deliverynotes.edit', 'deliverynotes.delete', 'deliverynotes.export'],
  'invoices.manage': ['invoices.view', 'invoices.create', 'invoices.edit', 'invoices.delete', 'invoices.export'],
  'creditnotes.manage': ['creditnotes.view', 'creditnotes.create', 'creditnotes.edit', 'creditnotes.delete', 'creditnotes.export'],
  'visits.manage': ['visits.view', 'visits.create', 'visits.edit', 'visits.delete', 'visits.export'],
  'followups.manage': ['followups.view', 'followups.create', 'followups.edit', 'followups.delete'],
};
