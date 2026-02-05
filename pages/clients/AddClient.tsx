import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useClients, NewClient } from '../../context/ClientContext';
import ClientForm from './ClientForm';
import type { Client } from '@/types';

const AddClient: React.FC = () => {
  const navigate = useNavigate();
  const { addClient } = useClients();

  const handleSubmit = async (clientData: Partial<Client>) => {
    await addClient(clientData as NewClient);
    // In a real app, you might want to show a success notification here
    navigate('/clients/liste');
  };

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
        Ajouter un nouveau client
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <ClientForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
};

export default AddClient;
