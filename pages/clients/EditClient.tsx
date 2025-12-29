import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useClients } from '../../context/ClientContext';
import { supabase } from '../../supabaseClient';
import ClientForm from './ClientForm';
import type { Client } from '../../types';
import { useNotification } from '../../context/NotificationContext';

const EditClient: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { getClientById, updateClient } = useClients();
  const { showNotification } = useNotification();

  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClient = async () => {
      if (!id || isNaN(Number(id))) {
        setError('ID client invalide');
        setLoading(false);
        return;
      }

      const clientId = Number(id);
      
      // Essayer d'abord le cache local
      const cachedClient = getClientById(clientId);
      if (cachedClient) {
        setClientToEdit(cachedClient);
        setLoading(false);
        return;
      }

      // Si pas trouvé dans le cache, chercher directement en base
      try {
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .eq('id', clientId)
          .single();

        if (error) {
          if (error.code === 'PGRST116') {
            setError('Client non trouvé');
          } else {
            setError('Erreur lors de la récupération du client');
            showNotification('Erreur lors de la récupération du client', 'error');
          }
        } else if (data) {
          // Mapper les données de la base vers le format Client (nouvelle structure)
          const client: Client = {
            id: data.id,
            pvName: data.pv_name,
            pvType: data.pv_type,
            pvStatus: data.pv_status,
            pvAddress: data.pv_address,
            pvQuarter: data.pv_quarter,
            city: data.city,
            phone: data.phone,
            buyerName: data.buyer_name || undefined,
            buyerFunction: data.buyer_function || undefined,
            buyerAvailability: data.buyer_availability || undefined,
            dealerName: data.dealer_name || undefined,
            dealerPhone: data.dealer_phone || undefined,
            dealerInfluence: data.dealer_influence || undefined,
            dealerMotivation: data.dealer_motivation || undefined,
            dealerSchedule: data.dealer_schedule || undefined,
            dealerContractInfo: data.dealer_contract_info || undefined,
            currentStock: data.current_stock || undefined,
            activationType: data.activation_type || undefined,
            wholesalerName: data.wholesaler_name || undefined,
            selectedPack: data.selected_pack || undefined,
            notes: data.notes || undefined,
            creationDate: data.creation_date,
            latitude: data.latitude,
            longitude: data.longitude,
          };
          setClientToEdit(client);
        }
      } catch (err) {
        setError('Erreur de connexion à la base de données');
        showNotification('Erreur de connexion', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchClient();
  }, [id, getClientById, showNotification]);

  const handleSubmit = async (clientData: Client) => {
    try {
      await updateClient(clientData);
      showNotification('Client modifié avec succès', 'success');
      navigate('/clients/liste');
    } catch (error) {
      showNotification('Erreur lors de la modification du client', 'error');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto text-center py-10">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto"></div>
        <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement du client...</p>
      </div>
    );
  }

  if (error || !clientToEdit) {
    return (
      <div className="container mx-auto text-center py-10">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 max-w-md mx-auto">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 dark:bg-red-900/40 rounded-full mb-4">
            <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-red-700 dark:text-red-300 mb-2">
            {error || 'Client non trouvé'}
          </h1>
          <p className="text-red-600 dark:text-red-400 mb-4">
            Le client demandé n'existe pas ou n'a pas pu être récupéré.
          </p>
          <button 
            onClick={() => navigate('/clients/liste')} 
            className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2 rounded-lg transition-colors"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <nav className="flex" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <button 
                onClick={() => navigate('/clients/liste')}
                className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-white"
              >
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                </svg>
                Clients
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                <span className="ml-1 text-sm font-medium text-gray-500 dark:text-gray-400">Modifier</span>
              </div>
            </li>
          </ol>
        </nav>
      </div>
      
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
        Modifier le client : {clientToEdit.pvName}
      </h1>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <ClientForm 
          onSubmit={handleSubmit} 
          initialData={clientToEdit} 
        />
      </div>
    </div>
  );
};

export default EditClient;
