import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { Client, ClientType } from '../types';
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
  normalizePharmacieToV1: () => Promise<{ updated: number }>;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const geocodeAddress = async (address: string): Promise<{ lat: number; lng: number } | null> => {
  if (!apiKey) {
    console.error("Google Maps API Key is missing.");
    return null;
  }
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    if (data.status === 'OK' && data.results[0]) {
      return data.results[0].geometry.location;
    }
    return null;
  } catch (error) {
    console.error("Geocoding API error:", error);
    return null;
  }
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

const mapAppClientToDbClient = (client: Partial<NewClient | Client>) => ({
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
    const fullAddress = `${client.address}, ${client.city}, Maroc`;
    const coords = await geocodeAddress(fullAddress);

    const dbClient = mapAppClientToDbClient({ 
        ...client, 
        latitude: coords?.lat, 
        longitude: coords?.lng 
    });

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
    const fullAddress = `${updatedClient.address}, ${updatedClient.city}, Maroc`;
    const coords = await geocodeAddress(fullAddress);

    const dbClient = mapAppClientToDbClient({
        ...rest,
        latitude: coords?.lat,
        longitude: coords?.lng
    });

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
      const clientsToInsert = await Promise.all(
        newClients.map(async (client) => {
          const fullAddress = `${client.address}, ${client.city}, Maroc`;
          const coords = await geocodeAddress(fullAddress);
          return mapAppClientToDbClient({
            ...client,
            latitude: coords?.lat,
            longitude: coords?.lng,
          });
        })
      );
      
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

  const normalizePharmacieToV1 = async () => {
    // Met à jour toutes les lignes où type = 'Pharmacie' vers 'Pharmacie 1'
    const { data, error } = await supabase
      .from('clients')
      .update({ type: 'Pharmacie 1' as ClientType })
      .eq('type', 'Pharmacie')
      .select('id');

    if (error) {
      showNotification("Erreur lors de la normalisation des types.", 'error');
      console.error(error);
      return { updated: 0 };
    }

    // Rafraîchir le cache local
    const { data: refreshed } = await supabase.from('clients').select('*').order('name', { ascending: true });
    if (refreshed) setClients(refreshed.map(mapDbClientToAppClient));

    const count = data?.length || 0;
    if (count > 0) showNotification(`${count} enregistrements mis à jour en "Pharmacie 1".`, 'success');
    else showNotification(`Aucune ligne avec type = "Pharmacie".`, 'info');

    return { updated: count };
  };

  return (
    <ClientContext.Provider value={{ clients, loading, getClientById, addClient, updateClient, deleteClient, importClients, normalizePharmacieToV1 }}>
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
