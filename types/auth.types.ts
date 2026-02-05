/**
 * Auth & User Types
 *
 * Source unique de vérité pour les types d'authentification et utilisateurs
 */

/**
 * Tous les rôles utilisateur disponibles dans l'application
 *
 * @description
 * - Admin: Accès total à toutes les fonctionnalités
 * - Gérant: Gestion complète sauf gestion des utilisateurs
 * - Responsable: Responsable de secteur/équipe
 * - Commercial: Ventes, clients, commandes
 * - Délégué: Délégué commercial (visites médicales)
 * - Validateur: Validation des commandes
 * - Livreur: Livraisons et bons de livraison
 * - Reception: Réception des marchandises
 * - Logistique: Gestion du stock et logistique
 */
export type UserRole =
  | 'Admin'
  | 'Gérant'
  | 'Responsable'
  | 'Commercial'
  | 'Délégué'
  | 'Validateur'
  | 'Livreur'
  | 'Reception'
  | 'Logistique';

/**
 * Liste des rôles pour les validations et dropdowns
 */
export const USER_ROLES: UserRole[] = [
  'Admin',
  'Gérant',
  'Responsable',
  'Commercial',
  'Délégué',
  'Validateur',
  'Livreur',
  'Reception',
  'Logistique',
];

/**
 * Rôles ayant accès aux paramètres
 */
export const ADMIN_ROLES: UserRole[] = ['Admin', 'Gérant', 'Responsable'];

/**
 * Rôles commerciaux
 */
export const COMMERCIAL_ROLES: UserRole[] = ['Commercial', 'Délégué'];

/**
 * Interface utilisateur unifiée
 *
 * @property id - UUID Supabase
 * @property name - Nom complet de l'utilisateur
 * @property email - Email (optionnel dans l'interface car stocké dans auth.users)
 * @property role - Rôle de l'utilisateur
 * @property assignedCities - Villes assignées (pour Commercial/Livreur)
 * @property assignedClientTypes - Types de clients assignés
 */
export interface User {
  id: string;
  name: string;
  username?: string; // Legacy alias
  firstName?: string;
  lastName?: string;
  email?: string;
  role: UserRole;
  assignedCities?: string[];
  assignedClientTypes?: string[];
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Données de création d'utilisateur
 */
export interface CreateUserData extends Omit<
  User,
  'id' | 'createdAt' | 'updatedAt'
> {
  email: string;
  password: string;
}

/**
 * Données de mise à jour d'utilisateur
 */
export interface UpdateUserData extends Partial<Omit<User, 'id'>> {
  id: string;
}

/**
 * Profil utilisateur depuis Supabase (snake_case)
 * Structure exacte de la table Supabase 'profiles'
 */
export interface DbProfile {
  id: string; // uuid
  name?: string;
  role?: string;
  assigned_cities?: string[] | null;
  assigned_client_types?: string[] | null;
  email?: string | null;
}

/**
 * Mapper un profil DB vers un User app
 * Basé sur la structure réelle de la table Supabase 'profiles'
 */
export function mapDbProfileToUser(profile: DbProfile): User {
  return {
    id: profile.id,
    name: profile.name || '',
    email: profile.email ?? undefined,
    role: (profile.role as UserRole) || 'Commercial',
    assignedCities: profile.assigned_cities || [],
    assignedClientTypes: profile.assigned_client_types || [],
  };
}

/**
 * Mapper User app → DB (snake_case)
 * Ne garde que les colonnes valides de la table Supabase 'profiles'
 */
export function mapUserToDbProfile(
  user: Partial<User>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (user.id !== undefined) out.id = user.id;
  if (user.name !== undefined) out.name = user.name;
  if (user.role !== undefined) out.role = user.role;
  if (user.assignedCities !== undefined) out.assigned_cities = user.assignedCities;
  if (user.assignedClientTypes !== undefined) out.assigned_client_types = user.assignedClientTypes;
  if (user.email !== undefined) out.email = user.email;

  return out;
}
