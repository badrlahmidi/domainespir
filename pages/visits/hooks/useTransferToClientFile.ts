import { useState } from 'react';
import { supabase } from '../../../supabaseClient';
import { MedicalVisit } from '../types';

export interface TransferData {
  clientId: string;
  visitData: Partial<MedicalVisit>;
}

export const useTransferToClientFile = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const transferCoordinates = async (transferData: TransferData) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const { visitData, clientId } = transferData;
      const clientUpdateData: any = {};

      if (visitData.delegateName) {
        clientUpdateData.buyer_name = visitData.delegateName;
      }
      if (visitData.buyerAvailability) {
        clientUpdateData.buyer_availability = visitData.buyerAvailability;
      }
      if (visitData.dealerName) {
        clientUpdateData.dealer_name = visitData.dealerName;
      }
      if (visitData.dealerMotivation) {
        clientUpdateData.dealer_motivation = visitData.dealerMotivation;
      }
      if (visitData.dealerInfluence) {
        clientUpdateData.dealer_influence = visitData.dealerInfluence;
      }
      if (visitData.currentStock) {
        clientUpdateData.current_stock = visitData.currentStock;
      }

      clientUpdateData.last_visit_date = new Date().toISOString();

      const { error: updateError } = await supabase
        .from('clients')
        .update(clientUpdateData)
        .eq('id', clientId);

      if (updateError) {
        throw new Error(`Erreur lors de la mise a jour: ${updateError.message}`);
      }

      setSuccess(true);
      return { success: true, message: 'Coordonnees transferees avec succes' };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur inconnue';
      setError(errorMessage);
      console.error('Transfer error:', errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const resetState = () => {
    setError(null);
    setSuccess(false);
  };

  return {
    transferCoordinates,
    loading,
    error,
    success,
    resetState,
  };
};
