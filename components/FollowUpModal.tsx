import React, { useState, useEffect, useMemo } from 'react';
import type { Order, FollowUpCreationData } from '@/types';
import { useProducts } from '../context/ProductContext';
import { XMarkIcon, BoltIcon } from './icons/Icons';

interface FollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
  onConfirm: (followUpData: FollowUpCreationData[]) => void;
}

interface ReminderSetup {
  key: string; // `${orderId}-${productId}`
  lastOrderId: string | number;
  clientId: string | number;
  clientName: string;
  salesperson: string;
  productId: string | number;
  productName: string;
  lastOrderQuantity: number;
  lastOrderDate: string;
  reminderDate: string;
  enabled: boolean;
}

const FollowUpModal: React.FC<FollowUpModalProps> = ({
  isOpen,
  onClose,
  orders,
  onConfirm,
}) => {
  const { getProductById } = useProducts();
  const [reminders, setReminders] = useState<ReminderSetup[]>([]);

  useEffect(() => {
    if (isOpen && orders.length > 0) {
      const initialReminders: ReminderSetup[] = [];
      orders.forEach(order => {
        order.items.forEach(item => {
          const product = getProductById(Number(item.id));
          if (
            product?.estimatedDailyConsumption &&
            product.estimatedDailyConsumption > 0
          ) {
            const daysToRunOut =
              item.quantity / product.estimatedDailyConsumption;
            const runOutDate = new Date(order.date);
            runOutDate.setDate(runOutDate.getDate() + Math.round(daysToRunOut));

            initialReminders.push({
              key: `${order.id}-${item.id}`,
              lastOrderId: order.id,
              clientId: order.client.id,
              clientName: order.client.pvName,
              salesperson: order.salesperson,
              productId: item.id,
              productName: item.name,
              lastOrderQuantity: item.quantity,
              lastOrderDate: order.date,
              reminderDate: runOutDate.toISOString().split('T')[0],
              enabled: true,
            });
          }
        });
      });
      setReminders(initialReminders);
    } else {
      setReminders([]);
    }
  }, [isOpen, orders, getProductById]);

  const handleToggleEnable = (key: string) => {
    setReminders(prev =>
      prev.map(r => (r.key === key ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleDateChange = (key: string, newDate: string) => {
    setReminders(prev =>
      prev.map(r => (r.key === key ? { ...r, reminderDate: newDate } : r))
    );
  };

  const handleConfirm = () => {
    const followUpData = reminders
      .filter(r => r.enabled)
      .map(({ key, enabled, ...rest }) => ({ ...rest }));
    onConfirm(followUpData);
  };

  const handleValidateWithoutReminders = () => {
    onConfirm([]);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BoltIcon className="h-6 w-6 text-yellow-500" />
            Configurer les Rappels de Suivi
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {reminders.length > 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Ajustez les dates de rappel suggérées pour chaque produit ou
                désactivez le rappel si nécessaire.
              </p>
              {reminders.map(r => (
                <div
                  key={r.key}
                  className={`p-4 rounded-lg transition-all duration-300 ${r.enabled ? 'bg-gray-50 dark:bg-gray-700' : 'bg-gray-200 dark:bg-gray-700/50 opacity-60'}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-gray-800 dark:text-white">
                        {r.clientName}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {r.productName} (Qté: {r.lastOrderQuantity})
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={r.enabled}
                      onChange={() => handleToggleEnable(r.key)}
                      className="h-5 w-5 text-lime-600 rounded focus:ring-lime-500"
                    />
                  </div>
                  <div className="mt-2">
                    <label
                      htmlFor={`date-${r.key}`}
                      className="block text-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Date de rappel
                    </label>
                    <input
                      type="date"
                      id={`date-${r.key}`}
                      value={r.reminderDate}
                      onChange={e => handleDateChange(r.key, e.target.value)}
                      disabled={!r.enabled}
                      className="mt-1 p-2 w-full sm:w-1/2 border border-gray-300 rounded-lg dark:bg-gray-600 dark:border-gray-500 disabled:opacity-50"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-gray-500 dark:text-gray-400">
                Aucun produit dans cette commande n'est configuré pour le suivi
                automatique.
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                Vous pouvez valider la commande directement.
              </p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-end gap-3 bg-gray-50 dark:bg-gray-800/50">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-4 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleValidateWithoutReminders}
            className="py-2 px-4 rounded-lg font-semibold bg-blue-500 text-white hover:bg-blue-600"
          >
            Valider sans Rappels
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="py-2 px-4 rounded-lg font-semibold bg-lime-600 text-white hover:bg-lime-700"
            disabled={reminders.length === 0 && orders.length > 0}
          >
            Confirmer et Valider
          </button>
        </div>
      </div>
    </div>
  );
};

export default FollowUpModal;
