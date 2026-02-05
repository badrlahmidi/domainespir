import React, { useState } from 'react';
import {
  MedicalVisit,
  PVType,
  PVStatus,
  BuyerAvailability,
  DealerInfluence,
  DealerMotivation,
  CurrentStock,
  ActivationType,
  DealerSchedule,
} from '@/types';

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
  initialData,
}) => {
  // État initial aligné sur MedicalVisit (snake_case)
  const [formData, setFormData] = useState({
    pv_name: initialData?.pv_name || '',
    pv_type: initialData?.pv_type || ('Pharmacie' as PVType),
    pv_status: initialData?.pv_status || ('Nouveau' as PVStatus),
    pv_address: initialData?.pv_address || '',
    pv_quarter: initialData?.pv_quarter || '',
    city: initialData?.city || '',
    phone: initialData?.phone || '',

    // ✨ NOUVEAU: Informations Gérant
    manager_name: initialData?.manager_name || '',
    manager_phone: initialData?.manager_phone || '',

    // Informations Acheteur
    buyer_name: initialData?.buyer_name || '',
    buyer_function: initialData?.buyer_function || '',
    buyer_availability:
      initialData?.buyer_availability || ('Immédiate' as BuyerAvailability),
    buyer_present: initialData?.buyer_present || false,

    // Informations Dealer / Vendeur
    dealer_name: initialData?.dealer_name || '',
    dealer_phone: initialData?.dealer_phone || '',
    dealer_influence:
      initialData?.dealer_influence || ('Moyenne' as DealerInfluence),
    dealer_motivation:
      initialData?.dealer_motivation || ('Tiède' as DealerMotivation),
    dealer_has_contract: initialData?.dealer_has_contract || false,
    dealer_schedule: initialData?.dealer_schedule || ([] as DealerSchedule[]),

    // Stock et Activation
    current_stock: initialData?.current_stock || ('0' as CurrentStock),
    photo_taken: initialData?.photo_taken || false,
    activation_type:
      initialData?.activation_type || (undefined as ActivationType | undefined),
    wholesaler_name: initialData?.wholesaler_name || '',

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

  const handleScheduleChange = (schedule: DealerSchedule) => {
    setFormData(prev => {
      const current = prev.dealer_schedule || [];
      if (current.includes(schedule)) {
        return {
          ...prev,
          dealer_schedule: current.filter(s => s !== schedule),
        };
      } else {
        return { ...prev, dealer_schedule: [...current, schedule] };
      }
    });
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
      {/* SECTION 1: POINT DE VENTE & GÉRANT */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          1. Informations du Point de Vente
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nom du PV *
            </label>
            <input
              type="text"
              name="pv_name"
              value={formData.pv_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type de PV *
            </label>
            <select
              name="pv_type"
              value={formData.pv_type}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
              Statut *
            </label>
            <select
              name="pv_status"
              value={formData.pv_status}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Adresse
            </label>
            <input
              type="text"
              name="pv_address"
              value={formData.pv_address}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Sous-section Gérant ✨ */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-800">
          <div className="md:col-span-2 text-blue-700 dark:text-blue-400 font-semibold text-sm uppercase tracking-wider">
            Informations du Gérant
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nom du gérant
            </label>
            <input
              type="text"
              name="manager_name"
              value={formData.manager_name}
              onChange={handleChange}
              placeholder="Nom complet"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Téléphone gérant
            </label>
            <input
              type="tel"
              name="manager_phone"
              value={formData.manager_phone}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: ACHETEUR */}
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
              name="buyer_name"
              value={formData.buyer_name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Disponibilité
            </label>
            <select
              name="buyer_availability"
              value={formData.buyer_availability}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="Immédiate">Immédiate</option>
              <option value="Occupé(e)">Occupé(e)</option>
              <option value="Absent(e)">Absent(e)</option>
            </select>
          </div>
          <div className="flex items-center pt-8">
            <input
              type="checkbox"
              id="buyer_present"
              name="buyer_present"
              checked={formData.buyer_present}
              onChange={handleChange}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <label
              htmlFor="buyer_present"
              className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Acheteur présent
            </label>
          </div>
        </div>
      </div>

      {/* SECTION 3: DEALER */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          3. Informations Dealer
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nom du dealer
            </label>
            <input
              type="text"
              name="dealer_name"
              value={formData.dealer_name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Téléphone dealer
            </label>
            <input
              type="tel"
              name="dealer_phone"
              value={formData.dealer_phone}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Horaires de présence
            </label>
            <div className="flex gap-4 pt-2">
              {(['Matin', 'Après-midi', 'Journée'] as DealerSchedule[]).map(
                s => (
                  <label key={s} className="inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.dealer_schedule.includes(s)}
                      onChange={() => handleScheduleChange(s)}
                      className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      {s}
                    </span>
                  </label>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: STOCK & ACTIVATION */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          4. Stock et Activation
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Stock actuel *
            </label>
            <select
              name="current_stock"
              value={formData.current_stock}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="0">0</option>
              <option value="1-5">1-5</option>
              <option value="5-10">5-10</option>
              <option value="10+">10+</option>
            </select>
          </div>
          <div className="flex items-center pt-8">
            <input
              type="checkbox"
              id="photo_taken"
              name="photo_taken"
              checked={formData.photo_taken}
              onChange={handleChange}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <label
              htmlFor="photo_taken"
              className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Photo prise
            </label>
          </div>
        </div>
      </div>

      {/* SECTION 5: NOTES */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          5. Notes
        </h2>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        />
      </div>

      {/* BOUTONS */}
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
          className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold transition"
        >
          {loading ? 'Enregistrement...' : 'Enregistrer la visite'}
        </button>
      </div>
    </form>
  );
};

export default VisitForm;
