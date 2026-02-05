/**
 * Visit Types
 *
 * Types pour la gestion des visites médicales / commerciales
 */

import type {
  PVType,
  PVStatus,
  BuyerAvailability,
  DealerInfluence,
  DealerMotivation,
  CurrentStock,
  ActivationType,
} from './client.types';

/**
 * Visite médicale / commerciale
 * Supporte à la fois camelCase et snake_case pour compatibilité
 */
export interface MedicalVisit {
  id?: string;

  // Délégué
  delegateId?: string;
  delegateName: string;
  delegate_id?: string;
  delegate_name?: string;

  // Date
  visitDate: string;
  visit_date?: string;

  // Point de Vente - camelCase
  pvName: string;
  pvType?: PVType;
  pvStatus?: PVStatus;
  pvAddress?: string;
  pvQuarter?: string;
  pvPhone?: string;

  // Point de Vente - snake_case (legacy)
  pv_name?: string;
  pv_type?: string;
  pv_status?: string;
  pv_address?: string;
  pv_quarter?: string;

  // Localisation
  city: string;
  address?: string;
  phone?: string;
  latitude?: number;
  longitude?: number;

  // Gérant
  managerName?: string;
  managerPhone?: string;
  manager_name?: string;
  manager_phone?: string;

  // Acheteur/Décideur - camelCase
  buyerName?: string;
  buyerFunction?: string;
  buyerPresent?: boolean;
  buyerAvailability?: BuyerAvailability;

  // Acheteur/Décideur - snake_case (legacy)
  buyer_name?: string;
  buyer_function?: string;
  buyer_present?: boolean;
  buyer_availability?: string;

  // Dealer/Vendeur comptoir - camelCase
  dealerName?: string;
  dealerPhone?: string;
  dealerHasContract?: boolean;
  dealerInfluence?: DealerInfluence;
  dealerMotivation?: DealerMotivation;
  dealerSchedule?: string[];

  // Dealer/Vendeur comptoir - snake_case (legacy)
  dealer_name?: string;
  dealer_phone?: string;
  dealer_has_contract?: boolean;
  dealer_influence?: string;
  dealer_motivation?: string;
  dealer_schedule?: string[];

  // Stock et Activation - camelCase
  currentStock?: CurrentStock;
  photoTaken?: boolean;
  activationType?: ActivationType;
  wholesalerName?: string;
  selectedPack?: string | object | null;

  // Stock et Activation - snake_case (legacy)
  current_stock?: string;
  photo_taken?: boolean;
  activation_type?: string;
  wholesaler_name?: string;
  selected_pack?: any;

  // Notes
  notes?: string;
  specialty?: string;

  // Conversion en client
  isConverted?: boolean;
  convertedToClient?: boolean;
  convertedAt?: string;
  convertedBy?: string;
  clientId?: string | number;
  converted_to_client?: boolean;
  converted_at?: string;
  client_id?: number;

  // Metadata
  createdAt?: string;
  updatedAt?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Formulaire de visite (camelCase pour le frontend)
 */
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

/**
 * Visite depuis la base de données (snake_case)
 */
export interface DbMedicalVisit {
  id?: string;
  delegate_id?: string;
  delegate_name?: string;
  visit_date?: string;
  pv_name?: string;
  pv_type?: string;
  pv_status?: string;
  pv_address?: string;
  pv_quarter?: string;
  pv_phone?: string;
  pv_city?: string;
  city?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  buyer_name?: string;
  buyer_function?: string;
  buyer_present?: boolean;
  buyer_availability?: string;
  dealer_name?: string;
  dealer_phone?: string;
  dealer_has_contract?: boolean;
  dealer_influence?: string;
  dealer_motivation?: string;
  dealer_schedule?: string[];
  current_stock?: string;
  photo_taken?: boolean;
  activation_type?: string;
  wholesaler_name?: string;
  selected_pack?: any;
  notes?: string;
  specialty?: string;
  is_converted?: boolean;
  converted_at?: string;
  converted_by?: string;
  client_id?: number;
  created_at?: string;
  updated_at?: string;
}

/**
 * Mapper une visite DB vers une MedicalVisit app
 */
export function mapDbVisitToVisit(db: DbMedicalVisit): MedicalVisit {
  return {
    id: db.id,
    delegateId: db.delegate_id,
    delegateName: db.delegate_name || '',
    visitDate: db.visit_date || new Date().toISOString(),
    pvName: db.pv_name || '',
    pvType: db.pv_type as PVType | undefined,
    pvStatus: db.pv_status as PVStatus | undefined,
    pvAddress: db.pv_address,
    pvQuarter: db.pv_quarter,
    pvPhone: db.pv_phone,
    city: db.pv_city || db.city || '',
    address: db.address,
    latitude: db.latitude,
    longitude: db.longitude,
    buyerName: db.buyer_name,
    buyerFunction: db.buyer_function,
    buyerPresent: db.buyer_present,
    buyerAvailability: db.buyer_availability as BuyerAvailability | undefined,
    dealerName: db.dealer_name,
    dealerPhone: db.dealer_phone,
    dealerHasContract: db.dealer_has_contract,
    dealerInfluence: db.dealer_influence as DealerInfluence | undefined,
    dealerMotivation: db.dealer_motivation as DealerMotivation | undefined,
    dealerSchedule: db.dealer_schedule,
    currentStock: db.current_stock as CurrentStock | undefined,
    photoTaken: db.photo_taken,
    activationType: db.activation_type as ActivationType | undefined,
    wholesalerName: db.wholesaler_name,
    selectedPack: db.selected_pack,
    notes: db.notes,
    specialty: db.specialty,
    isConverted: db.is_converted,
    convertedAt: db.converted_at,
    convertedBy: db.converted_by,
    clientId: db.client_id,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

/**
 * Historique de conversion
 */
export interface VisitConversionHistory {
  id: string;
  visitId: string;
  clientId: number;
  convertedBy: string;
  convertedAt: string;
  notes?: string;
}
