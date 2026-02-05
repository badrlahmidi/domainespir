import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from 'react';
import type { Client, NewClient, PVType } from '@/types';
import { supabase } from '../supabaseClient';
import { useNotification } from './NotificationContext';
import { useAuth } from './AuthContext';
import {
  mapDbClientToAppClient,
  mapAppClientToDbClient,
} from '../utils/mappers';

// Re-export pour compatibilité
export type { NewClient } from '@/types';

export interface ClientListParams {
  page: number;
  pageSize: number;
  search?: string;
  city?: string;
  pvType?: 'Pharmacie' | 'Parapharmacie' | 'Grossiste Pharmacie' | 'Grossiste Parapharmacie' | 'Divers' | 'all';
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
  listClients: (
    params: ClientListParams
  ) => Promise<{ rows: Client[]; total: number }>;
  refreshClients: () => Promise<void>;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

export const ClientProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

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
          .limit(2000)
          .order('pv_name', { ascending: true });

        if (error) throw error;

        if (data) {
          const mappedClients = data.map(mapDbClientToAppClient);
          setClients(mappedClients);
        } else {
          setClients([]);
        }
      } catch (err: unknown) {
        console.error('Erreur chargement clients:', err);
        showNotification('Erreur de chargement des clients.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [currentUser, showNotification]);

  // ✅ Memoized: getClientById with useCallback
  const getClientById = useCallback(
    (id: number) => {
      return clients.find(c => c.id === id);
    },
    [clients]
  );

  const addClient = useCallback(
    async (client: NewClient) => {
      try {
        const payload = mapAppClientToDbClient(client) as Record<
          string,
          unknown
        >;
        const { data, error } = await supabase
          .from('clients')
          .insert([payload])
          .select();

        if (error) throw error;

        if (data) {
          const newClient = mapDbClientToAppClient(data[0]);
          setClients(prev =>
            [...prev, newClient].sort((a, b) =>
              a.pvName.localeCompare(b.pvName)
            )
          );
          showNotification(
            `Client "${newClient.pvName}" ajouté avec succès.`,
            'success'
          );
        }
      } catch (error) {
        console.error('Erreur ajout client:', error);
        showNotification("Erreur lors de l'ajout du client.", 'error');
        throw error;
      }
    },
    [showNotification]
  );

  const updateClient = useCallback(
    async (updatedClient: Client) => {
      try {
        const { id, creationDate, updatedAt, originVisitId, ...rest } =
          updatedClient;
        const payload = mapAppClientToDbClient(rest) as Record<string, unknown>;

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
        showNotification('Erreur lors de la mise à jour.', 'error');
        throw error;
      }
    },
    [showNotification]
  );

  const refreshClients = useCallback(async () => {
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
      showNotification('Erreur lors du rechargement des clients.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  const deleteClient = useCallback(
    async (id: number) => {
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
        showNotification('Erreur lors de la suppression.', 'error');
        throw error;
      }
    },
    [clients, showNotification]
  );

  const importClients = useCallback(
    async (newClients: NewClient[]) => {
      try {
        const payload = newClients.map(mapAppClientToDbClient);
        const { data, error } = await supabase
          .from('clients')
          .insert(payload)
          .select();

        if (error) throw error;

        if (data) {
          const imported = data.map(mapDbClientToAppClient);
          setClients(prev =>
            [...prev, ...imported].sort((a, b) =>
              a.pvName.localeCompare(b.pvName)
            )
          );
          showNotification(
            `${imported.length} client(s) importé(s) avec succès.`,
            'success'
          );
        }
      } catch (error) {
        console.error('Erreur importation clients:', error);
        showNotification("Erreur lors de l'importation.", 'error');
        throw error;
      }
    },
    [showNotification]
  );

  const listClients = useCallback(
    async ({
      page,
      pageSize,
      search,
      city,
      pvType,
      pvStatus,
    }: ClientListParams) => {
      try {
        let query = supabase
          .from('clients')
          .select('*', { count: 'exact' })
          .order('pv_name', { ascending: true });

        if (search && search.trim()) {
          query = query.or(
            `pv_name.ilike.%${search}%,buyer_name.ilike.%${search}%,dealer_name.ilike.%${search}%,manager_name.ilike.%${search}%`
          );
        }
        if (city && city.trim()) query = query.ilike('city', `%${city}%`);
        if (pvType && pvType !== 'all') query = query.eq('pv_type', pvType);
        if (pvStatus && pvStatus !== 'all')
          query = query.eq('pv_status', pvStatus);

        const from = (page - 1) * pageSize;
        const to = from + pageSize - 1;
        const { data, error, count } = await query.range(from, to);

        if (error) throw error;

        return {
          rows: (data || []).map(mapDbClientToAppClient),
          total: count || 0,
        };
      } catch (error) {
        console.error('Erreur pagination:', error);
        showNotification('Erreur lors du chargement paginé.', 'error');

        // Fallback: filtrage côté client
        const filtered = clients.filter(c => {
          const typeOK =
            !pvType ||
            pvType === 'all' ||
            (c.pvType && c.pvType.startsWith(pvType));
          const statusOK =
            !pvStatus || pvStatus === 'all' || c.pvStatus === pvStatus;
          const searchOK =
            !search ||
            c.pvName.toLowerCase().includes(search.toLowerCase()) ||
            (c.buyerName &&
              c.buyerName.toLowerCase().includes(search.toLowerCase())) ||
            (c.dealerName &&
              c.dealerName.toLowerCase().includes(search.toLowerCase())) ||
            (c.managerName &&
              c.managerName.toLowerCase().includes(search.toLowerCase()));
          const cityOK =
            !city ||
            (c.city && c.city.toLowerCase().includes(city.toLowerCase()));
          return typeOK && statusOK && searchOK && cityOK;
        });

        return {
          rows: filtered.slice((page - 1) * pageSize, page * pageSize),
          total: filtered.length,
        };
      }
    },
    [clients, showNotification]
  );

  // ✅ Memoized provider value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      clients,
      loading,
      getClientById,
      addClient,
      updateClient,
      deleteClient,
      importClients,
      listClients,
      refreshClients,
    }),
    [
      clients,
      loading,
      getClientById,
      addClient,
      updateClient,
      deleteClient,
      importClients,
      listClients,
      refreshClients,
    ]
  );

  return (
    <ClientContext.Provider value={value}>{children}</ClientContext.Provider>
  );
};

export const useClients = () => {
  const ctx = useContext(ClientContext);
  if (!ctx) throw new Error('useClients must be used within a ClientProvider');
  return ctx;
};
