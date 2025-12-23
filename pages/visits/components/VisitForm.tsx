import React, { useState } from 'react';
import { MedicalVisit } from '../../types';

interface VisitFormProps {
  onSubmit: (formData: Partial<MedicalVisit>) => Promise<void>;
  loading?: boolean;
}

const VisitForm: React.FC<VisitFormProps> = ({ onSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    delegateName: '',
    pvName: '',
    pvType: 'Pharmacie' as const,
    pvStatus: 'Nouveau' as const,
    delegateName: '',
    buyerAvailability: 'Immédiate' as const,
    dealerName: '',
    dealerInfluence: 'Moyenne' as const,
    dealerMotivation: 'Tiède' as const,
    currentStock: '1-5' as const,
    activationType: 'Pack vendu' as const,
    notes: '',
          pvPhone: '',
          pvCity: '','
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-8 space-y-8">
      {/* Section 1: Point de Vente */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Section 1: Point de Vente</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom Point de Vente *</label>
            <input
              type="text"
              name="pvName"
              value={formData.pvName}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type de PV *</label>
            <select
              name="pvType"
              value={formData.pvType}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option>Pharmacie</option>
              <option>Parapharmacie</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Statut PV *</label>
            <select
              name="pvStatus"
              value={formData.pvStatus}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option>Nouveau</option>
              <option>Actif</option>
              <option>Dormant</option>
              <option>Sans stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: Décideur */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Section 2: Décideur d'Achat</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom Décideur</label>
            <input
              type="text"
              name="delegateName"
              value={formData.delegateName}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Disponibilité</label>
            <select
              name="buyerAvailability"
              value={formData.buyerAvailability}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option>Immédiate</option>
              <option>Occupé(e)</option>
              <option>Absent(e)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: Dealer */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Section 3: Dealer (Vendeur Influant)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom Dealer</label>
            <input
              type="text"
              name="dealerName"
              value={formData.dealerName}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Influence</label>
            <select
              name="dealerInfluence"
              value={formData.dealerInfluence}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option>Forte</option>
              <option>Moyenne</option>
              <option>Faible</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Motivation</label>
            <select
              name="dealerMotivation"
              value={formData.dealerMotivation}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option>Chaude</option>
              <option>Tiède</option>
              <option>Froide</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: Stock */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Section 4: Stock Actuel</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Quantité en Stock *</label>
          <select
            name="currentStock"
            value={formData.currentStock}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="0">0</option>
            <option value="1-5">1-5</option>
            <option value="5-10">5-10</option>
            <option value="10+">10+</option>
          </select>
        </div>
      </div>

      {/* Section 5: Activation */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Section 5: Type d'Activation</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Activation *</label>
          <select
            name="activationType"
            value={formData.activationType}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option>Pack vendu</option>
            <option>Mise en place via grossiste</option>
            <option>Dealer obtenu</option>
          </select>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Notes Supplémentaires</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />
        
        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone du PV</label>
          <input
            type="tel"
            name="pvPhone"
            value={formData.pvPhone}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
        </div>

        {/* City */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Ville du PV</label>
          <input
            type="text"
            name="pvCity"
            value={formData.pvCity}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
        </div>
      </div>

      {/* Submit */}
      <div className="flex gap-4 pt-6 border-t">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Enregistrement...' : 'Enregistrer Visite'}
        </button>
      </div>
    </form>
  );
};

export default VisitForm;
