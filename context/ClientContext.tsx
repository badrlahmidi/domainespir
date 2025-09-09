import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { Client } from '../types';
import { supabase } from '../supabaseClient';
import { useNotification } from './NotificationContext';
import { useAuth } from './AuthContext';

export type NewClient = Omit<Client, 'id' | 'creationDate'>;

interface ClientContextType {
  clients: Client[];
  loading: boolean;
  getClientById: (id: number) => Client | undefined;
  addClient: (client: NewClient) => Promise<void>;
  updateClient: (updatedClient: Client) => Promise<void>;
  deleteClient: (id: number) => Promise<void>;
  importClients: (newClients: NewClient[]) => Promise<void>;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

const mapDbClientToAppClient = (c: any): Client => ({
    id: c.id,
    name: c.name,
    email: c.email || undefined,
    phone: c.phone,
    type: c.type,
    city: c.city,
    contactPerson: c.contact_person || undefined,
    notes: c.notes || undefined,
    creationDate: c.creation_date,
    manager_name: c.manager_name || undefined,
    manager_phone: c.manager_phone || undefined,
    buyer_1_name: c.buyer_1_name || undefined,
    buyer_1_phone: c.buyer_1_phone || undefined,
    buyer_2_name: c.buyer_2_name || undefined,
    buyer_2_phone: c.buyer_2_phone || undefined,
});

const mapAppClientToDbClient = (client: Partial<NewClient | Client>) => ({
    name: client.name,
    email: client.email,
    phone: client.phone,
    type: client.type,
    city: client.city,
    contact_person: client.contactPerson,
    notes: client.notes,
    manager_name: client.manager_name,
    manager_phone: client.manager_phone,
    buyer_1_name: client.buyer_1_name,
    buyer_1_phone: client.buyer_1_phone,
    buyer_2_name: client.buyer_2_name,
    buyer_2_phone: client.buyer_2_phone,
});


export const ClientProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchClients = async () => {
      setLoading(true);
      const { data, error } = await supabase.from('clients').select('*').order('name', { ascending: true });
      if (error) {
        console.error("Error fetching clients:", error.message);
        showNotification("Erreur de chargement des clients.", "error");
      } else if (data) {
        setClients(data.map(mapDbClientToAppClient));
      }
      setLoading(false);
    };

    if (currentUser) {
      fetchClients();
    } else {
      setClients([]);
      setLoading(false);
    }
  }, [showNotification, currentUser]);


  const getClientById = (id: number) => {
    return clients.find(c => c.id === id);
  };

  const addClient = async (client: NewClient) => {
    const dbClient = mapAppClientToDbClient(client);
    const { data, error } = await supabase.from('clients').insert([dbClient]).select();
    if (error) {
      showNotification("Erreur lors de l'ajout du client.", 'error');
      console.error(error.message);
    } else if (data) {
      const newClient = mapDbClientToAppClient(data[0]);
      setClients(prev => [...prev, newClient].sort((a, b) => a.name.localeCompare(b.name)));
      showNotification(`Client "${client.name}" ajouté.`, 'success');
    }
  };

  const updateClient = async (updatedClient: Client) => {
    const { id, creationDate, ...rest } = updatedClient;
    const dbClient = mapAppClientToDbClient(rest);

    const { data, error } = await supabase.from('clients').update(dbClient).eq('id', id).select();
    if (error) {
      showNotification("Erreur lors de la mise à jour.", 'error');
    } else if (data) {
      const updatedData = mapDbClientToAppClient(data[0]);
      setClients(prev => prev.map(c => (c.id === updatedClient.id ? updatedData : c)));
      showNotification(`Client "${updatedClient.name}" mis à jour.`, 'success');
    }
  };

  const deleteClient = async (id: number) => {
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) {
      showNotification("Erreur lors de la suppression.", 'error');
    } else {
      setClients(prev => prev.filter(c => c.id !== id));
      showNotification('Client supprimé.', 'success');
    }
  };
  
  const importClients = async (newClients: NewClient[]) => {
      const clientsToInsert = newClients.map(mapAppClientToDbClient);
      const { data, error } = await supabase.from('clients').insert(clientsToInsert).select();
      if (error) {
          showNotification("Erreur lors de l'importation.", 'error');
          console.error("Import error:", error);
      } else if (data) {
          showNotification(`${data.length} clients importés.`, 'success');
          const { data: updatedClients } = await supabase.from('clients').select('*').order('name', { ascending: true });
          if (updatedClients) {
            setClients(updatedClients.map(mapDbClientToAppClient));
          }
      }
  }

  return (
    <ClientContext.Provider value={{ clients, loading, getClientById, addClient, updateClient, deleteClient, importClients }}>
      {children}
    </ClientContext.Provider>
  );
};

export const useClients = (): ClientContextType => {
  const context = useContext(ClientContext);
  if (context === undefined) {
    throw new Error('useClients must be used within a ClientProvider');
  }
  return context;
};