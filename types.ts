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
  rate: number;
  isDefault: boolean;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  reservedStock: number;
  imageUrl: string;
  category: string;
  stockThreshold?: number;
  taxRateId?: number;
  estimatedDailyConsumption?: number;
}

// Updated client types: split Pharmacie into Pharmacie 1, 2, 3 and Parapharmacie into 1, 2
export type ClientType = 'Pharmacie 1' | 'Pharmacie 2' | 'Pharmacie 3' | 'Parapharmacie 1' | 'Parapharmacie 2' | 'Grossiste Pharmacie' | 'Grossiste Parapharmacie' | 'Divers';

export interface Client {
  id: number;
  name: string;
  email?: string;
  phone: string;
  address: string;
  type: ClientType;
  city: string;
  latitude?: number;
  longitude?: number;
  contactPerson?: string;
  notes?: string;
  creationDate: string;
  managerName?: string;
  managerPhone?: string;
  buyer1Name?: string;
  buyer1Phone?: string;
  buyer2Name?: string;
  buyer2Phone?: string;
}

export interface CartItem extends Product {
  quantity: number;
  discount: number;
  taxRate: number;
  taxName: string;
}

export type OrderStatus = 'En attente' | 'Validée' | 'Livré' | 'Facturé' | 'Annulée';

// Types pour les notes de commande
export type PaymentMethod = 'Espèces' | 'Virement' | 'Chèque' | 'Chèque contre espèces';

export interface OrderNote {
  paymentMethods: PaymentMethod[];
  desiredDeliveryDate?: string;
  additionalNotes: string;
}

export interface Order {
  id: string;
  date: string;
  client: Client;
  items: CartItem[];
  subtotal: number;
  taxTotal: number;
  total: number;
  salesperson: string;
  status: OrderStatus;
  globalDiscount: number;
  deliveryNoteId?: string;
  invoiceId?: string;
  creditNoteId?: string;
  orderNote?: OrderNote;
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
  subtotal: number;
  taxTotal: number;
  total: number;
  status: 'En préparation' | 'Expédié' | 'Livré';
  invoiceId?: string;
}

export type InvoiceStatus = 'Impayée' | 'Payée partiellement' | 'Payée';

export interface Payment {
  id: number;
  date: string;
  amount: number;
  method: string;
}

export interface Invoice {
  id: string;
  orderIds: string[];
  date: string;
  dueDate: string;
  client: Client;
  items: CartItem[];
  subtotal: number;
  taxTotal: number;
  total: number;
  status: InvoiceStatus;
  payments: Payment[];
  deliveryNoteId?: string;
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
  total: number;
  reason: string;
  status: CreditNoteStatus;
}

export interface FollowUp {
  id: string;
  client_id: number;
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

// Types pour Visites Médicales des Délégués
export type PVType = 'Pharmacie' | 'Parapharmacie';
export type pv_status = 'Nouveau' | 'Actif' | 'Dormant' | 'Sans stock';
export type buyer_availability = 'Immédiate' | 'Occupé(e)' | 'Absent(e)';
export type dealer_schedule = 'Matin' | 'Après-midi' | 'Journée';
export type dealer_influence = 'Forte' | 'Moyenne' | 'Faible';
export type dealer_motivation = 'Chaude' | 'Tiède' | 'Froide';
export type current_stock = '0' | '1-5' | '5-10' | '10+';
export type activation_type = 'Pack vendu' | 'Mise en place via grossiste' | 'Dealer obtenu';

export interface selected_pack {
  packName: string;
  products: { id: number; name: string; quantity: number }[];
  totalValue: number;
}

export interface MedicalVisit {
  id?: string;
  visit_date?: string;
  delegate_name: string;
  pv_name: string;
  pv_address?: string;
  pv_quarter?: string;
  pv_type: PVType;
  pv_status: pv_status;
  buyer_name?: string;
  buyer_function?: string;
  buyer_present?: boolean;
  buyer_availability?: buyer_availability;
  dealer_name?: string;
  dealer_schedule?: dealer_schedule[];
  dealer_influence?: dealer_influence;
  dealer_motivation?: dealer_motivation;
  dealer_has_contract?: boolean;
  current_stock: current_stock;
  photo_taken?: boolean;
  activation_type?: activation_type;
  wholesaler_name?: string;
  selected_pack?: selected_pack;
  client_id?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface MedicalVisit {
    id: string;
    delegate_name: string;
    pv_name: string;
    pv_address?: string;
    pv_phone?: string;
    pv_city?: string;
    dealer_name?: string;
    dealer_phone?: string;
    notes?: string;
    created_at: string;
  }
