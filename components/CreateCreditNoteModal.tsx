import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClients } from '../context/ClientContext';
import { useOrders } from '../context/OrderContext';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface CreateCreditNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateCreditNoteModal: React.FC<CreateCreditNoteModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { clients } = useClients();
  const { orders } = useOrders();
  const navigate = useNavigate();

  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');

  // Filtrer les clients par recherche
  const filteredClients = useMemo(() => {
    if (!searchTerm) return clients;
    return clients.filter(client =>
      client.pvName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clients, searchTerm]);

  // Commandes du client sélectionné
  const clientOrders = useMemo(() => {
    if (!selectedClientId) return [];
    const client = clients.find(c => String(c.id) === selectedClientId);
    if (!client) return [];

    return orders.filter(
      order =>
        order.client.pvName === client.pvName &&
        (order.status === 'Validée' ||
          order.status === 'Livré' ||
          order.status === 'Facturé')
    );
  }, [selectedClientId, orders, clients]);

  const handleCreateCreditNote = () => {
    if (selectedOrderId) {
      navigate(`/avoirs/creer/${selectedOrderId}`);
      onClose();
    }
  };

  const handleClientSelect = (clientId: string | number) => {
    setSelectedClientId(String(clientId));
    setSelectedOrderId(''); // Réinitialiser la commande sélectionnée
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Créer un Avoir
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Étape 1: Sélection du client */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              1. Sélectionnez un client
            </label>
            <input
              type="text"
              placeholder="Rechercher un client..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white mb-3 focus:ring-2 focus:ring-lime-500 focus:border-transparent"
            />
            <div className="max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
              {filteredClients.map(client => (
                <button
                  key={client.id}
                  onClick={() => handleClientSelect(client.id)}
                  className={`w-full text-left p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                    selectedClientId === String(client.id)
                      ? 'bg-lime-50 dark:bg-lime-900 border-l-4 border-lime-500'
                      : ''
                  }`}
                >
                  <div className="font-medium text-gray-900 dark:text-white">
                    {client.pvName}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {client.city}
                  </div>
                </button>
              ))}
              {filteredClients.length === 0 && (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  Aucun client trouvé
                </div>
              )}
            </div>
          </div>

          {/* Étape 2: Sélection de la commande */}
          {selectedClientId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                2. Sélectionnez une commande
              </label>
              <div className="max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                {clientOrders.map(order => (
                  <button
                    key={order.id}
                    onClick={() => setSelectedOrderId(String(order.id))}
                    className={`w-full text-left p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                      selectedOrderId === String(order.id)
                        ? 'bg-lime-50 dark:bg-lime-900 border-l-4 border-lime-500'
                        : ''
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {order.id}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {order.date}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {order.total.toFixed(2)} MAD
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            order.status === 'Validée'
                              ? 'bg-cyan-100 text-cyan-800'
                              : order.status === 'Livré'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-lime-100 text-lime-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
                {clientOrders.length === 0 && (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                    Aucune commande éligible pour ce client
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 font-medium"
          >
            Annuler
          </button>
          <button
            onClick={handleCreateCreditNote}
            disabled={!selectedOrderId}
            className="px-4 py-2 bg-lime-600 text-white rounded-lg hover:bg-lime-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
          >
            Créer l'avoir
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCreditNoteModal;
