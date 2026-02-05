import React, { useState } from 'react';
import {
  Client,
  PVType,
  PVStatus,
  BuyerAvailability,
  DealerInfluence,
  DealerMotivation,
  CurrentStock,
  ActivationType,
} from '@/types';

interface ClientFormProps {
  onSubmit: (formData: Partial<Client>) => Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
  initialData?: Partial<Client>;
}

const ClientForm: React.FC<ClientFormProps> = ({
  onSubmit,
  onCancel,
  loading = false,
  initialData,
}) => {
  const [formData, setFormData] = useState({
    pvName: initialData?.pvName || '',
    pvType: initialData?.pvType || ('Pharmacie' as PVType),
    pvStatus: initialData?.pvStatus || ('Nouveau' as PVStatus),
    pvAddress: initialData?.pvAddress || '',
    pvQuarter: initialData?.pvQuarter || '',
    city: initialData?.city || '',
    phone: initialData?.phone || '',
    // ✨ Nouveaux champs Gérant
    managerName: initialData?.managerName || '',
    managerPhone: initialData?.managerPhone || '',
    // Acheteur Information
    buyerName: initialData?.buyerName || '',
    buyerFunction: initialData?.buyerFunction || '',
    buyerAvailability:
      initialData?.buyerAvailability || ('Immédiate' as BuyerAvailability),
    buyerPresent: initialData?.buyerPresent || false,
    // Dealer Information
    dealerName: initialData?.dealerName || '',
    dealerPhone: initialData?.dealerPhone || '',
    dealerInfluence:
      initialData?.dealerInfluence || ('Moyenne' as DealerInfluence),
    dealerMotivation:
      initialData?.dealerMotivation || ('Tiède' as DealerMotivation),
    dealerHasContract: initialData?.dealerHasContract || false,
    dealerSchedule: initialData?.dealerSchedule || [],
    // Stock et Activation
    currentStock: initialData?.currentStock || ('0' as CurrentStock),
    photoTaken: initialData?.photoTaken || false,
    activationType: initialData?.activationType || undefined,
    wholesalerName: initialData?.wholesalerName || '',
    notes: initialData?.notes || '',
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 space-y-8"
    >
      {/* Section 1: Point de Vente Information */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          1. Informations du Point de Vente
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nom du PV <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="pvName"
              value={formData.pvName}
              onChange={handleChange}
              required
              placeholder="Pharmacie Al Amal"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type de PV <span className="text-red-500">*</span>
            </label>
            <select
              name="pvType"
              value={formData.pvType}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="Pharmacie">Pharmacie</option>
              <option value="Parapharmacie">Parapharmacie</option>
              <option value="Grossiste Pharmacie">Grossiste Pharmacie</option>
              <option value="Grossiste Parapharmacie">
                Grossiste Parapharmacie
              </option>
              <option value="Divers">Divers</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Statut <span className="text-red-500">*</span>
            </label>
            <select
              name="pvStatus"
              value={formData.pvStatus}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="Nouveau">Nouveau</option>
              <option value="Actif">Actif</option>
              <option value="Dormant">Dormant</option>
              <option value="Sans stock">Sans stock</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ville
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Marrakech"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Adresse
            </label>
            <input
              type="text"
              name="pvAddress"
              value={formData.pvAddress}
              onChange={handleChange}
              placeholder="Rue Mohammed V, Quartier Gueliz"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Quartier
            </label>
            <input
              type="text"
              name="pvQuarter"
              value={formData.pvQuarter}
              onChange={handleChange}
              placeholder="Gueliz"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Téléphone PV
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="0522334455"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Sous-section Informations Gérant ✨ */}
        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
          <h3 className="text-md font-semibold text-lime-600 dark:text-lime-400 mb-4 uppercase tracking-wider">
            Informations du Gérant
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom du gérant
              </label>
              <input
                type="text"
                name="managerName"
                value={formData.managerName}
                onChange={handleChange}
                placeholder="Nom complet"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Téléphone gérant
              </label>
              <input
                type="tel"
                name="managerPhone"
                value={formData.managerPhone}
                onChange={handleChange}
                placeholder="06XXXXXXXX"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Acheteur Information */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          2. Informations Acheteur
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nom de l'acheteur
            </label>
            <input
              type="text"
              name="buyerName"
              value={formData.buyerName}
              onChange={handleChange}
              placeholder="Ahmed Bennani"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Fonction
            </label>
            <input
              type="text"
              name="buyerFunction"
              value={formData.buyerFunction}
              onChange={handleChange}
              placeholder="Pharmacien titulaire"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Disponibilité
            </label>
            <select
              name="buyerAvailability"
              value={formData.buyerAvailability}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="Immédiate">Immédiate</option>
              <option value="Occupé(e)">Occupé(e)</option>
              <option value="Absent(e)">Absent(e)</option>
            </select>
          </div>

          <div className="flex items-center pt-8">
            <input
              type="checkbox"
              name="buyerPresent"
              id="buyerPresent"
              checked={formData.buyerPresent}
              onChange={handleChange}
              className="w-4 h-4 text-lime-600 border-gray-300 rounded focus:ring-lime-500"
            />
            <label
              htmlFor="buyerPresent"
              className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Acheteur présent
            </label>
          </div>
        </div>
      </div>

      {/* Section 3: Dealer Information */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          3. Informations Dealer / Vendeur
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nom du dealer
            </label>
            <input
              type="text"
              name="dealerName"
              value={formData.dealerName}
              onChange={handleChange}
              placeholder="Fatima Zahra"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Téléphone dealer
            </label>
            <input
              type="tel"
              name="dealerPhone"
              value={formData.dealerPhone}
              onChange={handleChange}
              placeholder="0661234567"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Influence
            </label>
            <select
              name="dealerInfluence"
              value={formData.dealerInfluence}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="Forte">Forte</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Faible">Faible</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Motivation
            </label>
            <select
              name="dealerMotivation"
              value={formData.dealerMotivation}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="Chaude">Chaude</option>
              <option value="Tiède">Tiède</option>
              <option value="Froide">Froide</option>
            </select>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="dealerHasContract"
              id="dealerHasContract"
              checked={formData.dealerHasContract}
              onChange={handleChange}
              className="w-4 h-4 text-lime-600 border-gray-300 rounded focus:ring-lime-500"
            />
            <label
              htmlFor="dealerHasContract"
              className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              A un contrat
            </label>
          </div>
        </div>
      </div>

      {/* Section 4: Stock et Activation */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          4. Stock et Activation
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Stock actuel <span className="text-red-500">*</span>
            </label>
            <select
              name="currentStock"
              value={formData.currentStock}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="0">0</option>
              <option value="1-5">1-5</option>
              <option value="5-10">5-10</option>
              <option value="10+">10+</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type d'activation
            </label>
            <select
              name="activationType"
              value={formData.activationType || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">-- Sélectionner --</option>
              <option value="Pack vendu">Pack vendu</option>
              <option value="Mise en place via grossiste">
                Mise en place via grossiste
              </option>
              <option value="Dealer obtenu">Dealer obtenu</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nom du grossiste
            </label>
            <input
              type="text"
              name="wholesalerName"
              value={formData.wholesalerName}
              onChange={handleChange}
              placeholder="Grossiste XYZ"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="photoTaken"
              id="photoTaken"
              checked={formData.photoTaken}
              onChange={handleChange}
              className="w-4 h-4 text-lime-600 border-gray-300 rounded focus:ring-lime-500"
            />
            <label
              htmlFor="photoTaken"
              className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Photo prise
            </label>
          </div>
        </div>
      </div>

      {/* Section 5: Notes */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          5. Notes
        </h2>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={4}
          placeholder="Notes supplémentaires..."
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 font-semibold transition"
          >
            Annuler
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-lime-600 text-white px-6 py-3 rounded-lg hover:bg-lime-700 disabled:opacity-50 font-semibold transition"
        >
          {loading ? 'Enregistrement...' : 'Enregistrer le client'}
        </button>
      </div>
    </form>
  );
};

export default ClientForm;
