/**
 * Client Types
 *
 * Types pour la gestion des clients (Points de Vente)
 */

/**
 * Types de Points de Vente
 */
export type PVType =
  | 'Pharmacie'
  | 'Pharmacie 1'
  | 'Pharmacie 2'
  | 'Pharmacie 3'
  | 'Parapharmacie'
  | 'Parapharmacie 1'
  | 'Parapharmacie 2'
  | 'Grossiste Pharmacie'
  | 'Grossiste Parapharmacie'
  | 'Divers';

/**
 * Alias pour ClientType (utilisé dans certains composants)
 */
export type ClientType = PVType;

/**
 * Liste des types de clients
 */
export const CLIENT_TYPES: ClientType[] = [
  'Pharmacie',
  'Pharmacie 1',
  'Pharmacie 2',
  'Pharmacie 3',
  'Parapharmacie',
  'Parapharmacie 1',
  'Parapharmacie 2',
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
 */
export interface DbClient {
  id: number;
  client_code?: string;
  pv_name?: string;
  company_name?: string;
  nom_entreprise?: string;
  pv_type?: string;
  pv_status?: string;
  pv_address?: string;
  pv_quarter?: string;
  city?: string;
  ville?: string;
  address?: string;
  adresse?: string;
  zone?: string;
  brick?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  telephone?: string;
  email?: string;
  manager_name?: string;
  manager_phone?: string;
  owner_name?: string;
  contact_name?: string;
  nom_contact?: string;
  ice?: string;
  patent?: string;
  rc?: string;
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
  client_type?: string;
  segment?: string;
  payment_method?: string;
  outstanding_balance?: number;
  credit_limit?: number;
  notes?: string;
  converted_from_visit?: boolean;
  visit_id?: string;
  creation_date?: string;
  origin_visit_id?: string;
  selected_pack?: unknown;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
}

/**
 * Mapper un client DB vers un Client app
 */
export function mapDbClientToClient(db: DbClient): Client {
  return {
    id: db.id,
    clientCode: db.client_code,
    pvName: db.pv_name || db.company_name || db.nom_entreprise || '',
    pvType: db.pv_type as PVType | undefined,
    pvStatus: db.pv_status as PVStatus | undefined,
    pvAddress: db.pv_address,
    pvQuarter: db.pv_quarter,
    city: db.city || db.ville || '',
    address: db.address || db.adresse,
    zone: db.zone,
    brick: db.brick,
    location:
      db.latitude && db.longitude
        ? { lat: db.latitude, lng: db.longitude }
        : undefined,
    phone: db.phone || db.telephone,
    email: db.email,
    managerName: db.manager_name,
    managerPhone: db.manager_phone,
    ownerName: db.owner_name || db.contact_name || db.nom_contact,
    ice: db.ice,
    patent: db.patent,
    rc: db.rc,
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
    clientType: db.client_type as ClientType | undefined,
    segment: db.segment as ClientSegment | undefined,
    paymentMethod: db.payment_method as PaymentMethod | undefined,
    outstandingBalance: db.outstanding_balance,
    creditLimit: db.credit_limit,
    notes: db.notes,
    convertedFromVisit: db.converted_from_visit,
    visitId: db.visit_id,
    originVisitId: db.origin_visit_id,
    creationDate: db.creation_date || db.created_at,
    createdAt: db.created_at,
    updatedAt: db.updated_at || db.creation_date,
    createdBy: db.created_by,
  };
}

/**
 * Mapper Client app (camelCase) → DB (snake_case)
 * Nettoie les champs undefined/null/vides avant envoi.
 */
export function mapClientToDbClient(
  client: Partial<Client | NewClient>
): Record<string, unknown> {
  const clean = <T extends Record<string, unknown>>(
    obj: T
  ): Record<string, unknown> => {
    const out: Record<string, unknown> = {};
    Object.entries(obj).forEach(([k, v]) => {
      if (v === undefined || v === null) return;
      if (typeof v === 'string') {
        const t = v.trim();
        if (t.length === 0) return;
        out[k] = t;
      } else {
        out[k] = v;
      }
    });
    return out;
  };
  return clean({
    pv_name: (client as Client).pvName,
    pv_type: (client as Client).pvType,
    pv_status: (client as Client).pvStatus,
    pv_address: (client as Client).pvAddress,
    pv_quarter: (client as Client).pvQuarter,
    city: (client as Client).city,
    phone: (client as Client).phone,
    manager_name: (client as Client).managerName,
    buyer_name: (client as Client).buyerName,
    buyer_function: (client as Client).buyerFunction,
    buyer_availability: (client as Client).buyerAvailability,
    buyer_present: (client as Client).buyerPresent,
    dealer_name: (client as Client).dealerName,
    dealer_phone: (client as Client).dealerPhone,
    dealer_influence: (client as Client).dealerInfluence,
    dealer_motivation: (client as Client).dealerMotivation,
    dealer_has_contract: (client as Client).dealerHasContract,
    dealer_schedule: (client as Client).dealerSchedule,
    current_stock: (client as Client).currentStock,
    photo_taken: (client as Client).photoTaken,
    activation_type: (client as Client).activationType,
    wholesaler_name: (client as Client).wholesalerName,
    selected_pack: (client as Client).selectedPack,
    notes: (client as Client).notes,
    latitude: (client as Client).latitude,
    longitude: (client as Client).longitude,
    origin_visit_id: (client as Client).originVisitId,
  });
}
