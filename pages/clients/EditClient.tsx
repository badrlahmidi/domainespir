import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useClients } from '../../../../context/ClientContext';
import ClientForm from './ClientForm';
import type { Client } from '../../../../types';

const EditClient: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { getClientById, updateClient } = useClients();

  const clientToEdit = getClientById(Number(id));

  const handleSubmit = (clientData: Client) => {
    updateClient(clientData);
    // In a real app, you might want to show a success notification here
    navigate('/clients/liste');
  };

  if (!clientToEdit) {
    return (
        <div className="container mx-auto text-center py-10">
            <h1 className="text-2xl font-bold text-red-500">Client non trouvé</h1>
            <button onClick={() => navigate('/clients/liste')} className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg">
                Retour à la liste
            </button>
        </div>
    );
  }

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Modifier le client : {clientToEdit.name}</h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <ClientForm onSubmit={handleSubmit as (client: Client) => void} initialData={clientToEdit} />
      </div>
    </div>
  );
};

export default EditClient;