import React, { useState } from 'react';
import { MedicalVisit } from '../../types';

interface Dealer {
  id: string;
  user_metadata?: {
    name?: string;
  };
  email?: string;
}

interface VisitFormProps {
  onSubmit: (formData: Partial<MedicalVisit>) => Promise<void>;
  loading?: boolean;
  dealers?: Dealer[];
  dealersLoading?: boolean;
}

const VisitForm: React.FC<VisitFormProps> = ({ onSubmit, loading = false, dealers = [], dealersLoading = false }) => {
  const [formData, setFormData] = useState({
    delegate_name: '',
    pv_name: '',
    pv_type: 'Pharmacie' as const,
    pv_status: 'Nouveau' as const,
    buyer_name: '',
    buyer_availability: 'Immédiate' as const,
    dealer_name: '',
    dealer_influence: 'Moyenne' as const,
    dealer_motivation: 'Tiède' as const,
    current_stock: '1-5' as const,
    activation_type: 'Pack vendu' as const,
    notes: '',
    pv_phone: '',
    pv_city: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const getDealerDisplayName = (dealer: Dealer): string => {
    return dealer.user_metadata?.name || dealer.email || 'Unknown';
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-8 space-y-8">
      {/* Section 1: Point de Vente / Client Information */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Section 1: Point de Vente (PV)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom Point de Vente *</label>
            <input
              type="text"
              name="pv_name"
              value={formData.pv_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type de PV *</label>
            <select
              name="pv_type"
              value={formData.pv_type}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            >
              <option>Pharmacie</option>
              <option>Parapharmacie</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Statut PV *</label>
            <select
              name="pv_status"
              value={formData.pv_status}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            >
              <option>Nouveau</option>
              <option>Actif</option>
              <option>Dormant</option>
              <option>Sans stock</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone du PV</label>
            <input
              type="tel"
              name="pv_phone"
              value={formData.pv_phone}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Ville du PV</label>
            <input
              type="text"
              name="pv_city"
              value={formData.pv_city}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Client / Décideur Information */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Section 2: Décideur / Client (LEFT)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom Décideur (Client Name)</label>
            <input
              type="text"
              name="delegate_name"
              value={formData.delegate_name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Disponibilité</label>
            <select
              name="buyer_availability"
              value={formData.buyer_availability}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            >
              <option>Immédiate</option>
              <option>Occupé(e)</option>
              <option>Absent(e)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom Acheteur (Buyer Name)</label>
            <input
              type="text"
              name="buyer_name"
              value={formData.buyer_name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Dealer Selection */}
      <div className="border-b pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Section 3: Dealer / Vendeur Influant (RIGHT)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sélectionner Dealer</label>
            {dealersLoading ? (
              <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500">
                Chargement des dealers...
              </div>
            ) : (
              <select
                name="dealer_name"
                value={formData.dealer_name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              >
                <option value="">-- Sélectionner un dealer --</option>
                {dealers.length > 0 ? (
                  dealers.map((dealer) => (
                    <option key={dealer.id} value={dealer.id}>
                      {getDealerDisplayName(dealer)}
                    </option>
                  ))
                ) : (
                  <option disabled>Aucun dealer disponible</option>
                )}
              </select>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Influence</label>
            <select
              name="dealer_influence"
              value={formData.dealer_influence}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            >
              <option>Forte</option>
              <option>Moyenne</option>
              <option>Faible</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Motivation</label>
            <select
              name="dealer_motivation"
              value={formData.dealer_motivation}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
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
        <h2 className="text-xl font-bold text-gray-900 mb-4">Section 4: Stock Actuel (BOTTOM)</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Quantité en Stock *</label>
          <select
            name="current_stock"
            value={formData.current_stock}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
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
            name="activation_type"
            value={formData.activation_type}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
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
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {/* Submit */}
      <div className="flex gap-4 pt-6 border-t">
        <button
          type="submit"
          disabled={loading || dealersLoading}
          className="flex-1 bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 disabled:opacity-50 font-semibold transition"
        >
          {loading ? 'Enregistrement...' : 'Enregistrer Visite DPD'}
        </button>
      </div>
    </form>
  );
};

export default VisitForm;
