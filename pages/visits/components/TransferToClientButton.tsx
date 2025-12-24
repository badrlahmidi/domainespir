import React, { useState } from 'react';
import { MedicalVisit } from '../../types';
import { useTransferToClientFile } from '../hooks/useTransferToClientFile';

interface TransferToClientButtonProps {
  visitData: Partial<MedicalVisit>;
  clientId: string;
  pvName: string;
  onSuccess?: () => void;
}

export const TransferToClientButton: React.FC<TransferToClientButtonProps> = ({  clientId,
  pvName,
  onSuccess,
}) => {
  const { transferCoordinates, loading, error, success } =
    useTransferToClientFile();
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleTransfer = async () => {
    const result = await transferCoordinates({
      clientId,
      visitData,
    });

    if (result.success) {
      setShowConfirmation(false);
      onSuccess?.();
    }
  };

  return (
    <div className="space-y-4">
      {!showConfirmation && !success && (
        <button
          onClick={() => setShowConfirmation(true)}
          disabled={loading}
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700
                   text-white font-medium rounded-lg transition-colors disabled:opacity-50
                   disabled:cursor-not-allowed"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Transferer en Fiche Client
        </button>
      )}

      {showConfirmation && !success && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg space-y-3">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" 
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" 
                clipRule="evenodd" />
            </svg>
            <div>
              <h3 className="font-semibold text-yellow-800">Confirmer le transfert</h3>
              <p className="text-sm text-yellow-700 mt-1">
                Les coordonnees de visite pour <strong>{pvName}</strong> seront transferees vers la fiche client.
              </p>
              <div className="mt-3 text-sm text-yellow-700">
                <p className="font-medium">Donnees a transferer :</p>
                <ul className="mt-2 ml-4 space-y-1 list-disc">
                  {visitData.buyerName && <li>Decideur : {visitData.buyerName}</li>}
                  {visitData.dealerName && <li>Distributeur : {visitData.dealerName}</li>}
                  {visitData.currentStock && <li>Stock : {visitData.currentStock}</li>}
                </ul>
              </div>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              onClick={handleTransfer}
              disabled={loading}
              className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded"
            >
              {loading ? 'Transfert en cours...' : 'Confirmer le transfert'}
            </button>
            <button
              onClick={() => setShowConfirmation(false)}
              disabled={loading}
              className="flex-1 px-3 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium rounded"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="font-semibold text-red-800">Erreur</h3>
          <p className="text-sm text-red-700 mt-1">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="font-semibold text-green-800">Succes !</h3>
          <p className="text-sm text-green-700 mt-1">
            Les coordonnees ont ete transferees vers la fiche client avec succes.
          </p>
        </div>
      )}
    </div>
  );

export default TransferToClientButton;
};
