
import React, { useState, useEffect } from 'react';
import type { FollowUp } from '../types';
import { XMarkIcon } from './icons/Icons';

interface EditFollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  followUp: FollowUp | null;
  onSave: (id: string, newDate: string) => void;
}

const EditFollowUpModal: React.FC<EditFollowUpModalProps> = ({ isOpen, onClose, followUp, onSave }) => {
  const [newDate, setNewDate] = useState('');

  useEffect(() => {
    if (followUp) {
      setNewDate(followUp.reminderDate);
    }
  }, [followUp]);

  if (!isOpen || !followUp) return null;

  const handleSave = () => {
    if (newDate) {
      onSave(followUp.id, newDate);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm m-4 p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Modifier la date du rappel</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Fermer">
                <XMarkIcon className="h-6 w-6" />
            </button>
        </div>
        
        <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-300">
                Modifier la date de rappel pour le client <span className="font-semibold">{followUp.clientName}</span> concernant le produit <span className="font-semibold">{followUp.productName}</span>.
            </p>
            <div>
                <label htmlFor="reminderDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nouvelle date de rappel</label>
                <input
                    type="date"
                    id="reminderDate"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-lime-500"
                />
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