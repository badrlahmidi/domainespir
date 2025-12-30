import React, { useState, useEffect } from 'react';
import type { Client, PVType, PVStatus } from '../../types';
import { NewClient } from '../../context/ClientContext';

interface ClientFormProps {
  onSubmit: (client: NewClient | Client) => void;
  initialData?: Client;
  isSubmitting?: boolean;
}

// ✨ MISE À JOUR: Ajout des nouveaux types PV
const pvTypes: PVType[] = [
  'Pharmacie',
  'Parapharmacie',
  'Grossiste Pharmacie',
  'Grossiste Parapharmacie',
  'Divers'
];

const pvStatuses: PVStatus[] = ['Nouveau', 'Actif', 'Dormant', 'Sans stock'];

const ClientForm: React.FC<ClientFormProps> = ({ onSubmit, initialData, isSubmitting }) => {
  const [client, setClient] = useState<NewClient | Client>(
    initialData || {
      pvName: '',
      pvType: 'Pharmacie',
      pvStatus: 'Nouveau',
      pvAddress: '',
      pvQuarter: '',
      city: '',
      phone: '',
      buyerName: '',
      buyerFunction: '',
      buyerAvailability: '',
      dealerName: '',
      dealerPhone: '',
      dealerInfluence: '',
      dealerMotivation: '',
      dealerSchedule: '',
      dealerContractInfo: '',
      dealerHasContract: false,
      currentStock: '',
      activationType: '',
      wholesalerName: '',
      selectedPack: undefined,
        currentStock: '0',
            notes: ''}
  );

  useEffect(() => {
    if (initialData) {
      setClient(initialData);
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setClient(prev => ({ ...prev, [name]: checked }));
    } else {
      setClient(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(client);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Section 1: Informations Point de Vente */}
      <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 border-b pb-2">
          📍 Informations Point de Vente
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="pvName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nom du PV <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="pvName"
              id="pvName"
              value={client.pvName}
              onChange={handleChange}
              required
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="pvType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Type de PV <span className="text-red-500">*</span>
            </label>
            <select
              name="pvType"
              id="pvType"
              value={client.pvType}
              onChange={handleChange}
              required
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            >
              {pvTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pvStatus" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Statut <span className="text-red-500">*</span>
            </label>
            <select
              name="pvStatus"
              id="pvStatus"
              value={client.pvStatus}
              onChange={handleChange}
              required
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            >
              {pvStatuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Ville <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="city"
              id="city"
              value={client.city}
              onChange={handleChange}
              required
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="pvAddress" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Adresse
            </label>
            <input
              type="text"
              name="pvAddress"
              id="pvAddress"
              value={client.pvAddress || ''}
              onChange={handleChange}
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="pvQuarter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Quartier
            </label>
            <input
              type="text"
              name="pvQuarter"
              id="pvQuarter"
              value={client.pvQuarter || ''}
              onChange={handleChange}
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Téléphone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              id="phone"
              value={client.phone}
              onChange={handleChange}
              required
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Informations Acheteur */}
      <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 border-b pb-2">
          👤 Informations Acheteur
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="buyerName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nom de l'acheteur
            </label>
            <input
              type="text"
              name="buyerName"
              id="buyerName"
              value={client.buyerName || ''}
              onChange={handleChange}
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="buyerFunction" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fonction
            </label>
            <input
              type="text"
              name="buyerFunction"
              id="buyerFunction"
              value={client.buyerFunction || ''}
              onChange={handleChange}
              placeholder="Ex: Pharmacien titulaire"
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="buyerAvailability" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Disponibilité
            </label>
            <input
              type="text"
              name="buyerAvailability"
              id="buyerAvailability"
              value={client.buyerAvailability || ''}
              onChange={handleChange}
              placeholder="Ex: Matin 9h-12h"
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Informations Dealer */}
      <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 border-b pb-2">
          🤝 Informations Dealer
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="dealerName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nom du dealer
            </label>
            <input
              type="text"
              name="dealerName"
              id="dealerName"
              value={client.dealerName || ''}
              onChange={handleChange}
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="dealerPhone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Téléphone dealer
            </label>
            <input
              type="tel"
              name="dealerPhone"
              id="dealerPhone"
              value={client.dealerPhone || ''}
              onChange={handleChange}
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="dealerInfluence" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Influence
            </label>
            <input
              type="text"
              name="dealerInfluence"
              id="dealerInfluence"
              value={client.dealerInfluence || ''}
              onChange={handleChange}
              placeholder="Ex: Forte, Moyenne, Faible"
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="dealerMotivation" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Motivation
            </label>
            <input
              type="text"
              name="dealerMotivation"
              id="dealerMotivation"
              value={client.dealerMotivation || ''}
              onChange={handleChange}
              placeholder="Ex: Intéressé par nouveaux produits"
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="dealerSchedule" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Horaires
            </label>
            <input
              type="text"
              name="dealerSchedule"
              id="dealerSchedule"
              value={client.dealerSchedule || ''}
              onChange={handleChange}
              placeholder="Ex: 10h-17h"
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="dealerContractInfo" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Informations contrat
            </label>
            <input
              type="text"
              name="dealerContractInfo"
              id="dealerContractInfo"
              value={client.dealerContractInfo || ''}
              onChange={handleChange}
              placeholder="Ex: Contrat en cours jusqu'au..."
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="dealerHasContract"
                id="dealerHasContract"
                checked={client.dealerHasContract || false}
                onChange={handleChange}
                className="mr-2 h-4 w-4 text-lime-600 focus:ring-lime-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Le dealer a un contrat
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Section 4: Stock et Activation */}
      <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 border-b pb-2">
          📦 Stock et Activation
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="currentStock" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Stock actuel <span className="text-red-500">*</span>
            </label>
            <select
              name="currentStock"
              id="currentStock"
              value={client.currentStock}
              onChange={handleChange}
              required
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            >
              <option value="0">0 (Aucun stock)</option>
              <option value="1-5">1-5 unités</option>
              <option value="5-10">5-10 unités</option>
              <option value="10+">10+ unités</option>
            </select>/>
          </div>

          <div>
            <label htmlFor="activationType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Type d'activation
            </label>
            <input
              type="text"
              name="activationType"
              id="activationType"
              value={client.activationType || ''}
              onChange={handleChange}
              placeholder="Ex: Activation standard"
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>

          <div>
            <label htmlFor="wholesalerName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nom du grossiste
            </label>
            <input
              type="text"
              name="wholesalerName"
              id="wholesalerName"
              value={client.wholesalerName || ''}
              onChange={handleChange}
              placeholder="Ex: Grossiste ABC"
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            />
          </div>
        </div>
      </div>

      {/* Section 5: Notes */}
      <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 border-b pb-2">
          📝 Notes
        </h3>
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Notes additionnelles
          </label>
          <textarea
            name="notes"
            id="notes"
            value={client.notes || ''}
            onChange={handleChange}
            rows={4}
            placeholder="Autres informations importantes..."
            className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
          />
        </div>
      </div>

      {/* Bouton de soumission */}
      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-lime-600 hover:bg-lime-700 text-white font-bold py-3 px-8 rounded-lg shadow-md transition duration-300 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Enregistrement...' : (initialData ? 'Mettre à jour le client' : 'Ajouter le client')}
        </button>
      </div>
    </form>
  );
};

export default ClientForm;
