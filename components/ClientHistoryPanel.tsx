import React from 'react';
import type { Client, Order } from '@/types';
import { useOrders } from '../context/OrderContext';
import { ShoppingCartIcon } from './icons/Icons';

interface ClientHistoryPanelProps {
  selectedClient: Client | null;
}

const ClientHistoryPanel: React.FC<ClientHistoryPanelProps> = ({
  selectedClient,
}) => {
  const { orders } = useOrders();

  const clientOrders = React.useMemo(() => {
    if (!selectedClient) return [];
    return orders
      .filter(
        o =>
          o.client.id === selectedClient.id &&
          o.status !== 'Annulée' &&
          o.status !== 'En attente'
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [orders, selectedClient]);

  if (!selectedClient) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col h-full">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <ShoppingCartIcon className="h-6 w-6 text-gray-400" />
          Historique du Client
        </h2>
        <div className="flex-grow flex items-center justify-center">
          <p className="text-gray-500 dark:text-gray-400 text-center">
            Veuillez d'abord sélectionner un client.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col h-full">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2 truncate">
        <ShoppingCartIcon className="h-6 w-6 text-gray-400 flex-shrink-0" />
        <span className="truncate">Historique de {selectedClient.pvName}</span>
      </h2>
      <div className="flex-grow overflow-y-auto -mr-4 pr-4">
        {clientOrders.length === 0 ? (
          <div className="flex-grow flex items-center justify-center">
            <p className="text-gray-500 dark:text-gray-400 text-center">
              Aucun historique de commande pour ce client.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {clientOrders.map(order => (
              <div
                key={order.id}
                className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg"
              >
                <div className="flex justify-between items-center mb-2">
                  <p className="font-bold text-sm text-lime-600 dark:text-lime-400">
                    {order.id}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {order.date}
                  </p>
                </div>
                <ul className="text-xs space-y-1">
                  {order.items.map(item => (
                    <li
                      key={item.id}
                      className="flex justify-between items-center"
                    >
                      <span className="text-gray-700 dark:text-gray-300 truncate pr-2">
                        {item.name} (x{item.quantity})
                      </span>
                      <span className="font-semibold text-gray-800 dark:text-white whitespace-nowrap">
                        {item.price.toFixed(2)} DH
                        {item.discount > 0 && (
                          <span className="ml-2 text-red-500">
                            (-{item.discount}%)
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientHistoryPanel;
