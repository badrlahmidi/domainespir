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
 */
export interface DbDeliveryNote {
  id: number;
  delivery_number?: string;
  order_id?: number;
  order_number?: string;
  client_id?: number;
  client_name?: string;
  client_address?: string;
  delivery_agent?: string;
  delivery_agent_id?: string;
  date?: string;
  delivery_date?: string;
  items?: any;
  status?: string;
  signature?: string;
  signed_at?: string;
  signed_by?: string;
  notes?: string;
  return_reason?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
}

/**
 * Mapper un BL DB vers un DeliveryNote app
 */
export function mapDbDeliveryNoteToDeliveryNote(
  db: DbDeliveryNote
): DeliveryNote {
  return {
    id: db.id,
    deliveryNumber: db.delivery_number,
    orderId: db.order_id || 0,
    orderNumber: db.order_number,
    clientId: db.client_id,
    clientName: db.client_name || '',
    clientAddress: db.client_address,
    deliveryAgent: db.delivery_agent || '',
    deliveryAgentId: db.delivery_agent_id,
    date: db.date || new Date().toISOString(),
    deliveryDate: db.delivery_date,
    items: db.items || [],
    status: (db.status as DeliveryStatus) || 'En cours',
    signature: db.signature,
    signedAt: db.signed_at,
    signedBy: db.signed_by,
    notes: db.notes,
    returnReason: db.return_reason,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
    createdBy: db.created_by,
  };
}
