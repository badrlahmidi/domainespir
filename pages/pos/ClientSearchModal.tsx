import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Client } from '../../types';
import { XMarkIcon } from '../../components/icons/Icons';

interface ClientSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

const ClientSearchModal: React.FC<ClientSearchModalProps> = ({ isOpen, onClose, clients, onSelectClient }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const filteredClients = useMemo(() => {
    if (!searchTerm) {
      return clients;
    }
    return clients.filter(client =>
      client.pvName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clients, searchTerm]);

  const handleAddNewClient = () => {
    onClose();
    navigate('/clients/ajouter');
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-start pt-16" onClick={onClose} role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg m-4 flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b dark:border-gray-700">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Sélectionner un client</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Fermer">
                <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          <input
            type="text"
            placeholder="Rechercher par nom..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="mt-2 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
            autoFocus
          />
        </div>
        <ul className="max-h-96 overflow-y-auto">
          {filteredClients.length > 0 ? (
            filteredClients.map(client => (
              <li key={client.id} className="border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                <button
                  onClick={() => {
                    onSelectClient(client);
                    onClose();
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-150"
                >
                  <p className="font-semibold text-gray-800 dark:text-white">{client.pvName}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{client.city} - {client.pvNamclient.pvTypee}</p>
                </button>
              </li>
            ))
          ) : (
            <li className="p-4 text-center text-gray-500">Aucun client trouvé.</li>
          )}
        </ul>
        <div className="p-4 border-t dark:border-gray-700 flex justify-end gap-2">
            <button
                type="button"
                onClick={onClose}
                className="py-2 px-4 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
            >
                Fermer
            </button>
             <button
                type="button"
                onClick={handleAddNewClient}
                className="py-2 px-4 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700"
            >
                Nouveau Client
            </button>
        </div>
      </div>
    </div>
  );
};

export default ClientSearchModal;
