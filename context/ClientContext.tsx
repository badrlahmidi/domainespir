import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Client } from '../types';
import { supabase } from '../supabaseClient';
import { useNotification } from './NotificationContext';
import { useAuth } from './AuthContext';

export type NewClient = Omit<Client, 'id' | 'creationDate'>;

export interface ClientListParams {
  page: number;
  pageSize: number;
  search?: string;
  city?: string;
  pvType?: 'Pharmacie' | 'Parapharmacie' | 'all';
  pvStatus?: 'Nouveau' | 'Actif' | 'Dormant' | 'Sans stock' | 'all';
}

interface ClientContextType {
  clients: Client[]; 
  loading: boolean;
  getClientById: (id: number) => Client | undefined;
  addClient: (client: NewClient) => Promise<void>;
  updateClient: (updatedClient: Client) => Promise<void>;
  deleteClient: (id: number) => Promise<void>;
  importClients: (newClients: NewClient[]) => Promise<void>;
  listClients: (params: ClientListParams) => Promise<{ rows: Client[]; total: number }>; 
  refreshClients: () => Promise<void>;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

/**
 * Nettoie l'objet avant envoi à la base de données
 */
const clean = <T extends Record<string, any>>(obj: T) => {
  const out: Record<string, any> = {};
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

/**
 * ✅ MAPPING: Base de données (snake_case) → Application (camelCase)
 */
const mapDbClientToAppClient = (c: any): Client => ({
  // Identifiants
  id: c.id,
  creationDate: c.creation_date,
  updatedAt: c.updated_at || undefined,
  originVisitId: c.origin_visit_id || undefined,
  
  // PV Information
  pvName: c.pv_name,
  pvType: c.pv_type,
  pvStatus: c.pv_status,
  pvAddress: c.pv_address || undefined,
  pvQuarter: c.pv_quarter || undefined,
  city: c.city || undefined,
  phone: c.phone || undefined,

  // Gérant Information ✨ (NOUVEAU)
  managerName: c.manager_name || undefined,

  
  // Acheteur
  buyerName: c.buyer_name || undefined,
  buyerFunction: c.buyer_function || undefined,
  buyerAvailability: c.buyer_availability || undefined,
  buyerPresent: c.buyer_present || false,
  
  // Dealer
  dealerName: c.dealer_name || undefined,
  dealerPhone: c.dealer_phone || undefined,
  dealerInfluence: c.dealer_influence || undefined,
  dealerMotivation: c.dealer_motivation || undefined,
  dealerHasContract: c.dealer_has_contract || false,
  dealerSchedule: c.dealer_schedule || [],
  
  // Stock et Activation
  currentStock: c.current_stock,
  photoTaken: c.photo_taken || false,
  activationType: c.activation_type || undefined,
  wholesalerName: c.wholesaler_name || undefined,
  selectedPack: c.selected_pack || undefined,
  
  // Notes
  notes: c.notes || undefined,
  
  // Géolocalisation
  latitude: c.latitude || undefined,
  longitude: c.longitude || undefined,
});

/**
 * ✅ MAPPING: Application (camelCase) → Base de données (snake_case)
 */
const mapAppClientToDbClient = (client: Partial<NewClient | Client>) => clean({
  // PV Information
  pv_name: client.pvName,
  pv_type: client.pvType,
  pv_status: client.pvStatus,
  pv_address: client.pvAddress,
  pv_quarter: client.pvQuarter,
  city: client.city,
  phone: client.phone,

  // Gérant Information ✨ (NOUVEAU)
  manager_name: client.managerName,
  
  // Acheteur
  buyer_name: client.buyerName,
  buyer_function: client.buyerFunction,
  buyer_availability: client.buyerAvailability,
  buyer_present: client.buyerPresent,
  
  // Dealer
  dealer_name: client.dealerName,
  dealer_phone: client.dealerPhone,
  dealer_influence: client.dealerInfluence,
  dealer_motivation: client.dealerMotivation,
  dealer_has_contract: client.dealerHasContract,
  dealer_schedule: client.dealerSchedule,
  
  // Stock et Activation
  current_stock: client.currentStock,
  photo_taken: client.photoTaken,
  activation_type: client.activationType,
  wholesaler_name: client.wholesalerName,
  selected_pack: client.selectedPack,
  
  // Notes
  notes: client.notes,
  
  // Géolocalisation
  latitude: client.latitude,
  longitude: client.longitude,
  
  // Origin visit (si présent)
  origin_visit_id: (client as any).originVisitId,
});

export const ClientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>([]); 
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  useEffect(() => {
    const fetchAll = async () => {
      if (!currentUser) { 
        console.log('[CLIENTS] ❌ Aucun utilisateur connecté, skip chargement');
        setClients([]); 
        setLoading(false); 
        return; 
      }
      
      console.log('[CLIENTS] 🔄 Démarrage chargement clients...');
      console.log('[CLIENTS] 👤 Utilisateur:', currentUser.name, '- Rôle:', currentUser.role);
      setLoading(true);
      
      try {
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .order('pv_name', { ascending: true });
        
        console.log('[CLIENTS] 📥 Réponse Supabase:');
        console.log('[CLIENTS]   - Data:', data ? `${data.length} clients` : 'null');
        console.log('[CLIENTS]   - Error:', error);
        
        if (error) {
          console.error('[CLIENTS] ❌ Erreur Supabase:', error);
          throw error;
        }
        
        if (data) {
          const mappedClients = data.map(mapDbClientToAppClient);
          setClients(mappedClients);
          console.log('[CLIENTS] ✅ Chargement réussi:', mappedClients.length, 'clients');
          
          // Afficher les 5 premiers clients pour vérification
          if (mappedClients.length > 0) {
            console.log('[CLIENTS] 👀 Aperçu (5 premiers):', 
              mappedClients.slice(0, 5).map(c => ({ id: c.id, name: c.pvName, city: c.city }))
            );
          }
        } else {
          console.log('[CLIENTS] ⚠️ Data est null, aucun client retourné');
          setClients([]);
        }
      } catch (err: any) {
        console.error('[CLIENTS] ❌ Erreur chargement clients:', err);
        console.error('[CLIENTS] ❌ Détails:', {
          message: err.message,
          code: err.code,
          details: err.details,
          hint: err.hint
        });
        showNotification("Erreur de chargement des clients.", 'error');
      } finally {
        setLoading(false);
        console.log('[CLIENTS] 🏁 Fin chargement (loading=false)');
      }
    };
    fetchAll();
  }, [currentUser, showNotification]);

  const getClientById = (id: number) => clients.find(c => c.id === id);

  const addClient = async (client: NewClient) => {
    try {
      const payload = mapAppClientToDbClient(client);
      const { data, error } = await supabase
        .from('clients')
        .insert([payload])
        .select();
      
      if (error) throw error;
      
      if (data) {
        const newClient = mapDbClientToAppClient(data[0]);
        setClients(prev => [...prev, newClient].sort((a, b) => a.pvName.localeCompare(b.pvName)));
        showNotification(`Client "${newClient.pvName}" ajouté avec succès.`, 'success');
      }
    } catch (error) {
      console.error('Erreur ajout client:', error);
      showNotification("Erreur lors de l'ajout du client.", 'error');
      throw error;
    }
  };

  const updateClient = async (updatedClient: Client) => {
    try {
      const { id, creationDate, updatedAt, originVisitId, ...rest } = updatedClient;
      const payload = mapAppClientToDbClient(rest);
      
      const { data, error } = await supabase
        .from('clients')
        .update(payload)
        .eq('id', id)
        .select();

      if (error) throw error;
      
      if (data) {
        const updated = mapDbClientToAppClient(data[0]);
        setClients(prev => prev.map(c => (c.id === id ? updated : c)));
        showNotification(`Client "${updated.pvName}" mis à jour.`, 'success');
      }
    } catch (error) {
      console.error('Erreur mise à jour client:', error);
      showNotification("Erreur lors de la mise à jour.", 'error');
      throw error;
    }
  };

  const refreshClients = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('id', { ascending: false });
      
      if (error) throw error;
      
      setClients(data?.map(mapDbClientToAppClient) || []);
    } catch (error) {
      console.error('Erreur rechargement clients:', error);
      showNotification("Erreur lors du rechargement des clients.", 'error');
    } finally {
      setLoading(false);
    }
  };

  const deleteClient = async (id: number) => {
    try {
      const client = clients.find(c => c.id === id);
      const { error } = await supabase.from('clients').delete().eq('id', id);
      
      if (error) throw error;
      
      setClients(prev => prev.filter(c => c.id !== id));
      if (client) {
        showNotification(`Client "${client.pvName}" supprimé.`, 'success');
      }
    } catch (error) {
      console.error('Erreur suppression client:', error);
      showNotification("Erreur lors de la suppression.", 'error');
      throw error;
    }
  };

  const importClients = async (newClients: NewClient[]) => {
    try {
      const payload = newClients.map(mapAppClientToDbClient);
      const { data, error } = await supabase
        .from('clients')
        .insert(payload)
        .select();
      
      if (error) throw error;
      
      if (data) {
        const imported = data.map(mapDbClientToAppClient);
        setClients(prev => [...prev, ...imported].sort((a,b) => a.pvName.localeCompare(b.pvName)));
        showNotification(`${imported.length} client(s) importé(s) avec succès.`, 'success');
      }
    } catch (error) {
      console.error('Erreur importation clients:', error);
      showNotification("Erreur lors de l'importation.", 'error');
      throw error;
    }
  };

  const listClients: ClientContextType['listClients'] = async ({ page, pageSize, search, city, pvType, pvStatus }) => {
    try {
      let query = supabase
        .from('clients')
        .select('*', { count: 'exact' })
        .order('pv_name', { ascending: true });
      
      if (search && search.trim()) {
        query = query.or(`pv_name.ilike.%${search}%,buyer_name.ilike.%${search}%,dealer_name.ilike.%${search}%,manager_name.ilike.%${search}%`);
      }
      if (city && city.trim()) query = query.ilike('city', `%${city}%`);
      if (pvType && pvType !== 'all') query = query.eq('pv_type', pvType);
      if (pvStatus && pvStatus !== 'all') query = query.eq('pv_status', pvStatus);

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      const { data, error, count } = await query.range(from, to);
      
      if (error) throw error;
      
      return { 
        rows: (data || []).map(mapDbClientToAppClient), 
        total: count || 0 
      };
    } catch (error) {
      console.error('Erreur pagination:', error);
      showNotification("Erreur lors du chargement paginé.", 'error');
      
      // Fallback: filtrage côté client
      const filtered = clients.filter(c => {
        const typeOK = !pvType || pvType === 'all' || c.pvType === pvType;
        const statusOK = !pvStatus || pvStatus === 'all' || c.pvStatus === pvStatus;
        const searchOK = !search || 
          c.pvName.toLowerCase().includes(search.toLowerCase()) ||
          (c.buyerName && c.buyerName.toLowerCase().includes(search.toLowerCase())) ||
          (c.dealerName && c.dealerName.toLowerCase().includes(search.toLowerCase())) ||
          (c.managerName && c.managerName.toLowerCase().includes(search.toLowerCase()));
        const cityOK = !city || (c.city && c.city.toLowerCase().includes(city.toLowerCase()));
        return typeOK && statusOK && searchOK && cityOK;
      });
      
      return { 
        rows: filtered.slice((page - 1) * pageSize, page * pageSize), 
        total: filtered.length 
      };
    }
  };

  return (
    <ClientContext.Provider value={{ 
      clients, 
      loading, 
      getClientById, 
      addClient, 
      updateClient, 
      deleteClient, 
      importClients, 
      listClients, 
      refreshClients 
    }}>
      {children}
    </ClientContext.Provider>
  );
};

export const useClients = () => {
  const ctx = useContext(ClientContext);
  if (!ctx) throw new Error('useClients must be used within a ClientProvider');
  return ctx;
};