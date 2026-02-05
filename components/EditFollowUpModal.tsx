import React, { useState, useEffect } from 'react';
import type { FollowUp } from '@/types';
import { validate, type ValidationSchema } from '@/utils/validation';
import { XMarkIcon } from './icons/Icons';

interface EditFollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  followUp: FollowUp | null;
  onSave: (id: string, newDate: string) => void;
}

const reminderDateSchema: ValidationSchema = {
  reminderDate: {
    required: true,
    requiredMessage: 'La date de rappel est requise',
  },
};

const EditFollowUpModal: React.FC<EditFollowUpModalProps> = ({
  isOpen,
  onClose,
  followUp,
  onSave,
}) => {
  const [newDate, setNewDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (followUp) {
      setNewDate(followUp.reminderDate);
      setError(null);
    }
  }, [followUp]);

  if (!isOpen || !followUp) return null;

  const handleSave = () => {
    const errors = validate({ reminderDate: newDate }, reminderDateSchema);
    if (errors.reminderDate) {
      setError(errors.reminderDate);
      return;
    }
    setError(null);
    onSave(String(followUp.id), newDate);
    onClose();
  };

  const errorId = 'reminderDate-error';

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-followup-title"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm m-4 p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3
            id="edit-followup-title"
            className="text-xl font-bold text-gray-800 dark:text-white"
          >
            Modifier la date du rappel
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
            aria-label="Fermer"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Modifier la date de rappel pour le client{' '}
            <span className="font-semibold">{followUp.clientName}</span>{' '}
            concernant le produit{' '}
            <span className="font-semibold">{followUp.productName}</span>.
          </p>
          <div>
            <label
              htmlFor="reminderDate"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Nouvelle date de rappel <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              id="reminderDate"
              value={newDate}
              onChange={e => {
                setNewDate(e.target.value);
                setError(null);
              }}
              className={`mt-1 w-full p-2 border rounded-lg dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-lime-500 ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? errorId : undefined}
              required
            />
            {error && (
              <p
                id={errorId}
                className="mt-1 text-sm text-red-500"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex gap-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 px-4 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="w-full py-2 px-4 rounded-lg font-semibold bg-lime-600 text-white hover:bg-lime-700"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditFollowUpModal;
