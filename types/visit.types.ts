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
  locationAccuracy?: number;
  locationCapturedAt?: string;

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
 * Structure exacte de la table Supabase 'medical_visits'
 */
export interface DbMedicalVisit {
  id?: string; // uuid
  visit_date?: string;
  delegate_name?: string;
  delegate_id?: string;
  pv_name?: string;
  pv_address?: string;
  pv_quarter?: string;
  pv_type?: string;
  pv_status?: string;
  buyer_name?: string;
  buyer_function?: string;
  buyer_present?: boolean;
  buyer_availability?: string;
  dealer_name?: string;
  dealer_phone?: string;
  dealer_schedule?: string[];
  dealer_influence?: string;
  dealer_motivation?: string;
  dealer_has_contract?: boolean;
  current_stock?: string;
  photo_taken?: boolean;
  activation_type?: string;
  wholesaler_name?: string;
  selected_pack?: unknown;
  client_id?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  converted_to_client?: boolean;
  converted_at?: string;
  city?: string;
  address?: string;
  phone?: string;
  manager_name?: string;
  manager_phone?: string;
  latitude?: number;
  longitude?: number;
  location_accuracy?: number;
  location_captured_at?: string;
}

/**
 * Mapper une visite DB vers une MedicalVisit app
 * Basé sur la structure réelle de la table Supabase 'medical_visits'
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
    city: db.city || '',
    address: db.address,
    phone: db.phone,
    latitude: db.latitude,
    longitude: db.longitude,
    locationAccuracy: db.location_accuracy,
    locationCapturedAt: db.location_captured_at,
    managerName: db.manager_name,
    managerPhone: db.manager_phone,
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
    convertedToClient: db.converted_to_client,
    convertedAt: db.converted_at,
    clientId: db.client_id,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

/**
 * Mapper MedicalVisit app → DB (snake_case)
 * Ne garde que les colonnes valides de la table Supabase 'medical_visits'
 */
export function mapVisitToDbVisit(
  visit: Partial<MedicalVisit>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (visit.id !== undefined) out.id = visit.id;
  if (visit.visitDate !== undefined) out.visit_date = visit.visitDate;
  if (visit.delegateName !== undefined) out.delegate_name = visit.delegateName;
  if (visit.delegateId !== undefined) out.delegate_id = visit.delegateId;
  if (visit.pvName !== undefined) out.pv_name = visit.pvName;
  if (visit.pvAddress !== undefined) out.pv_address = visit.pvAddress;
  if (visit.pvQuarter !== undefined) out.pv_quarter = visit.pvQuarter;
  if (visit.pvType !== undefined) out.pv_type = visit.pvType;
  if (visit.pvStatus !== undefined) out.pv_status = visit.pvStatus;
  if (visit.buyerName !== undefined) out.buyer_name = visit.buyerName;
  if (visit.buyerFunction !== undefined) out.buyer_function = visit.buyerFunction;
  if (visit.buyerPresent !== undefined) out.buyer_present = visit.buyerPresent;
  if (visit.buyerAvailability !== undefined) out.buyer_availability = visit.buyerAvailability;
  if (visit.dealerName !== undefined) out.dealer_name = visit.dealerName;
  if (visit.dealerPhone !== undefined) out.dealer_phone = visit.dealerPhone;
  if (visit.dealerSchedule !== undefined) out.dealer_schedule = visit.dealerSchedule;
  if (visit.dealerInfluence !== undefined) out.dealer_influence = visit.dealerInfluence;
  if (visit.dealerMotivation !== undefined) out.dealer_motivation = visit.dealerMotivation;
  if (visit.dealerHasContract !== undefined) out.dealer_has_contract = visit.dealerHasContract;
  if (visit.currentStock !== undefined) out.current_stock = visit.currentStock;
  if (visit.photoTaken !== undefined) out.photo_taken = visit.photoTaken;
  if (visit.activationType !== undefined) out.activation_type = visit.activationType;
  if (visit.wholesalerName !== undefined) out.wholesaler_name = visit.wholesalerName;
  if (visit.selectedPack !== undefined) out.selected_pack = visit.selectedPack;
  if (visit.clientId !== undefined) out.client_id = visit.clientId;
  if (visit.notes !== undefined) out.notes = visit.notes;
  if (visit.convertedToClient !== undefined) out.converted_to_client = visit.convertedToClient;
  if (visit.convertedAt !== undefined) out.converted_at = visit.convertedAt;
  if (visit.city !== undefined) out.city = visit.city;
  if (visit.address !== undefined) out.address = visit.address;
  if (visit.phone !== undefined) out.phone = visit.phone;
  if (visit.managerName !== undefined) out.manager_name = visit.managerName;
  if (visit.managerPhone !== undefined) out.manager_phone = visit.managerPhone;
  if (visit.latitude !== undefined) out.latitude = visit.latitude;
  if (visit.longitude !== undefined) out.longitude = visit.longitude;
  if (visit.locationAccuracy !== undefined)
    out.location_accuracy = visit.locationAccuracy;
  if (visit.locationCapturedAt !== undefined)
    out.location_captured_at = visit.locationCapturedAt;

  return out;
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
