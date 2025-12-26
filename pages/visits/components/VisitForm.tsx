import React, { useState } from 'react';
import { MedicalVisit } from '../../../types';

interface VisitFormProps {
  onSubmit: (formData: Partial<MedicalVisit>) => Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
  initialData?: Partial<MedicalVisit>;
}

const VisitForm: React.FC<VisitFormProps> = ({ 
  onSubmit, 
  onCancel,
  loading = false,
  initialData 
}) => {
  const [formData, setFormData] = useState({
    pvName: initialData?.pvName || '',
    pvType: initialData?.pvType || 'Pharmacie' as const,
    pvStatus: initialData?.pvStatus || 'Nouveau' as const,
    pvAddress: initialData?.pvAddress || '',
    pvQuarter: initialData?.pvQuarter || '',
    city: initialData?.city || '',
    phone: initialData?.phone || '',
    buyerName: initialData?.buyerName || '',
    buyerFunction: initialData?.buyerFunction || '',
    buyerAvailability: initialData?.buyerAvailability || 'Immédiate' as const,
    buyerPresent: initialData?.buyerPresent || false,
    dealerName: initialData?.dealerName || '',
    dealerPhone: initialData?.dealerPhone || '',
    dealerInfluence: initialData?.dealerInfluence || 'Moyenne' as const,
    dealerMotivation: initialData?.dealerMotivation || 'Tiède' as const,
    dealerHasContract: initialData?.dealerHasContract || false,
    dealerSchedule: initialData?.dealerSchedule || [],
    currentStock: initialData?.currentStock || '0' as const,
    photoTaken: initialData?.photoTaken || false,
    activationType: initialData?.activationType || undefined,
    wholesalerName: initialData?.wholesalerName || '',
    notes: initialData?.notes || ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-8 space-y-8">
      {/* Section 1: Point de Vente Information */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">1. Informations du Point de Vente</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du PV <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="pvName"
              value={formData.pvName}
              onChange={handleChange}
              required
              placeholder="Pharmacie Al Amal"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de PV <span className="text-red-500">*</span>
            </label>
            <select
              name="pvType"
              value={formData.pvType}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            >
              <option value="Pharmacie">Pharmacie</option>
              <option value="Parapharmacie">Parapharmacie</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Statut <span className="text-red-500">*</span>
            </label>
            <select
              name="pvStatus"
              value={formData.pvStatus}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            >
              <option value="Nouveau">Nouveau</option>
              <option value="Actif">Actif</option>
              <option value="Dormant">Dormant</option>
              <option value="Sans stock">Sans stock</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ville</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Marrakech"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
            <input
              type="text"
              name="pvAddress"
              value={formData.pvAddress}
              onChange={handleChange}
              placeholder="Rue Mohammed V, Quartier Gueliz"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quartier</label>
            <input
              type="text"
              name="pvQuarter"
              value={formData.pvQuarter}
              onChange={handleChange}
              placeholder="Gueliz"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="0522334455"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Acheteur Information */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">2. Informations Acheteur</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom de l'acheteur</label>
            <input
              type="text"
              name="buyerName"
              value={formData.buyerName}
              onChange={handleChange}
              placeholder="Ahmed Bennani"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fonction</label>
            <input
              type="text"
              name="buyerFunction"
              value={formData.buyerFunction}
              onChange={handleChange}
              placeholder="Pharmacien titulaire"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Disponibilité</label>
            <select
              name="buyerAvailability"
              value={formData.buyerAvailability}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            >
              <option value="Immédiate">Immédiate</option>
              <option value="Occupé(e)">Occupé(e)</option>
              <option value="Absent(e)">Absent(e)</option>
            </select>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="buyerPresent"
              checked={formData.buyerPresent}
              onChange={handleChange}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <label className="ml-2 text-sm font-medium text-gray-700">Acheteur présent</label>
          </div>
        </div>
      </div>

      {/* Section 3: Dealer Information */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">3. Informations Dealer / Vendeur</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom du dealer</label>
            <input
              type="text"
              name="dealerName"
              value={formData.dealerName}
              onChange={handleChange}
              placeholder="Fatima Zahra"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone dealer</label>
            <input
              type="tel"
              name="dealerPhone"
              value={formData.dealerPhone}
              onChange={handleChange}
              placeholder="0661234567"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Influence</label>
            <select
              name="dealerInfluence"
              value={formData.dealerInfluence}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            >
              <option value="Forte">Forte</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Faible">Faible</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Motivation</label>
            <select
              name="dealerMotivation"
              value={formData.dealerMotivation}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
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
              checked={formData.dealerHasContract}
              onChange={handleChange}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <label className="ml-2 text-sm font-medium text-gray-700">A un contrat</label>
          </div>
        </div>
      </div>

      {/* Section 4: Stock et Activation */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">4. Stock et Activation</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stock actuel <span className="text-red-500">*</span>
            </label>
            <select
              name="currentStock"
              value={formData.currentStock}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            >
              <option value="0">0</option>
              <option value="1-5">1-5</option>
              <option value="5-10">5-10</option>
              <option value="10+">10+</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type d'activation</label>
            <select
              name="activationType"
              value={formData.activationType || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            >
              <option value="">-- Sélectionner --</option>
              <option value="Pack vendu">Pack vendu</option>
              <option value="Mise en place via grossiste">Mise en place via grossiste</option>
              <option value="Dealer obtenu">Dealer obtenu</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom du grossiste</label>
            <input
              type="text"
              name="wholesalerName"
              value={formData.wholesalerName}
              onChange={handleChange}
              placeholder="Grossiste XYZ"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="photoTaken"
              checked={formData.photoTaken}
              onChange={handleChange}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <label className="ml-2 text-sm font-medium text-gray-700">Photo prise</label>
          </div>
        </div>
      </div>

      {/* Section 5: Notes */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">5. Notes</h2>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={4}
          placeholder="Notes supplémentaires sur la visite..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-4 pt-6 border-t">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 font-semibold transition"
          >
            Annuler
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold transition"
        >
          {loading ? 'Enregistrement...' : 'Enregistrer la visite'}
        </button>
      </div>
    </form>
  );
};

export default VisitForm;
