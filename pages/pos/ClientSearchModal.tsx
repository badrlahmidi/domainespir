import React, { useState } from 'react';
import type { Client } from '@/types';
import { XMarkIcon, MagnifyingGlassIcon } from '../../components/icons/Icons';

interface ClientSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

const ClientSearchModal: React.FC<ClientSearchModalProps> = ({
  isOpen,
  onClose,
  clients,
  onSelectClient,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClients = clients.filter(
    client =>
      client.pvName.toLowerCase().includes(searchTerm.toLowerCase()) || // ✨ pvName
      (client.city || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.managerName || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-bold dark:text-white">
            Sélectionner un Client
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom de PV, ville ou gérant..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-lime-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {filteredClients.length > 0 ? (
            <div className="grid grid-cols-1 gap-1">
              {filteredClients.map(client => (
                <button
                  key={client.id}
                  onClick={() => {
                    onSelectClient(client);
                    onClose();
                  }}
                  className="w-full text-left p-4 hover:bg-lime-50 dark:hover:bg-lime-900/20 rounded-lg border border-transparent hover:border-lime-200 transition group"
                >
                  <div className="flex justify-between">
                    <span className="font-bold text-gray-900 dark:text-white group-hover:text-lime-600">
                      {client.pvName} {/* ✨ Correction pvName */}
                    </span>
                    <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-gray-500">
                      {client.pvType}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {client.city} • {client.managerName || 'Gérant non défini'}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500 italic">
              Aucun client trouvé.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientSearchModal;
