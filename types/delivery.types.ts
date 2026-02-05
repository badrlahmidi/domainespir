/**
 * Delivery Types
 *
 * Types pour la gestion des bons de livraison
 */

import type { CartItem } from './product.types';
import type { Client } from './client.types';
import type { Order } from './order.types';

/**
 * Statut de livraison
 */
export type DeliveryStatus = 'En cours' | 'Livré' | 'Retourné' | 'Partiel';

export const DELIVERY_STATUSES: DeliveryStatus[] = [
  'En cours',
  'Livré',
  'Retourné',
  'Partiel',
];

/**
 * Bon de livraison
 */
export interface DeliveryNote {
  id: string | number;
  deliveryNumber?: string;

  // Commande liée
  orderId: string | number;
  orderNumber?: string;
  order?: Order;

  // Client - deux formats
  clientId?: string | number;
  clientName?: string;
  clientAddress?: string;
  client?: Partial<Client>;

  // Livreur
  deliveryAgent?: string;
  deliveryAgentId?: string;

  // Dates
  date: string;
  deliveryDate?: string;

  // Articles livrés
  items: CartItem[];

  // Montants
  subtotal?: number;
  taxTotal?: number;
  total?: number;

  // Statut
  status: DeliveryStatus;

  // Signature
  signature?: string;
  signedAt?: string;
  signedBy?: string;

  // Notes
  notes?: string;
  returnReason?: string;

  // Metadata
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

/**
 * Bon de livraison depuis la base de données (snake_case)
 * Structure exacte de la table Supabase 'delivery_notes'
 */
export interface DbDeliveryNote {
  id: string; // text dans la DB!
  order_id?: string;
  date?: string;
  client_id?: number;
  subtotal?: number;
  tax_total?: number;
  total?: number;
  status?: string;
  invoice_id?: string;
}

/**
 * Mapper un BL DB vers un DeliveryNote app
 * Basé sur la structure réelle de la table Supabase 'delivery_notes'
 */
export function mapDbDeliveryNoteToDeliveryNote(
  db: DbDeliveryNote,
  items: CartItem[] = []
): DeliveryNote {
  return {
    id: db.id,
    orderId: db.order_id || '',
    clientId: db.client_id,
    date: db.date || new Date().toISOString().split('T')[0],
    items: items,
    subtotal: db.subtotal || 0,
    taxTotal: db.tax_total || 0,
    total: db.total || 0,
    status: (db.status as DeliveryStatus) || 'En cours',
  };
}

/**
 * Mapper DeliveryNote app → DB (snake_case)
 * Ne garde que les colonnes valides de la table Supabase 'delivery_notes'
 */
export function mapDeliveryNoteToDbDeliveryNote(
  dn: Partial<DeliveryNote>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (dn.id !== undefined) out.id = dn.id;
  if (dn.orderId !== undefined) out.order_id = dn.orderId;
  if (dn.date !== undefined) out.date = dn.date;
  if (dn.clientId !== undefined) out.client_id = dn.clientId;
  if (dn.subtotal !== undefined) out.subtotal = dn.subtotal;
  if (dn.taxTotal !== undefined) out.tax_total = dn.taxTotal;
  if (dn.total !== undefined) out.total = dn.total;
  if (dn.status !== undefined) out.status = dn.status;

  return out;
}
