import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useClients } from '../../context/ClientContext';
import ClientForm from './ClientForm'; // Aligné sur AddClient.tsx
import type { Client } from '@/types';

const EditClient: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getClientById, updateClient, loading: contextLoading } = useClients();
  const [client, setClient] = useState<Client | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Charger les données du client au montage du composant
  useEffect(() => {
    if (id) {
      const foundClient = getClientById(Number(id));
      setClient(foundClient);
    }
  }, [id, getClientById]);

  // Gestion de la soumission du formulaire
  const handleSubmit = async (formData: Partial<Client>) => {
    if (!client) return;

    try {
      setIsSubmitting(true);
      // Fusion des anciennes données avec les nouvelles saisies (incluant managerName, etc.)
      await updateClient({ ...client, ...formData } as Client);

      // Retour à la liste après succès
      navigate('/clients/liste');
    } catch (error) {
      console.error('Erreur lors de la mise à jour du client:', error);
      // L'erreur est déjà gérée par la notification du contexte
    } finally {
      setIsSubmitting(false);
    }
  };

  // État de chargement initial du contexte
  if (contextLoading && !client) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-600"></div>
        <span className="ml-3 text-gray-600 dark:text-gray-400">
          Chargement du client...
        </span>
      </div>
    );
  }

  // Si le client n'existe pas
  if (!client) {
    return (
      <div className="container mx-auto p-8 text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">
          Client non trouvé
        </h2>
        <button
          onClick={() => navigate('/clients/liste')}
          className="text-lime-600 hover:underline font-medium"
        >
          Retourner à la liste des clients
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
          Modifier le client :{' '}
          <span className="text-lime-600">{client.pvName}</span>
        </h1>
        <button
          onClick={() => navigate('/clients/liste')}
          className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition"
        >
          Annuler
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div className="p-1 bg-lime-600"></div> {/* Liseré de couleur */}
        <div className="p-6">
          <ClientForm
            onSubmit={handleSubmit}
            initialData={client} // Les champs Gérant sont passés ici
            loading={isSubmitting}
            onCancel={() => navigate('/clients/liste')}
          />
        </div>
      </div>
    </div>
  );
};

export default EditClient;
