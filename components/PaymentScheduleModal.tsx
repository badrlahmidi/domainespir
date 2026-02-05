import React, { useState, useEffect } from 'react';
import type { PaymentSchedule, PaymentMethod } from '@/types';
import { usePaymentSchedule } from '../context/PaymentScheduleContext';
import {
  XMarkIcon,
  BanknotesIcon,
  CalendarIcon,
  DocumentTextIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline';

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
    dueDate:
      schedule?.dueDate.split('T')[0] || new Date().toISOString().split('T')[0],
    amount: schedule?.amount || 0,
    method: schedule?.method || ('Chèque' as string), // 'Espèces', 'Virement', 'Chèque', 'Traite', 'Espèces contre chèque'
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
      newErrors.dueDate = 'La date est requise';
    }

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = 'Le montant doit être supérieur à 0';
    }

    if (!formData.method) {
      newErrors.method = 'Le mode de paiement est requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Sauvegarder
  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);

    try {
      const scheduleData = {
        dueDate: formData.dueDate,
        amount: formData.amount,
        method: formData.method as PaymentMethod,
        checkNumber: formData.checkNumber || undefined,
        bankName: formData.bankName || undefined,
        accountNumber: formData.accountNumber || undefined,
        notes: formData.notes || undefined,
      };

      if (isEditing && schedule) {
        // Mise à jour
        const success = await updateSchedule(String(schedule.id), scheduleData);
        if (success) {
          onClose(true);
        } else {
          alert('Erreur lors de la mise à jour du paiement');
        }
      } else {
        // Création
        const newSchedule = await createSchedule({
          invoiceId,
          ...scheduleData,
          status: 'En attente',
        });

        if (newSchedule) {
          onClose(true);
        } else {
          alert('Erreur lors de la création du paiement');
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
  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const paymentMethods = [
    'Espèces',
    'Virement',
    'Chèque',
    'Traite',
    'Espèces contre chèque',
  ];

  const showBankFields = [
    'Chèque',
    'Traite',
    'Espèces contre chèque',
    'Virement',
  ].includes(formData.method);
  const showCheckNumber = [
    'Chèque',
    'Traite',
    'Espèces contre chèque',
  ].includes(formData.method);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* En-tête */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BanknotesIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {isEditing ? 'Modifier le paiement' : 'Nouveau paiement'}
              </h3>
              <p className="text-sm text-gray-500">
                {formData.method || 'Sélectionnez un mode de paiement'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onClose(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Formulaire */}
        <div className="p-6 space-y-6">
          {/* Date et Montant */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="schedule-dueDate"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Date *
              </label>
              <input
                id="schedule-dueDate"
                type="date"
                value={formData.dueDate}
                onChange={e => handleChange('dueDate', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.dueDate ? 'border-red-300' : 'border-gray-300'
                }`}
                aria-invalid={!!errors.dueDate}
                aria-describedby={
                  errors.dueDate ? 'schedule-dueDate-error' : undefined
                }
              />
              {errors.dueDate && (
                <p
                  id="schedule-dueDate-error"
                  className="text-red-500 text-sm mt-1"
                  role="alert"
                >
                  {errors.dueDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="schedule-amount"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Montant (MAD) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  MAD
                </span>
                <input
                  id="schedule-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount || ''}
                  onChange={e =>
                    handleChange('amount', parseFloat(e.target.value) || 0)
                  }
                  className={`w-full pl-12 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                    errors.amount ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                  aria-invalid={!!errors.amount}
                  aria-describedby={
                    errors.amount ? 'schedule-amount-error' : undefined
                  }
                />
              </div>
              {errors.amount && (
                <p
                  id="schedule-amount-error"
                  className="text-red-500 text-sm mt-1"
                  role="alert"
                >
                  {errors.amount}
                </p>
              )}
            </div>
          </div>

          {/* Mode de paiement */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mode de paiement *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {paymentMethods.map(method => (
                <label
                  key={method}
                  className={`cursor-pointer border rounded-lg p-3 flex items-center justify-center text-sm font-medium transition-all ${
                    formData.method === method
                      ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={formData.method === method}
                    onChange={e => handleChange('method', e.target.value)}
                    className="sr-only"
                  />
                  {method}
                </label>
              ))}
            </div>
            {errors.method && (
              <p
                id="schedule-method-error"
                className="text-red-500 text-sm mt-1"
                role="alert"
              >
                {errors.method}
              </p>
            )}
          </div>

          {/* Champs conditionnels (Banque / Chèque) */}
          {showBankFields && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-4 border border-gray-100">
              <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <CreditCardIcon className="h-4 w-4" />
                Détails du paiement
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {showCheckNumber && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Numéro de{' '}
                      {formData.method === 'Traite' ? 'Traite' : 'Chèque'}
                    </label>
                    <input
                      type="text"
                      value={formData.checkNumber}
                      onChange={e =>
                        handleChange('checkNumber', e.target.value)
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500"
                      placeholder="Ex: 1234567"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Banque
                  </label>
                  <input
                    type="text"
                    value={formData.bankName}
                    onChange={e => handleChange('bankName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500"
                    placeholder="Ex: Attijariwafa Bank"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    {formData.method === 'Virement'
                      ? 'Numéro de compte'
                      : 'Compte (optionnel)'}
                  </label>
                  <input
                    type="text"
                    value={formData.accountNumber}
                    onChange={e =>
                      handleChange('accountNumber', e.target.value)
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500"
                    placeholder="Ex: 123456789012"
                  />
                </div>
              </div>
            </div>
          )}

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
              onChange={e => handleChange('notes', e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500"
              placeholder="Notes, observations, références..."
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={() => onClose(false)}
            disabled={saving}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            {saving
              ? 'Enregistrement...'
              : isEditing
                ? 'Mettre à jour'
                : 'Enregistrer le paiement'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentScheduleModal;
