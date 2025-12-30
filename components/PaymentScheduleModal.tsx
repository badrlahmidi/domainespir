import React, { useState, useEffect } from 'react';
import { PaymentSchedule } from '../types';
import { usePaymentSchedule } from '../context/PaymentScheduleContext';
import { XMarkIcon, BanknotesIcon, CalendarIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

interface PaymentScheduleModalProps {
  invoiceId: string;
  schedule?: PaymentSchedule | null;
  onClose: (saved: boolean) => void;
}

const PaymentScheduleModal: React.FC<PaymentScheduleModalProps> = ({
  invoiceId,
  schedule,
  onClose,
}) => {
  const { createSchedule, updateSchedule } = usePaymentSchedule();
  const isEditing = !!schedule;

  // État du formulaire
  const [formData, setFormData] = useState({
    dueDate: schedule?.dueDate.split('T')[0] || '',
    amount: schedule?.amount || 0,
    method: schedule?.method || 'Chèque' as 'Chèque' | 'Traite',
    checkNumber: schedule?.checkNumber || '',
    bankName: schedule?.bankName || '',
    accountNumber: schedule?.accountNumber || '',
    notes: schedule?.notes || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // Validation
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.dueDate) {
      newErrors.dueDate = 'La date d\'\'échéance est requise';
    }

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = 'Le montant doit être supérieur à 0';
    }

    if (!formData.method) {
      newErrors.method = 'La méthode de paiement est requise';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Sauvegarder
  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);

    try {
      if (isEditing && schedule) {
        // Mise à jour
        const success = await updateSchedule(schedule.id, {
          dueDate: formData.dueDate,
          amount: formData.amount,
          method: formData.method,
          checkNumber: formData.checkNumber || undefined,
          bankName: formData.bankName || undefined,
          accountNumber: formData.accountNumber || undefined,
          notes: formData.notes || undefined,
        });

        if (success) {
          onClose(true);
        } else {
          alert('Erreur lors de la mise à jour de l\'\'échéance');
        }
      } else {
        // Création
        const newSchedule = await createSchedule({
          invoiceId,
          dueDate: formData.dueDate,
          amount: formData.amount,
          method: formData.method,
          status: 'En attente',
          checkNumber: formData.checkNumber || undefined,
          bankName: formData.bankName || undefined,
          accountNumber: formData.accountNumber || undefined,
          notes: formData.notes || undefined,
          createdAt: new Date().toISOString(),
        });

        if (newSchedule) {
          onClose(true);
        } else {
          alert('Erreur lors de la création de l\'\'échéance');
        }
      }
    } catch (error) {
      console.error('Error saving schedule:', error);
      alert('Une erreur est survenue');
    } finally {
      setSaving(false);
    }
  };

  // Gérer les changements de champ
  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Effacer l'erreur du champ modifié
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* En-tête */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CalendarIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {isEditing ? 'Modifier l\'\'échéance' : 'Nouvelle échéance'}
              </h3>
              <p className="text-sm text-gray-500">Chèque ou Traite</p>
            </div>
          </div>
          <button
            onClick={() => onClose(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Formulaire */}
        <div className="p-6 space-y-6">
          {/* Date d'échéance et Montant */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date d'échéance *
              </label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => handleChange('dueDate', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.dueDate ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.dueDate && (
                <p className="text-red-500 text-sm mt-1">{errors.dueDate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Montant (MAD) *
              </label>
              <div className="relative">
                <BanknotesIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount || ''}
                  onChange={(e) => handleChange('amount', parseFloat(e.target.value) || 0)}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.amount ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
              </div>
              {errors.amount && (
                <p className="text-red-500 text-sm mt-1">{errors.amount}</p>
              )}
            </div>
          </div>

          {/* Méthode de paiement */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Méthode de paiement *
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="Chèque"
                  checked={formData.method === 'Chèque'}
                  onChange={(e) => handleChange('method', e.target.value as 'Chèque' | 'Traite')}
                  className="mr-2"
                />
                <span className="text-sm">Chèque</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="Traite"
                  checked={formData.method === 'Traite'}
                  onChange={(e) => handleChange('method', e.target.value as 'Chèque' | 'Traite')}
                  className="mr-2"
                />
                <span className="text-sm">Traite</span>
              </label>
            </div>
            {errors.method && (
              <p className="text-red-500 text-sm mt-1">{errors.method}</p>
            )}
          </div>

          {/* Informations du chèque/traite */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <h4 className="text-sm font-medium text-gray-700">
              Informations du {formData.method}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Numéro de {formData.method}
                </label>
                <input
                  type="text"
                  value={formData.checkNumber}
                  onChange={(e) => handleChange('checkNumber', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: 1234567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Banque
                </label>
                <input
                  type="text"
                  value={formData.bankName}
                  onChange={(e) => handleChange('bankName', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Attijariwafa Bank"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Numéro de compte (optionnel)
              </label>
              <input
                type="text"
                value={formData.accountNumber}
                onChange={(e) => handleChange('accountNumber', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: 123456789012"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center gap-2">
                <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                Notes
              </div>
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Notes importantes sur cette échéance (coordonnées bancaires, observations, etc.)"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={() => onClose(false)}
            disabled={saving}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Enregistrement...
              </>
            ) : (
              <>{isEditing ? 'Mettre à jour' : 'Créer l\'\'échéance'}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentScheduleModal;