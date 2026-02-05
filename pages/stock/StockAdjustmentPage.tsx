import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import { useStock } from '../../context/StockContext';
import { useNotification } from '../../context/NotificationContext';

const StockAdjustmentPage: React.FC = () => {
  const { products } = useProducts();
  const { adjustments, addAdjustment } = useStock();
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [selectedProductId, setSelectedProductId] = useState<string>(
    productId || ''
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [type, setType] = useState<'Ajout' | 'Retrait'>('Ajout');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (productId) {
      setSelectedProductId(productId);
    }
  }, [productId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || quantity <= 0) {
      showNotification(
        'Veuillez remplir tous les champs correctement.',
        'error'
      );
      return;
    }

    const success = addAdjustment({
      productId: Number(selectedProductId),
      quantity,
      type,
      reason,
    });

    if (success) {
      // Reset form only on success
      setSelectedProductId(productId || '');
      setQuantity(1);
      setType('Ajout');
      setReason('');

      if (productId) {
        navigate('/stock/liste');
      }
    }
  };

  return (
    <div className="container mx-auto space-y-8">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
          Ajustement de Stock
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-2">
              <label
                htmlFor="product"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Produit
              </label>
              <select
                id="product"
                value={selectedProductId}
                onChange={e => setSelectedProductId(e.target.value)}
                required
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              >
                <option value="" disabled>
                  Sélectionner un produit
                </option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="quantity"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Quantité
              </label>
              <input
                type="number"
                id="quantity"
                value={quantity}
                onChange={e => setQuantity(Number(e.target.value))}
                min="1"
                required
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Type
              </label>
              <div className="mt-2 flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="Ajout"
                    checked={type === 'Ajout'}
                    onChange={() => setType('Ajout')}
                    className="focus:ring-green-500 h-4 w-4 text-green-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700 dark:text-gray-300">
                    Ajout
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="Retrait"
                    checked={type === 'Retrait'}
                    onChange={() => setType('Retrait')}
                    className="focus:ring-red-500 h-4 w-4 text-red-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700 dark:text-gray-300">
                    Retrait
                  </span>
                </label>
              </div>
            </div>
          </div>
          <div>
            <label
              htmlFor="reason"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Raison / Note
            </label>
            <input
              type="text"
              id="reason"
              value={reason}
              onChange={e => setReason(e.target.value)}
              required
              placeholder="Ex: Réception commande fournisseur, Perte, Inventaire..."
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
            />
          </div>
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300 ease-in-out"
            >
              Valider l'ajustement
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
          Historique des Mouvements de Stock
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Date
                </th>
                <th scope="col" className="px-6 py-3">
                  Produit
                </th>
                <th scope="col" className="px-6 py-3">
                  Type
                </th>
                <th scope="col" className="px-6 py-3">
                  Quantité
                </th>
                <th scope="col" className="px-6 py-3">
                  Raison
                </th>
                <th scope="col" className="px-6 py-3">
                  Utilisateur
                </th>
              </tr>
            </thead>
            <tbody>
              {adjustments.map(adj => (
                <tr
                  key={adj.id}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  <td className="px-6 py-4">{adj.date}</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                    {adj.productName}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`font-semibold ${adj.type === 'Ajout' ? 'text-green-600' : 'text-red-600'}`}
                    >
                      {adj.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold">{adj.quantity}</td>
                  <td className="px-6 py-4">{adj.reason}</td>
                  <td className="px-6 py-4">{adj.user}</td>
                </tr>
              ))}
              {adjustments.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-10 text-gray-500 dark:text-gray-400"
                  >
                    Aucun mouvement de stock enregistré.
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
export default StockAdjustmentPage;
