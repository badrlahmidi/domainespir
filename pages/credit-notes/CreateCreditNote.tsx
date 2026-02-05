import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrders } from '../../context/OrderContext';
import { useCreditNotes } from '../../context/CreditNoteContext';
import { useNotification } from '../../context/NotificationContext';
import type { CartItem } from '@/types';

const CreateCreditNote: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { getOrderById } = useOrders();
  const { addCreditNote } = useCreditNotes();
  const { showNotification } = useNotification();

  const order = useMemo(() => getOrderById(orderId!), [orderId, getOrderById]);

  const [itemsToReturn, setItemsToReturn] = useState<CartItem[]>([]);
  const [reason, setReason] = useState('');
  const [restock, setRestock] = useState(true);

  useEffect(() => {
    if (order) {
      // Initialize items with quantity 0
      setItemsToReturn(order.items.map(item => ({ ...item, quantity: 0 })));
    } else {
      showNotification('Commande non trouvée.', 'error');
      navigate('/commandes/liste');
    }
  }, [order, navigate, showNotification]);

  const handleQuantityChange = (productId: number, newQuantity: number) => {
    const originalItem = order?.items.find(item => item.id === productId);
    if (!originalItem) return;

    const quantity = Math.max(0, Math.min(originalItem.quantity, newQuantity));

    setItemsToReturn(currentItems =>
      currentItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const totalCredit = useMemo(() => {
    return itemsToReturn.reduce((acc, item) => {
      const originalItem = order?.items.find(i => i.id === item.id);
      if (!originalItem) return acc;
      // Calculate total based on the final price paid in the order (TTC)
      const pricePerUnitHT =
        originalItem.price * (1 - originalItem.discount / 100);
      const pricePerUnitTTC = pricePerUnitHT * (1 + originalItem.taxRate / 100);
      return acc + pricePerUnitTTC * item.quantity;
    }, 0);
  }, [itemsToReturn, order]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalItemsToReturn = itemsToReturn.filter(item => item.quantity > 0);

    if (!order) {
      showNotification(
        "Erreur: Impossible de trouver la commande d'origine.",
        'error'
      );
      return;
    }
    if (finalItemsToReturn.length === 0) {
      showNotification(
        'Veuillez sélectionner au moins un article à retourner.',
        'error'
      );
      return;
    }
    if (!reason.trim()) {
      showNotification(
        'Veuillez spécifier une raison pour le retour.',
        'error'
      );
      return;
    }

    addCreditNote(order, finalItemsToReturn, reason, restock);
    // Success notification is handled in the context
    navigate(`/avoirs/liste`);
  };

  if (!order) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
        Créer un Avoir
      </h1>
      <p className="text-lg text-gray-500 dark:text-gray-400 mb-6">
        Basé sur la Commande{' '}
        <span className="font-semibold text-lime-600">{order.id}</span>
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
      >
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
          Articles à Retourner
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          Spécifiez la quantité pour chaque article que le client retourne. La
          quantité ne peut pas dépasser celle de la commande d'origine.
        </p>

        <div className="overflow-x-auto mb-6">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Article
                </th>
                <th scope="col" className="px-6 py-3 text-center">
                  Qté Commandée
                </th>
                <th scope="col" className="px-6 py-3 text-center">
                  Qté à Retourner
                </th>
              </tr>
            </thead>
            <tbody>
              {order.items.map(item => (
                <tr
                  key={item.id}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                >
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                    {item.name}
                  </td>
                  <td className="px-6 py-4 text-center">{item.quantity}</td>
                  <td className="px-6 py-4 text-center w-40">
                    <input
                      type="number"
                      min="0"
                      max={item.quantity}
                      value={
                        itemsToReturn.find(i => i.id === item.id)?.quantity ?? 0
                      }
                      onChange={e =>
                        handleQuantityChange(
                          Number(item.id),
                          parseInt(e.target.value, 10)
                        )
                      }
                      className="w-24 p-2 text-center border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label
              htmlFor="reason"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Raison du retour
            </label>
            <textarea
              id="reason"
              value={reason}
              onChange={e => setReason(e.target.value)}
              rows={4}
              className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-lime-500"
              placeholder="Ex: Produit défectueux, erreur de commande..."
            />
          </div>
          <div>
            <div className="font-medium text-gray-700 dark:text-gray-300 mb-2">
              Options
            </div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={restock}
                onChange={e => setRestock(e.target.checked)}
                className="h-4 w-4 text-lime-600 border-gray-300 rounded focus:ring-lime-500"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Réintégrer les articles retournés au stock
              </span>
            </label>
            <div className="mt-4 bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex justify-between text-lg font-bold">
                <span className="text-gray-800 dark:text-white">
                  Total de l'Avoir (TTC) :
                </span>
                <span className="text-yellow-600 dark:text-yellow-400">
                  {totalCredit.toFixed(2)} MAD
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 border-t border-gray-200 dark:border-gray-700 pt-6">
          <button
            type="button"
            onClick={() => navigate(`/commandes/consulter/${orderId}`)}
            className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-300"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="bg-lime-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-lime-700"
          >
            Créer l'Avoir
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCreditNote;
