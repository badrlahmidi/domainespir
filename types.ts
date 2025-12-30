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

// =====================================================
// NOUVELLE INTERFACE CLIENT (alignée avec MedicalVisit)
// =====================================================

// ✨ NOUVEAU: Types PV étendus
export type PVType = 
  | 'Pharmacie' 
  | 'Parapharmacie' 
  | 'Grossiste Pharmacie' 
  | 'Grossiste Parapharmacie' 
  | 'Divers';

export type PVStatus = 'Nouveau' | 'Actif' | 'Dormant' | 'Sans stock';
export type BuyerAvailability = 'Immédiate' | 'Occupé(e)' | 'Absent(e)';
export type DealerInfluence = 'Forte' | 'Moyenne' | 'Faible';
export type DealerMotivation = 'Chaude' | 'Tiède' | 'Froide';
export type CurrentStock = '0' | '1-5' | '5-10' | '10+';
export type ActivationType = 'Pack vendu' | 'Mise en place via grossiste' | 'Dealer obtenu';

export interface SelectedPack {
  packName: string;
  products: { id: number; name: string; quantity: number }[];
  totalValue: number;
}

// Nouvelle interface Client - Structure identique aux visites
export interface Client {
  // Identifiants
  id: number;
  creationDate: string;
  updatedAt?: string;
  originVisitId?: string; // Lien vers la visite d'origine (si créé depuis conversion)
  
  // PV Information (identique à MedicalVisit)
  pvName: string;
  pvType: PVType;
  pvStatus: PVStatus;
  pvAddress?: string;
  pvQuarter?: string;
  city?: string;
  phone?: string;

    // Gérant Information
  managerName?: string;
  managerPhone?: string;
  
  // Acheteur Information (identique à MedicalVisit)
  buyerName?: string;
  buyerFunction?: string;
  buyerAvailability?: BuyerAvailability;
  buyerPresent?: boolean;
  
  // Dealer Information (identique à MedicalVisit)
  dealerName?: string;
  dealerPhone?: string;
  dealerInfluence?: DealerInfluence;
  dealerMotivation?: DealerMotivation;
  dealerHasContract?: boolean;
  dealerSchedule?: string[];
  
  // Stock et Activation (identique à MedicalVisit)
  currentStock: CurrentStock;
  photoTaken?: boolean;
  activationType?: ActivationType;
  wholesalerName?: string;
  selectedPack?: SelectedPack;
  
  // Notes (pas d'auto-génération, uniquement saisies)
  notes?: string;
  
  // Géolocalisation (optionnel)
  latitude?: number;
  longitude?: number;
}

// ANCIEN TYPE CLIENT - Déprécié (pour compatibilité temporaire)
export type ClientType = 'Pharmacie 1' | 'Pharmacie 2' | 'Pharmacie 3' | 'Parapharmacie 1' | 'Parapharmacie 2' | 'Grossiste Pharmacie' | 'Grossiste Parapharmacie' | 'Divers';

export interface CartItem extends Product {
  quantity: number;
  discount: number;
  taxRate: number;
  taxName: string;
}

export type OrderStatus = 'En attente' | 'Validée' | 'Livré' | 'Facturé' | 'Annulée';

// =====================================================
// SYSTÈME DE PAIEMENT AMÉLIORÉ
// =====================================================

// ✨ NOUVEAU: Mode de paiement avec Traite
export type PaymentMethod = 'Espèces' | 'Virement' | 'Chèque' | 'Traite' | 'Chèque contre espèces';

// ✨ NOUVEAU: Statut d'une échéance
export type PaymentScheduleStatus = 'En attente' | 'Encaissé' | 'Rejeté' | 'Annulé';

// ✨ NOUVEAU: Interface pour les échéances de paiement (chèques et traites)
export interface PaymentSchedule {
  id: string;
  invoiceId: string;
  dueDate: string; // Date d'échéance
  amount: number; // Montant de l'échéance
  method: 'Chèque' | 'Traite'; // Méthode de paiement
  status: PaymentScheduleStatus;
  
  // Informations du chèque/traite
  checkNumber?: string; // Numéro de chèque ou traite
  bankName?: string; // Nom de la banque
  accountNumber?: string; // Numéro de compte (optionnel)
  
  // Notes et observations
  notes?: string; // Notes importantes sur l'échéance
  
  // Suivi
  encashmentDate?: string; // Date effective d'encaissement
  rejectionReason?: string; // Raison du rejet si applicable
  
  // Métadonnées
  createdAt: string;
  updatedAt?: string;
  createdBy?: string; // Utilisateur qui a créé l'échéance
}

// Types pour les notes de commande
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

// ✨ AMÉLIORÉ: Interface Payment avec support des échéances
export interface Payment {
  id: number;
  date: string;
  amount: number;
  method: PaymentMethod; // Utilise le nouveau type PaymentMethod
  
  // Informations supplémentaires pour chèques et traites
  checkNumber?: string; // Numéro de chèque ou traite
  bankName?: string; // Nom de la banque
  accountNumber?: string; // Numéro de compte (optionnel)
  
  // Lien avec l'échéancier
  scheduleId?: string; // ID de l'échéance associée si applicable
  
  // Notes
  notes?: string; // Notes sur le paiement
  
  // Métadonnées
  createdBy?: string; // Utilisateur qui a enregistré le paiement
}

// ✨ AMÉLIORÉ: Interface Invoice avec échéancier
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
  paymentSchedules?: PaymentSchedule[]; // ✨ NOUVEAU: Échéancier de paiement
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
export type DealerSchedule = 'Matin' | 'Après-midi' | 'Journée';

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

    // Gérant Information
  manager_name?: string;
  manager_phone?: string;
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