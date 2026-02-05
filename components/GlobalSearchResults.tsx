import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UsersIcon, ArchiveBoxIcon, ShoppingCartIcon } from './icons/Icons';
import type { Client, Product, Order } from '@/types';

interface SearchResults {
  clients: Client[];
  products: Product[];
  orders: Order[];
}

interface GlobalSearchResultsProps {
  results: SearchResults;
  closePanel: () => void;
}

const GlobalSearchResults: React.FC<GlobalSearchResultsProps> = ({
  results,
  closePanel,
}) => {
  const navigate = useNavigate();
  const { clients, products, orders } = results;

  const handleNavigate = (path: string) => {
    navigate(path);
    closePanel();
  };

  const hasResults =
    clients.length > 0 || products.length > 0 || orders.length > 0;

  return (
    <div className="absolute top-full mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-50 ring-1 ring-black ring-opacity-5 overflow-hidden max-h-[70vh] flex flex-col">
      <div className="overflow-y-auto">
        {clients.length > 0 && (
          <div className="p-2">
            <h3 className="text-xs font-semibold text-gray-400 uppercase px-3 pt-2">
              Clients
            </h3>
            <ul>
              {clients.map(c => (
                <li key={c.id}>
                  <button
                    onClick={() => handleNavigate(`/clients/details/${c.id}`)}
                    className="w-full text-left flex items-center gap-3 p-3 text-sm rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <UsersIcon className="h-5 w-5 text-gray-500" />
                    <span className="text-gray-800 dark:text-gray-200">
                      {c.pvName}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {products.length > 0 && (
          <div className="p-2">
            <h3 className="text-xs font-semibold text-gray-400 uppercase px-3 pt-2">
              Produits
            </h3>
            <ul>
              {products.map(p => (
                <li key={p.id}>
                  <button
                    onClick={() => handleNavigate(`/articles/modifier/${p.id}`)}
                    className="w-full text-left flex items-center gap-3 p-3 text-sm rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <ArchiveBoxIcon className="h-5 w-5 text-gray-500" />
                    <span className="text-gray-800 dark:text-gray-200">
                      {p.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {orders.length > 0 && (
          <div className="p-2">
            <h3 className="text-xs font-semibold text-gray-400 uppercase px-3 pt-2">
              Commandes
            </h3>
            <ul>
              {orders.map(o => (
                <li key={o.id}>
                  <button
                    onClick={() =>
                      handleNavigate(`/commandes/consulter/${o.id}`)
                    }
                    className="w-full text-left flex items-center gap-3 p-3 text-sm rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <ShoppingCartIcon className="h-5 w-5 text-gray-500" />
                    <span className="text-gray-800 dark:text-gray-200">
                      Commande {o.id} - {o.client.pvName}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {!hasResults && (
          <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Aucun résultat trouvé.
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalSearchResults;
