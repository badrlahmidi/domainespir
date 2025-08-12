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
        const mappedData: Client[] = data.map(c => ({
          ...c,
          contactPerson: c.contact_person || undefined,
          notes: c.notes || undefined,
          creationDate: c.creation_date,
        }));
        setClients(mappedData);
      }
      setLoading(false);
    };

    if (currentUser) {
      fetchClients();
    } else {
      // ✅ CORRECTION : Vide l'état lorsque l'utilisateur se déconnecte
      setClients([]);
      setLoading(false);
    }
  }, [showNotification, currentUser]);


  const getClientById = (id: number) => {
    return clients.find(c => c.id === id);
  };

  const addClient = async (client: NewClient) => {
    const { contactPerson, ...rest } = client;
    const { data, error } = await supabase.from('clients').insert([{ ...rest, contact_person: contactPerson }]).select();
    if (error) {
      showNotification("Erreur lors de l'ajout du client.", 'error');
      console.error(error.message);
    } else if (data) {
       const mappedData: Client[] = data.map(c => ({
          ...c,
          contactPerson: c.contact_person || undefined,
          notes: c.notes || undefined,
          creationDate: c.creation_date,
        }));
      setClients(prev => [...prev, ...mappedData].sort((a, b) => a.name.localeCompare(b.name)));
      showNotification(`Client "${client.name}" ajouté.`, 'success');
    }
  };

  const updateClient = async (updatedClient: Client) => {
    const { id, contactPerson, creationDate, ...rest } = updatedClient;
    const { data, error } = await supabase.from('clients').update({ ...rest, contact_person: contactPerson }).eq('id', id).select();
    if (error) {
      showNotification("Erreur lors de la mise à jour.", 'error');
    } else if (data) {
        const mappedData: Client = {
          ...data[0],
          contactPerson: data[0].contact_person || undefined,
          notes: data[0].notes || undefined,
          creationDate: data[0].creation_date,
        };
      setClients(prev => prev.map(c => (c.id === updatedClient.id ? mappedData : c)));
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
      const clientsToInsert = newClients.map(({ contactPerson, ...rest }) => ({...rest, contact_person: contactPerson }));
      const { data, error } = await supabase.from('clients').insert(clientsToInsert).select();
      if (error) {
          showNotification("Erreur lors de l'importation.", 'error');
      } else if (data) {
          showNotification(`${data.length} clients importés.`, 'success');
          // Recharger la liste complète des clients pour refléter les ajouts
          const { data: updatedClients } = await supabase.from('clients').select('*').order('name', { ascending: true });
          if (updatedClients) {
            const mappedData: Client[] = updatedClients.map(c => ({
              ...c,
              contactPerson: c.contact_person || undefined,
              notes: c.notes || undefined,
              creationDate: c.creation_date,
            }));
            setClients(mappedData);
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