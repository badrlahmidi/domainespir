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
  clients: Client[]; // legacy full list (fallback)
  loading: boolean;
  getClientById: (id: number) => Client | undefined;
  addClient: (client: NewClient) => Promise<void>;
  updateClient: (updatedClient: Client) => Promise<void>;
  deleteClient: (id: number) => Promise<void>;
  importClients: (newClients: NewClient[]) => Promise<void>;
  // new server pagination API
  listClients: (params: ClientListParams) => Promise<{ rows: Client[]; total: number }>; 
  refreshClients: () => Promise<void>;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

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

// ✅ NOUVEAU MAPPING: Base de données (snake_case) → Application (camelCase)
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
  
  // Stock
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

// ✅ NOUVEAU MAPPING: Application (camelCase) → Base de données (snake_case)
const mapAppClientToDbClient = (client: Partial<NewClient | Client>) => clean({
  // PV Information
  pv_name: client.pvName,
  pv_type: client.pvType,
  pv_status: client.pvStatus,
  pv_address: client.pvAddress,
  pv_quarter: client.pvQuarter,
  city: client.city,
  phone: client.phone,
  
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
  
  // Stock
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
  const [clients, setClients] = useState<Client[]>([]); // legacy cache
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  // Initial legacy load (fallback/offline)
  useEffect(() => {
    const fetchAll = async () => {
      if (!currentUser) { 
        setClients([]); 
        setLoading(false); 
        return; 
      }
      
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .order('pv_name', { ascending: true });
        
        if (error) {
          console.error('Erreur chargement clients:', error);
          showNotification("Erreur de chargement des clients.", 'error');
        } else if (data) {
          setClients(data.map(mapDbClientToAppClient));
          console.log('✅ Clients chargés:', data.length);
        }
      } catch (err) {
        console.error('Erreur inattendue:', err);
        showNotification("Erreur lors du chargement.", 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [currentUser, showNotification]);

  const getClientById = (id: number) => clients.find(c => c.id === id);

  const addClient = async (client: NewClient) => {
    try {
      const payload = mapAppClientToDbClient(client);
      console.log('Ajout client - Payload:', payload);
      
      const { data, error } = await supabase
        .from('clients')
        .insert([payload])
        .select();
      
      if (error) {
        console.error('Erreur Supabase:', error);
        throw error;
      }
      
      if (data) {
        const newClient = mapDbClientToAppClient(data[0]);
        setClients(prev => [...prev, newClient].sort((a, b) => a.pvName.localeCompare(b.pvName)));
        showNotification(`Client "${newClient.pvName}" ajouté avec succès.`, 'success');
        console.log('✅ Client ajouté:', newClient);
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout:', error);
      showNotification("Erreur lors de l'ajout du client.", 'error');
      throw error;
    }
  };

  const updateClient = async (updatedClient: Client) => {
    try {
      const { id, creationDate, updatedAt, originVisitId, ...rest } = updatedClient;
      const payload = mapAppClientToDbClient(rest);
      
      console.log('Mise à jour client - Payload:', payload);
      
      const { data, error } = await supabase
        .from('clients')
        .update(payload)
        .eq('id', id)
        .select();

      if (error) {
        console.error('Erreur Supabase:', error);
        throw error;
      }
      
      if (data) {
        const updated = mapDbClientToAppClient(data[0]);
        setClients(prev => prev.map(c => (c.id === id ? updated : c)));
        showNotification(`Client "${updated.pvName}" mis à jour.`, 'success');
        console.log('✅ Client mis à jour:', updated);
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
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
      console.log('✅ Clients rechargés:', data?.length || 0);
    } catch (error) {
      console.error('Erreur lors du rechargement des clients:', error);
      showNotification("Erreur lors du rechargement des clients.", 'error');
    } finally {
      setLoading(false);
    }
  };

  const deleteClient = async (id: number) => {
    try {
      const client = clients.find(c => c.id === id);
      const { error } = await supabase.from('clients').delete().eq('id', id);
      
      if (error) {
        console.error('Erreur Supabase:', error);
        throw error;
      }
      
      setClients(prev => prev.filter(c => c.id !== id));
      if (client) {
        showNotification(`Client "${client.pvName}" supprimé.`, 'success');
      }
      console.log('✅ Client supprimé:', id);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      showNotification("Erreur lors de la suppression.", 'error');
      throw error;
    }
  };

  const importClients = async (newClients: NewClient[]) => {
    try {
      const payload = newClients.map(mapAppClientToDbClient);
      console.log('Import clients - Payload:', payload.length, 'clients');
      
      const { data, error } = await supabase
        .from('clients')
        .insert(payload)
        .select();
      
      if (error) {
        console.error('Erreur Supabase:', error);
        throw error;
      }
      
      if (data) {
        const imported = data.map(mapDbClientToAppClient);
        setClients(prev => [...prev, ...imported].sort((a,b) => a.pvName.localeCompare(b.pvName)));
        showNotification(`${imported.length} client(s) importé(s) avec succès.`, 'success');
        console.log('✅ Clients importés:', imported.length);
      }
    } catch (error) {
      console.error('Erreur lors de l\'importation:', error);
      showNotification("Erreur lors de l'importation.", 'error');
      throw error;
    }
  };

  // Server-side pagination
  const listClients: ClientContextType['listClients'] = async ({ page, pageSize, search, city, pvType, pvStatus }) => {
    try {
      let query = supabase
        .from('clients')
        .select('*', { count: 'exact' })
        .order('pv_name', { ascending: true });
      
      if (search && search.trim()) {
        query = query.or(`pv_name.ilike.%${search}%,buyer_name.ilike.%${search}%,dealer_name.ilike.%${search}%`);
      }
      if (city && city.trim()) query = query.ilike('city', `%${city}%`);
      if (pvType && pvType !== 'all') query = query.eq('pv_type', pvType);
      if (pvStatus && pvStatus !== 'all') query = query.eq('pv_status', pvStatus);

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      const { data, error, count } = await query.range(from, to);
      
      if (error) {
        console.error('Erreur pagination:', error);
        throw error;
      }
      
      return { 
        rows: (data || []).map(mapDbClientToAppClient), 
        total: count || 0 
      };
    } catch (error) {
      console.error('Erreur lors du chargement paginé:', error);
      showNotification("Erreur lors du chargement paginé.", 'error');
      
      // Fallback: client-side filtering
      const filtered = clients.filter(c => {
        const typeOK = !pvType || pvType === 'all' || c.pvType === pvType;
        const statusOK = !pvStatus || pvStatus === 'all' || c.pvStatus === pvStatus;
        const searchOK = !search || 
          c.pvName.toLowerCase().includes(search.toLowerCase()) ||
          (c.buyerName && c.buyerName.toLowerCase().includes(search.toLowerCase())) ||
          (c.dealerName && c.dealerName.toLowerCase().includes(search.toLowerCase()));
        const cityOK = !city || (c.city && c.city.toLowerCase().includes(city.toLowerCase()));
        return typeOK && statusOK && searchOK && cityOK;
      });
      
      const total = filtered.length;
      const from = (page - 1) * pageSize;
      const to = from + pageSize;
      const rows = filtered.slice(from, to);
      
      return { rows, total };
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