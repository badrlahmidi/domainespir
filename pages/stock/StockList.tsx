import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import { useCategories } from '../../context/CategoryContext';
import type { Product } from '@/types';

const StockList: React.FC = () => {
  const { products } = useProducts();
  const { categories } = useCategories();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredProducts = products.filter(product => {
    const matchesCategory =
      categoryFilter === 'all' || product.category === categoryFilter;
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getStockStatusInfo = (product: Product) => {
    if (product.stock === 0) {
      return {
        text: 'En rupture',
        className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      };
    }
    if (product.stockThreshold && product.stock <= product.stockThreshold) {
      return {
        text: 'Stock bas',
        className:
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      };
    }
    return {
      text: 'En stock',
      className:
        'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    };
  };

  return (
    <div className="container mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
          État du Stock
        </h1>
        <button
          onClick={() => navigate('/stock/ajustement')}
          className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700"
        >
          Ajuster le Stock
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-gray-200 dark:border-gray-700">
          <input
            type="text"
            placeholder="Rechercher par nom..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-green-300 focus:ring-opacity-40"
          />
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-green-300 focus:ring-opacity-40"
          >
            <option value="all">Toutes les catégories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Produit
                </th>
                <th scope="col" className="px-6 py-3">
                  Catégorie
                </th>
                <th scope="col" className="px-6 py-3">
                  Stock Actuel
                </th>
                <th scope="col" className="px-6 py-3">
                  Seuil
                </th>
                <th scope="col" className="px-6 py-3">
                  Statut
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => {
                const status = getStockStatusInfo(product);
                return (
                  <tr
                    key={product.id}
                    className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                  >
                    <th
                      scope="row"
                      className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white"
                    >
                      <div className="flex items-center">
                        <img
                          src={
                            product.imageUrl ||
                            'https://picsum.photos/seed/default/80/80'
                          }
                          alt={product.name}
                          className="w-10 h-10 rounded-md mr-4 object-cover"
                        />
                        <span>{product.name}</span>
                      </div>
                    </th>
                    <td className="px-6 py-4">{product.category}</td>
                    <td className="px-6 py-4 font-bold text-lg">
                      {product.stock}
                    </td>
                    <td className="px-6 py-4">
                      {product.stockThreshold ?? '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${status.className}`}
                      >
                        {status.text}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() =>
                          navigate(`/stock/ajustement/${product.id}`)
                        }
                        className="font-medium text-green-600 dark:text-green-500 hover:underline"
                      >
                        Ajuster
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-10 text-gray-500 dark:text-gray-400"
                  >
                    Aucun produit trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default StockList;
