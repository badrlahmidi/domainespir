import React, { useState } from 'react';
import type { OrderNote, PaymentMethod } from '../../types';
import { XMarkIcon, CalendarDaysIcon, CreditCardIcon, DocumentTextIcon } from '../../components/icons/Icons';

interface OrderNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (orderNote: OrderNote) => void;
  initialNote?: OrderNote;
}

const OrderNoteModal: React.FC<OrderNoteModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialNote
}) => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(
    initialNote?.paymentMethods || []
  );
  const [desiredDeliveryDate, setDesiredDeliveryDate] = useState(
    initialNote?.desiredDeliveryDate || ''
  );
  const [additionalNotes, setAdditionalNotes] = useState(
    initialNote?.additionalNotes || ''
  );

  const availablePaymentMethods: PaymentMethod[] = [
    'Espèces',
    'Virement',
    'Chèque',
    'Chèque contre espèces'
  ];

  const handlePaymentMethodToggle = (method: PaymentMethod) => {
    setPaymentMethods(prev => 
      prev.includes(method)
        ? prev.filter(m => m !== method)
        : [...prev, method]
    );
  };

  const handleSave = () => {
    const orderNote: OrderNote = {
      paymentMethods,
      desiredDeliveryDate: desiredDeliveryDate || undefined,
      additionalNotes
    };
    onSave(orderNote);
    onClose();
  };

  const handleClose = () => {
    // Reset form
    setPaymentMethods(initialNote?.paymentMethods || []);
    setDesiredDeliveryDate(initialNote?.desiredDeliveryDate || '');
    setAdditionalNotes(initialNote?.additionalNotes || '');
    onClose();
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
            <DocumentTextIcon className="h-6 w-6 mr-2 text-lime-600" />
            Note de Commande
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Payment Methods */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <CreditCardIcon className="h-4 w-4 mr-2" />
              Modes de paiement acceptés
            </label>
            <div className="space-y-2">
              {availablePaymentMethods.map(method => (
                <label key={method} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={paymentMethods.includes(method)}
                    onChange={() => handlePaymentMethodToggle(method)}
                    className="h-4 w-4 text-lime-600 focus:ring-lime-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                    {method}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Desired Delivery Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
              <CalendarDaysIcon className="h-4 w-4 mr-2" />
              Date de livraison souhaitée
            </label>
            <input
              type="date"
              value={desiredDeliveryDate}
              onChange={(e) => setDesiredDeliveryDate(e.target.value)}
              min={today}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Notes supplémentaires
            </label>
            <textarea
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              rows={4}
              placeholder="Ajoutez des informations supplémentaires sur cette commande..."
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-lime-600 border border-transparent rounded-lg hover:bg-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-500"
          >
            Enregistrer la Note
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderNoteModal;