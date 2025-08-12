
export interface GlobalNotification {
  id: string;
  type: 'new_order' | 'low_stock' | 'overdue_invoice';
  message: string;
  link: string;
  isRead: boolean;
  timestamp: number;
}

export interface TaxRate {
  id: number;
  name: string;
  rate: number; // Stored as a percentage, e.g., 20 for 20%
  isDefault: boolean;
}

export interface Product {
  id: number;
  name: string;
  price: number; // Price is now considered HT (Hors Taxes)
  stock: number; // Stock physique
  reservedStock: number; // Stock réservé dans les commandes validées
  imageUrl: string;
  category: string;
  stockThreshold?: number;
  taxRateId?: number;
  estimatedDailyConsumption?: number;
}

export type ClientType = 'Pharmacie' | 'Parapharmacie' | 'Grossiste Pharmacie' | 'Grossiste Parapharmacie';

export interface Client {
  id: number;
  name: string;
  email?: string;
  phone: string;
  type: ClientType;
  city: string;
  contactPerson?: string;
  notes?: string;
  creationDate: string;
}

export interface CartItem extends Product {
  quantity: number;
  discount: number; // Item-specific discount percentage
  taxRate: number;
  taxName: string;
}

export type OrderStatus = 'En attente' | 'Validée' | 'Livré' | 'Facturé' | 'Annulée';

export interface Order {
  id: string;
  date: string;
  client: Client;
  items: CartItem[];
  subtotal: number; // Total HT after discounts
  taxTotal: number;
  total: number; // Total TTC
  salesperson: string;
  status: OrderStatus;
  globalDiscount: number;
  deliveryNoteId?: string;
  invoiceId?: string;
  creditNoteId?: string;
}

export interface StockAdjustment {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  type: 'Ajout' | 'Retrait';
  reason: string;
  date: string;
  user: string;
}

export interface DeliveryNote {
  id: string;
  orderId: string;
  date: string;
  client: Client;
  items: CartItem[];
  subtotal: number; // Total HT after discounts
  taxTotal: number;
  total: number; // Total TTC
  status: 'En préparation' | 'Expédié' | 'Livré';
  invoiceId?: string; // Link to invoice if it has been invoiced
}

export type InvoiceStatus = 'Impayée' | 'Payée partiellement' | 'Payée';

export interface Payment {
  id: number;
  date: string;
  amount: number;
  method: string; // Changed from union to string for custom methods
}

export interface Invoice {
  id: string;
  orderIds: string[]; // Support for multiple orders/BLs
  date: string;
  dueDate: string;
  client: Client;
  items: CartItem[];
  subtotal: number; // Total HT after discounts
  taxTotal: number;
  total: number; // Total TTC
  status: InvoiceStatus;
  payments: Payment[];
}

export type CreditNoteStatus = 'Ouvert' | 'Utilisé' | 'Remboursé';

export interface CreditNote {
  id: string;
  orderId: string;
  date: string;
  client: Client;
  items: CartItem[];
  subtotal: number;
  taxTotal: number;
  total: number; // TTC value of the credit
  reason: string;
  status: CreditNoteStatus;
}

export interface FollowUp {
  id: string; // e.g., `${orderId}-${productId}-${timestamp}`
  clientId: number;
  clientName: string;
  productId: number;
  productName: string;
  salesperson: string;
  lastOrderId: string;
  lastOrderDate: string;
  lastOrderQuantity: number;
  reminderDate: string;
  status: 'En attente' | 'Contacté' | 'Injoignable' | 'Annulé';
}