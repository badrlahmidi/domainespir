import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Client, ClientType } from '../types';
import { supabase } from '../supabaseClient';
import { useNotification } from './NotificationContext';
import { useAuth } from './AuthContext';

export type NewClient = Omit<Client, 'id' | 'creationDate'>;

export interface ClientListParams {
  page: number;
  pageSize: number;
  search?: string;
  city?: string;
  type?: ClientType | 'all';
}

interface ClientContextType {
  clients: Client[]; // legacy full list (fallback)
  loading: boolean;
  getClientById: (id: number) => Client | undefined;
  addClient: (client: NewClient) => Promise<void>;
  updateClient: (updatedClient: Client) => Promise<void>;
  deleteClient: (id: number) => Promise<void>;
  importClients: (newClients: NewClient[]) => Promise<void>;
  normalizePharmacieToV1: () => Promise<{ updated: number }>;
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

const mapDbClientToAppClient = (c: any): Client => ({
  id: c.id,
  name: c.name,
  email: c.email || undefined,
  phone: c.phone,
  address: c.address,
  type: c.type,
  city: c.city,
  latitude: c.latitude,
  longitude: c.longitude,
  contactPerson: c.contact_person || undefined,
  notes: c.notes || undefined,
  creationDate: c.creation_date,
  managerName: c.manager_name || undefined,
  managerPhone: c.manager_phone || undefined,
  buyer1Name: c.buyer_1_name || undefined,
  buyer1Phone: c.buyer_1_phone || undefined,
  buyer2Name: c.buyer_2_name || undefined,
  buyer2Phone: c.buyer_2_phone || undefined,
});

const mapAppClientToDbClient = (client: Partial<NewClient | Client>) => clean({
  name: client.name,
  email: client.email,
  phone: client.phone,
  address: client.address,
  type: client.type,
  city: client.city,
  latitude: client.latitude,
  longitude: client.longitude,
  contact_person: client.contactPerson,
  notes: client.notes,
  manager_name: client.managerName,
  manager_phone: client.managerPhone,
  buyer_1_name: client.buyer1Name,
  buyer_1_phone: client.buyer1Phone,
  buyer_2_name: client.buyer2Name,
  buyer_2_phone: client.buyer2Phone,
});

export const ClientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>([]); // legacy cache
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  // Initial legacy load (fallback/offline)
  useEffect(() => {
    const fetchAll = async () => {
      if (!currentUser) { setClients([]); setLoading(false); return; }
      setLoading(true);
      const { data, error } = await supabase.from('clients').select('*').order('name', { ascending: true });
      if (error) showNotification("Erreur de chargement des clients.", 'error');
      else if (data) setClients(data.map(mapDbClientToAppClient));
      setLoading(false);
    };
    fetchAll();
  }, [currentUser, showNotification]);

  const getClientById = (id: number) => clients.find(c => c.id === id);

  const addClient = async (client: NewClient) => {
    const payload = mapAppClientToDbClient(client);
    const { data, error } = await supabase.from('clients').insert([payload]).select();
    if (error) showNotification("Erreur lors de l'ajout du client.", 'error');
    else if (data) setClients(prev => [...prev, mapDbClientToAppClient(data[0])].sort((a, b) => a.name.localeCompare(b.name)));
  };

  const updateClient = async (updatedClient: Client) => {
    const allowedTypes: ClientType[] = ['Pharmacie 1','Pharmacie 2','Pharmacie 3','Parapharmacie 1','Parapharmacie 2','Grossiste Pharmacie','Grossiste Parapharmacie','Divers'];
    const { id, creationDate, ...rest } = updatedClient;

    if (rest.type && !allowedTypes.includes(rest.type)) {
      showNotification('Type de client invalide', 'error');
      return;
    }

    const payload = mapAppClientToDbClient(rest);
    const { data, error } = await supabase.from('clients').update(payload).eq('id', id).select();

    if (error) {
      console.error('Supabase update error', error);
      showNotification("Erreur lors de la mise à jour.", 'error');
    } else if (data) {
      setClients(prev => prev.map(c => (c.id === id ? mapDbClientToAppClient(data[0]) : c)));
    }
  };

  // ✅ CORRECTION: Utiliser mapDbClientToAppClient au lieu de mapDatabaseClient
  const refreshClients = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('id', { ascending: false });
      
      if (error) throw error;
      
      // ✅ FIX: Utiliser la bonne fonction de mapping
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
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) showNotification("Erreur lors de la suppression.", 'error');
    else setClients(prev => prev.filter(c => c.id !== id));
  };

  const importClients = async (newClients: NewClient[]) => {
    const payload = newClients.map(mapAppClientToDbClient);
    const { data, error } = await supabase.from('clients').insert(payload).select();
    if (error) showNotification("Erreur lors de l'importation.", 'error');
    else if (data) setClients(prev => [...prev, ...data.map(mapDbClientToAppClient)].sort((a,b)=>a.name.localeCompare(b.name)));
  };

  const normalizePharmacieToV1 = async () => {
    const { data, error } = await supabase.from('clients').update({ type: 'Pharmacie 1' }).eq('type', 'Pharmacie').select('id');
    if (error) { showNotification("Erreur lors de la normalisation des types.", 'error'); return { updated: 0 }; }
    const { data: refreshed } = await supabase.from('clients').select('*').order('name', { ascending: true });
    if (refreshed) setClients(refreshed.map(mapDbClientToAppClient));
    return { updated: data?.length || 0 };
  };

  // Server-side pagination
  const listClients: ClientContextType['listClients'] = async ({ page, pageSize, search, city, type }) => {
    let query = supabase.from('clients').select('*', { count: 'exact' }).order('name', { ascending: true });
    if (search && search.trim()) query = query.ilike('name', `%${search}%`);
    if (city && city.trim()) query = query.ilike('city', `%${city}%`);
    if (type && type !== 'all') query = query.eq('type', type);

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const { data, error, count } = await query.range(from, to);
    if (error) {
      showNotification("Erreur lors du chargement paginé.", 'error');
      // fallback: client-side
      const filtered = clients.filter(c => {
        const tOK = !type || type === 'all' || c.type === type;
        const sOK = !search || c.name.toLowerCase().includes(search.toLowerCase());
        const cOK = !city || c.city.toLowerCase().includes(city.toLowerCase());
        return tOK && sOK && cOK;
      });
      const total = filtered.length;
      const rows = filtered.slice(from, to + 1);
      return { rows, total };
    }
    return { rows: (data || []).map(mapDbClientToAppClient), total: count || 0 };
  };

  return (
    <ClientContext.Provider value={{ clients, loading, getClientById, addClient, updateClient, deleteClient, importClients, normalizePharmacieToV1, listClients, refreshClients }}>
      {children}
    </ClientContext.Provider>
  );
};

export const useClients = () => {
  const ctx = useContext(ClientContext);
  if (!ctx) throw new Error('useClients must be used within a ClientProvider');
  return ctx;
};