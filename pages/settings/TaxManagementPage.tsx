import React, { useState } from 'react';
import { useTax } from '../../context/TaxContext';
import type { TaxRate } from '@/types';
import { useProducts } from '../../context/ProductContext';
import { useNotification } from '../../context/NotificationContext';
import ConfirmationModal from '../../components/ConfirmationModal';
import {
  PencilSquareIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  TagIcon,
} from '../../components/icons/Icons';

const TaxManagementPage: React.FC = () => {
  const { taxRates, addTaxRate, updateTaxRate, deleteTaxRate } = useTax();
  const { products } = useProducts();
  const { showNotification } = useNotification();

  const initialNewRateState: Omit<TaxRate, 'id'> = {
    name: '',
    rate: 0,
    isDefault: false,
  };
  const [newRate, setNewRate] = useState(initialNewRateState);
  const [editingRate, setEditingRate] = useState<TaxRate | null>(null);
  const [rateToDelete, setRateToDelete] = useState<TaxRate | null>(null);

  const isTaxRateInUse = (id: number): boolean => {
    return products.some(p => p.taxRateId === id);
  };

  const handleAddRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRate.name.trim()) {
      addTaxRate(newRate);
      setNewRate(initialNewRateState);
    }
  };

  const handleUpdateRate = () => {
    if (editingRate) {
      updateTaxRate(editingRate);
      setEditingRate(null);
    }
  };

  const handleDeleteClick = (rate: TaxRate) => {
    if (isTaxRateInUse(Number(rate.id))) {
      showNotification(
        'Ce taux est utilisé par des produits et ne peut pas être supprimé.',
        'error'
      );
      return;
    }
    setRateToDelete(rate);
  };

  const confirmDelete = () => {
    if (rateToDelete) {
      deleteTaxRate(Number(rateToDelete.id));
      setRateToDelete(null);
    }
  };

  const inputClass =
    'block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-lime-500 focus:border-lime-500';

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            Taux de Taxes
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-2">Nom</th>
                  <th className="px-4 py-2">Taux (%)</th>
                  <th className="px-4 py-2">Par défaut</th>
                  <th className="px-4 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {taxRates.map(rate => (
                  <tr key={rate.id} className="border-b dark:border-gray-700">
                    {editingRate?.id === rate.id ? (
                      <>
                        <td className="px-4 py-2">
                          <input
                            type="text"
                            value={editingRate.name}
                            onChange={e =>
                              setEditingRate({
                                ...editingRate,
                                name: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            value={editingRate.rate}
                            onChange={e =>
                              setEditingRate({
                                ...editingRate,
                                rate: Number(e.target.value),
                              })
                            }
                            className={`${inputClass} w-24`}
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="checkbox"
                            checked={editingRate.isDefault}
                            onChange={e =>
                              setEditingRate({
                                ...editingRate,
                                isDefault: e.target.checked,
                              })
                            }
                            className="h-4 w-4 text-lime-600 rounded"
                          />
                        </td>
                        <td className="px-4 py-2 text-right flex gap-2">
                          <button
                            onClick={handleUpdateRate}
                            className="text-lime-500"
                          >
                            <CheckIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => setEditingRate(null)}
                            className="text-red-500"
                          >
                            <XMarkIcon className="h-5 w-5" />
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-2 font-medium text-gray-900 dark:text-white">
                          {rate.name}
                        </td>
                        <td className="px-4 py-2">{rate.rate}%</td>
                        <td className="px-4 py-2">
                          {rate.isDefault ? (
                            <span className="text-lime-500 font-bold">Oui</span>
                          ) : (
                            'Non'
                          )}
                        </td>
                        <td className="px-4 py-2 text-right">
                          <button
                            onClick={() => setEditingRate(rate)}
                            className="text-blue-500 mr-4"
                          >
                            <PencilSquareIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(rate)}
                            disabled={rate.isDefault}
                            className="text-red-500 disabled:text-gray-400"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-fit">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            Ajouter un Taux de Taxe
          </h2>
          <form onSubmit={handleAddRate} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Nom
              </label>
              <input
                type="text"
                placeholder="Ex: TVA Normale"
                value={newRate.name}
                onChange={e => setNewRate({ ...newRate, name: e.target.value })}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Taux (%)
              </label>
              <input
                type="number"
                placeholder="Ex: 20"
                value={newRate.rate}
                onChange={e =>
                  setNewRate({ ...newRate, rate: Number(e.target.value) })
                }
                className={inputClass}
                required
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="isDefault"
                type="checkbox"
                checked={newRate.isDefault}
                onChange={e =>
                  setNewRate({ ...newRate, isDefault: e.target.checked })
                }
                className="h-4 w-4 text-lime-600 rounded"
              />
              <label
                htmlFor="isDefault"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Définir comme taux par défaut
              </label>
            </div>
            <button
              type="submit"
              className="w-full bg-lime-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-lime-700"
            >
              Ajouter
            </button>
          </form>
        </div>
      </div>
      <ConfirmationModal
        isOpen={!!rateToDelete}
        onClose={() => setRateToDelete(null)}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer le taux "${rateToDelete?.name}" ? Cette action est irréversible.`}
      />
    </>
  );
};

export default TaxManagementPage;
