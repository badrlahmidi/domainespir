/**
 * Client Types
 *
 * Types pour la gestion des clients (Points de Vente)
 */

/**
 * Types de Points de Vente (5 types officiels)
 */
export type PVType =
  | 'Pharmacie'
  | 'Parapharmacie'
  | 'Grossiste Pharmacie'
  | 'Grossiste Parapharmacie'
  | 'Divers';

/**
 * Alias pour ClientType (utilisé dans certains composants)
 */
export type ClientType = PVType;

/**
 * Liste des types de clients (5 types officiels)
 */
export const CLIENT_TYPES: ClientType[] = [
  'Pharmacie',
  'Parapharmacie',
  'Grossiste Pharmacie',
  'Grossiste Parapharmacie',
  'Divers',
];

/**
 * Statut du Point de Vente
 */
export type PVStatus = 'Nouveau' | 'Actif' | 'Dormant' | 'Sans stock';

export const PV_STATUSES: PVStatus[] = [
  'Nouveau',
  'Actif',
  'Dormant',
  'Sans stock',
];

/**
 * Disponibilité de l'acheteur
 */
export type BuyerAvailability = 'Immédiate' | 'Occupé(e)' | 'Absent(e)';

export const BUYER_AVAILABILITIES: BuyerAvailability[] = [
  'Immédiate',
  'Occupé(e)',
  'Absent(e)',
];

/**
 * Influence du dealer/vendeur
 */
export type DealerInfluence = 'Forte' | 'Moyenne' | 'Faible';

export const DEALER_INFLUENCES: DealerInfluence[] = [
  'Forte',
  'Moyenne',
  'Faible',
];

/**
 * Motivation du dealer/vendeur
 */
export type DealerMotivation = 'Chaude' | 'Tiède' | 'Froide';

export const DEALER_MOTIVATIONS: DealerMotivation[] = [
  'Chaude',
  'Tiède',
  'Froide',
];

/**
 * Niveau de stock actuel
 */
export type CurrentStock = '0' | '1-5' | '5-10' | '10+';

export const CURRENT_STOCKS: CurrentStock[] = ['0', '1-5', '5-10', '10+'];

/**
 * Type d'activation
 */
export type ActivationType =
  | 'Pack vendu'
  | 'Mise en place via grossiste'
  | 'Dealer obtenu';

export const ACTIVATION_TYPES: ActivationType[] = [
  'Pack vendu',
  'Mise en place via grossiste',
  'Dealer obtenu',
];

/**
 * Segment client
 */
export type ClientSegment = 'A' | 'B' | 'C';

export const CLIENT_SEGMENTS: ClientSegment[] = ['A', 'B', 'C'];

/**
 * Mode de paiement
 */
export type PaymentMethod =
  | 'Chèque'
  | 'Espèce'
  | 'Espèces'
  | 'Virement'
  | 'LCN'
  | 'Carte bancaire'
  | 'Traite'
  | 'Chèque contre espèces'
  | 'Espèces contre chèque';

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Chèque',
  'Espèce',
  'Espèces',
  'Virement',
  'LCN',
  'Carte bancaire',
  'Traite',
  'Chèque contre espèces',
  'Espèces contre chèque',
];

/**
 * Interface Client (Point de Vente)
 */
export interface Client {
  id: number;
  clientCode?: string;

  // Informations Point de Vente
  pvName: string;
  name?: string; // Alias pour compatibilité
  pvType?: PVType;
  pvStatus?: PVStatus;
  pvAddress?: string;
  pvQuarter?: string;
  type?: PVType; // Alias pour compatibilité

  // Localisation
  city: string;
  address?: string;
  zone?: string;
  brick?: string;
  location?: { lat: number; lng: number };
  latitude?: number;
  longitude?: number;

  // Contact
  phone?: string;
  email?: string;

  // Gérant
  managerName?: string;
  managerPhone?: string;
  ownerName?: string;

  // Informations légales
  ice?: string;
  patent?: string;
  rc?: string;

  // Acheteur
  buyerName?: string;
  buyerFunction?: string;
  buyerAvailability?: BuyerAvailability;
  buyerPresent?: boolean;

  // Dealer/Vendeur
  dealerName?: string;
  dealerPhone?: string;
  dealerInfluence?: DealerInfluence;
  dealerMotivation?: DealerMotivation;
  dealerHasContract?: boolean;
  dealerSchedule?: string[];
  dealerContractInfo?: string;

  // Stock et Activation
  currentStock?: CurrentStock;
  photoTaken?: boolean;
  activationType?: ActivationType;
  wholesalerName?: string;
  selectedPack?: string | object | null;

  // Classification
  clientType?: ClientType;
  segment?: ClientSegment;

  // Financier
  paymentMethod?: PaymentMethod;
  outstandingBalance?: number;
  creditLimit?: number;

  // Notes
  notes?: string;
  nom_prenom?: string; // Legacy field

  // Conversion depuis visite
  convertedFromVisit?: boolean;
  visitId?: string;
  originVisitId?: string;

  // Metadata
  createdAt?: string;
  creationDate?: string; // Legacy alias
  updatedAt?: string;
  createdBy?: string;
}

/**
 * Nouveau client (pour création)
 */
export interface NewClient extends Partial<Omit<Client, 'id'>> {
  id?: number;
  pvName: string;
  city: string;
}

/**
 * Client depuis la base de données (snake_case)
 * Structure exacte de la table Supabase 'clients'
 */
export interface DbClient {
  id: number;
  creation_date?: string;
  updated_at?: string;
  origin_visit_id?: string;
  pv_name?: string;
  pv_type?: string;
  pv_status?: string;
  pv_address?: string;
  pv_quarter?: string;
  city?: string;
  phone?: string;
  buyer_name?: string;
  buyer_function?: string;
  buyer_availability?: string;
  buyer_present?: boolean;
  dealer_name?: string;
  dealer_phone?: string;
  dealer_influence?: string;
  dealer_motivation?: string;
  dealer_has_contract?: boolean;
  dealer_schedule?: string[];
  current_stock?: string;
  photo_taken?: boolean;
  activation_type?: string;
  wholesaler_name?: string;
  selected_pack?: unknown;
  notes?: string;
  latitude?: number;
  longitude?: number;
  manager_name?: string;
  manager_phone?: string;
}

/**
 * Mapper un client DB vers un Client app
 * Basé sur la structure réelle de la table Supabase 'clients'
 */
export function mapDbClientToClient(db: DbClient): Client {
  return {
    id: db.id,
    pvName: db.pv_name || '',
    pvType: db.pv_type as PVType | undefined,
    pvStatus: db.pv_status as PVStatus | undefined,
    pvAddress: db.pv_address,
    pvQuarter: db.pv_quarter,
    city: db.city || '',
    phone: db.phone,
    latitude: db.latitude,
    longitude: db.longitude,
    location:
      db.latitude && db.longitude
        ? { lat: db.latitude, lng: db.longitude }
        : undefined,
    managerName: db.manager_name,
    managerPhone: db.manager_phone,
    buyerName: db.buyer_name,
    buyerFunction: db.buyer_function,
    buyerAvailability: db.buyer_availability as BuyerAvailability | undefined,
    buyerPresent: db.buyer_present,
    dealerName: db.dealer_name,
    dealerPhone: db.dealer_phone,
    dealerInfluence: db.dealer_influence as DealerInfluence | undefined,
    dealerMotivation: db.dealer_motivation as DealerMotivation | undefined,
    dealerHasContract: db.dealer_has_contract,
    dealerSchedule: db.dealer_schedule,
    currentStock: db.current_stock as CurrentStock | undefined,
    photoTaken: db.photo_taken,
    activationType: db.activation_type as ActivationType | undefined,
    wholesalerName: db.wholesaler_name,
    selectedPack: db.selected_pack,
    notes: db.notes,
    originVisitId: db.origin_visit_id,
    creationDate: db.creation_date,
    createdAt: db.creation_date,
    updatedAt: db.updated_at,
  };
}

/**
 * Mapper Client app (camelCase) → DB (snake_case)
 * Ne garde que les colonnes valides de la table Supabase 'clients'
 */
export function mapClientToDbClient(
  client: Partial<Client | NewClient>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const c = client as Client;

  // Colonnes de la table clients
  if (c.pvName !== undefined) out.pv_name = c.pvName;
  if (c.pvType !== undefined) out.pv_type = c.pvType;
  if (c.pvStatus !== undefined) out.pv_status = c.pvStatus;
  if (c.pvAddress !== undefined) out.pv_address = c.pvAddress;
  if (c.pvQuarter !== undefined) out.pv_quarter = c.pvQuarter;
  if (c.city !== undefined) out.city = c.city;
  if (c.phone !== undefined) out.phone = c.phone;
  if (c.buyerName !== undefined) out.buyer_name = c.buyerName;
  if (c.buyerFunction !== undefined) out.buyer_function = c.buyerFunction;
  if (c.buyerAvailability !== undefined) out.buyer_availability = c.buyerAvailability;
  if (c.buyerPresent !== undefined) out.buyer_present = c.buyerPresent;
  if (c.dealerName !== undefined) out.dealer_name = c.dealerName;
  if (c.dealerPhone !== undefined) out.dealer_phone = c.dealerPhone;
  if (c.dealerInfluence !== undefined) out.dealer_influence = c.dealerInfluence;
  if (c.dealerMotivation !== undefined) out.dealer_motivation = c.dealerMotivation;
  if (c.dealerHasContract !== undefined) out.dealer_has_contract = c.dealerHasContract;
  if (c.dealerSchedule !== undefined) out.dealer_schedule = c.dealerSchedule;
  if (c.currentStock !== undefined) out.current_stock = c.currentStock;
  if (c.photoTaken !== undefined) out.photo_taken = c.photoTaken;
  if (c.activationType !== undefined) out.activation_type = c.activationType;
  if (c.wholesalerName !== undefined) out.wholesaler_name = c.wholesalerName;
  if (c.selectedPack !== undefined) out.selected_pack = c.selectedPack;
  if (c.notes !== undefined) out.notes = c.notes;
  if (c.latitude !== undefined) out.latitude = c.latitude;
  if (c.longitude !== undefined) out.longitude = c.longitude;
  if (c.managerName !== undefined) out.manager_name = c.managerName;
  if (c.managerPhone !== undefined) out.manager_phone = c.managerPhone;
  if (c.originVisitId !== undefined) out.origin_visit_id = c.originVisitId;

  return out;
}
