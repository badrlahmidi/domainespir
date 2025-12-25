// Types for Medical Visits - Pharmacy Visit Management

export interface MedicalVisit {
  id?: string;
  visit_date: string;
  delegate_name: string;
  
  // Pharmacy Information (Point de Vente)
  pv_name: string;  // Nom de la pharmacie
  pv_type?: string;
  pv_status?: string;
  
  // Location Information
  city: string;     // Ville
  address?: string; // Adresse complète
  phone?: string;   // Téléphone
  latitude?: number;
  longitude?: number;
  
  // Decision Makers
  buyer_name?: string;        // Acheteur/Décideur
  buyer_present?: boolean;
  buyer_availability?: string;
  
  // Counter Staff (Dealer/Vendeur comptoir)
  dealer_name?: string;       // Dealer/Vendeur comptoir
  dealer_has_contract?: boolean;
  dealer_influence?: string;
  dealer_motivation?: string;
  dealer_schedule?: string[];
  
  // Visit Details
  specialty?: string;
  notes?: string;
  current_stock?: string;
  selected_pack?: string | null;
  activation_type?: string;
  photo_taken?: boolean;
  
  // Conversion to Client
  converted_to_client?: boolean;
  converted_at?: string;
  client_id?: string;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
}

// For form handling with camelCase
export interface MedicalVisitForm {
  delegateName: string;
  pvName: string;
  pvType?: string;
  pvStatus?: string;
  city: string;
  address?: string;
  phone?: string;
  buyerName?: string;
  buyerAvailability?: string;
  dealerName?: string;
  dealerInfluence?: string;
  dealerMotivation?: string;
  currentStock?: string;
  activationType?: string;
  notes?: string;
}
