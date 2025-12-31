export type UserRole = 'Admin' | 'Commercial' | 'Livreur' | 'Validateur' | 'Délégué';

export interface User {
  id: string;
  username: string;
  email: string; // Ajouté pour Supabase Auth
  role: UserRole;
  assignedCities?: string[]; // Villes assignées au commercial/livreur
  assignedClientTypes?: string[]; // Types de clients assignés (Pharmacie, Grossiste, etc.)
}

export interface Client {
  id: string;
  pvName: string; // Nom du Point de Vente
  ownerName: string; // Nom du Propriétaire
  phone: string;
  city: string;
  address: string;
  ice?: string; // Identifiant Commun de l'Entreprise
  patent?: string; // Patente
  rc?: string; // Registre de Commerce
  clientType: 'Pharmacie' | 'Parapharmacie' | 'Grossiste' | 'Autre';
  segment?: 'A' | 'B' | 'C'; // Segmentation client
  zone?: string; // Zone géographique
  brick?: string; // Brick (sous-zone)
  location?: { lat: number; lng: number }; // Coordonnées GPS
  paymentMethod?: 'Chèque' | 'Espèce' | 'Virement' | 'LCN'; // Mode de paiement préféré
  outstandingBalance: number; // Solde dû (crédit)
}

export interface Product {
  id: string;
  reference: string;
  name: string;
  description: string;
  category: string;
  unit: string; // Unité (boîte, flacon, etc.)
  pph: number; // Prix Pharmacie (HT)
  ppv: number; // Prix Public de Vente
  minStock: number; // Seuil d'alerte
  stock: number; // Stock actuel
  expiryDate?: string; // Date de péremption (optionnel pour l'instant)
  image?: string; // URL de l'image
  suppliers?: string[]; // Liste des fournisseurs
}

export interface CartItem extends Product {
  quantity: number;
  discount: number; // Remise en %
}

export interface Order {
  id: string;
  clientId: string;
  clientName: string;
  salesperson: string; // Nom du commercial
  date: string;
  status: 'Brouillon' | 'Validée' | 'Expédiée' | 'Livrée' | 'Annulée';
  items: CartItem[];
  totalHT: number;
  totalTTC: number;
  notes?: string;
  deliveryDate?: string; // Date de livraison prévue
  deliveryAddress?: string; // Adresse de livraison (si différente)
  paymentStatus: 'Non payé' | 'Partiellement payé' | 'Payé';
  paymentMethod?: string; // Méthode de paiement utilisée
}

// --- NOUVEAUX TYPES POUR LA GESTION DE STOCK ---

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'Entrée' | 'Sortie' | 'Ajustement' | 'Retour';
  quantity: number;
  date: string;
  reason?: string; // Motif (ex: Commande #123, Perte, Inventaire)
  performedBy: string; // Utilisateur ayant fait l'action
}

export interface Category {
  id: string;
  name: string;
}

// --- NOUVEAUX TYPES POUR LA LIVRAISON (BL) ---

export interface DeliveryNote {
  id: string;
  orderId: string; // Lien vers la commande
  clientName: string;
  date: string;
  deliveryAgent: string; // Nom du livreur
  status: 'En cours' | 'Livré' | 'Retourné';
  items: CartItem[]; // Articles livrés (peuvent différer de la commande si partiel)
  signature?: string; // URL ou base64 de la signature client
}

// --- NOUVEAUX TYPES POUR LA FACTURATION ---

export interface Invoice {
  id: string;
  orderIds: string[]; // Une facture peut regrouper plusieurs commandes/BL
  client: {
    id: string;
    pvName: string;
    ice?: string;
    address?: string;
  };
  date: string;
  dueDate: string; // Date d'échéance
  items: CartItem[];
  subtotal: number;
  taxAmount: number; // Montant TVA
  total: number;
  status: 'Non payée' | 'Partiellement payée' | 'Payée' | 'En retard';
  payments: Payment[]; // Historique des paiements liés
}

export interface Payment {
  id: string;
  invoiceId: string;
  date: string;
  amount: number;
  method: 'Espèce' | 'Chèque' | 'Virement' | 'LCN';
  reference?: string; // Numéro de chèque, virement...
  checkDate?: string; // Date d'encaissement prévue pour chèque/LCN
  status: 'En attente' | 'Encaissé' | 'Rejeté'; // Statut du paiement (surtout pour chèques)
}

export interface CreditNote {
  id: string;
  originalInvoiceId?: string; // Facture d'origine (optionnel)
  clientId: string;
  clientName: string;
  date: string;
  items: CartItem[]; // Articles retournés
  total: number;
  reason: string;
  status: 'Brouillon' | 'Validé' | 'Utilisé'; // Utilisé si déduit d'une prochaine facture
}

// --- NOUVEAUX TYPES POUR LES VISITES MÉDICALES (DPD) ---

export interface MedicalVisit {
  id: string;
  clientId: string; // Médecin ou Pharmacie visitée
  clientName: string;
  visitorName: string; // Délégué médical
  date: string;
  type: 'Prospection' | 'Suivi' | 'Commande' | 'Recouvrement';
  feedback: string; // Compte rendu de la visite
  samplesGiven?: string[]; // Échantillons remis
  nextVisitDate?: string; // Date prochaine visite
  location?: { lat: number; lng: number }; // Géolocalisation visite
  photoUrl?: string; // Photo prise sur place (preuve de visite)
}