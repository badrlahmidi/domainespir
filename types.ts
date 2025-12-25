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
export type PVStatus = 'Nouveau' | 'Actif' | 'Dormant' | 'Sans stock';
export type BuyerAvailability = 'Immédiate' | 'Occupé(e)' | 'Absent(e)';
export type DealerSchedule = 'Matin' | 'Après-midi' | 'Journée';
export type DealerInfluence = 'Forte' | 'Moyenne' | 'Faible';
export type DealerMotivation = 'Chaude' | 'Tiède' | 'Froide';
export type CurrentStock = '0' | '1-5' | '5-10' | '10+';
export type ActivationType = 'Pack vendu' | 'Mise en place via grossiste' | 'Dealer obtenu';

export interface SelectedPack {
  packName: string;
  products: { id: number; name: string; quantity: number }[];
  totalValue: number;
}

export interface MedicalVisit {
  id: string;
  visit_date: string;
  delegate_id: string; // UUID du profil du délégué
  delegate_name?: string; // Nom du délégué (pour affichage)
  pv_name: string; // Nom de la pharmacie/parapharmacie
  pv_address?: string;
  pv_quarter?: string;
  pv_type: PVType;
  pv_status: PVStatus;
  city?: string; // Ville
  address?: string; // Adresse complète
  phone?: string; // Téléphone
  buyer_name?: string;
  buyer_function?: string;
  buyer_present?: boolean;
  buyer_availability?: BuyerAvailability;
  dealer_name?: string;
  dealer_phone?: string;
  dealer_schedule?: DealerSchedule[];
  dealer_influence?: DealerInfluence;
  dealer_motivation?: DealerMotivation;
  dealer_has_contract?: boolean;
  current_stock: CurrentStock;
  photo_taken?: boolean;
  activation_type?: ActivationType;
  wholesaler_name?: string;
  selected_pack?: SelectedPack;
  notes?: string;
  // Champs de conversion en client
  converted_to_client?: boolean;
  converted_at?: string;
  client_id?: number;
  created_at?: string;
  updated_at?: string;
}

// Types pour les rôles utilisateurs
export type UserRole = 'Admin' | 'Responsable' | 'Commercial' | 'Délégué' | 'Gérant' | 'Reception' | 'Logistique';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
  assigned_cities?: string[];
  assigned_client_types?: ClientType[];
}
