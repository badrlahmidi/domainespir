import { useState } from 'react';
import { supabase } from '../../../supabaseClient';
import { MedicalVisit } from '@/types';

export interface TransferData {
  clientId: string | number;
  visitData: Partial<MedicalVisit>;
}

export const useTransferToClientFile = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  /**
   * Transfère les coordonnées mises à jour d'une visite vers la fiche client.
   * Cette fonction synchronise les données capturées sur le terrain.
   */
  const transferCoordinates = async (transferData: TransferData) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const { visitData, clientId } = transferData;
      const clientUpdateData: any = {};

      // ✨ NOUVEAU: Transfert des informations Gérant
      if (visitData.manager_name) {
        clientUpdateData.manager_name = visitData.manager_name;
      }
      if (visitData.manager_phone) {
        clientUpdateData.manager_phone = visitData.manager_phone;
      }

      // Transfert des informations Acheteur (Contact)
      if (visitData.buyer_name) {
        clientUpdateData.buyer_name = visitData.buyer_name;
      }
      if (visitData.buyer_availability) {
        clientUpdateData.buyer_availability = visitData.buyer_availability;
      }

      // Transfert des informations Dealer
      if (visitData.dealer_name) {
        clientUpdateData.dealer_name = visitData.dealer_name;
      }
      if (visitData.dealer_motivation) {
        clientUpdateData.dealer_motivation = visitData.dealer_motivation;
      }
      if (visitData.dealer_influence) {
        clientUpdateData.dealer_influence = visitData.dealer_influence;
      }

      // Transfert du Stock actuel
      if (visitData.current_stock) {
        clientUpdateData.current_stock = visitData.current_stock;
      }

      // Mise à jour de la date de modification
      clientUpdateData.updated_at = new Date().toISOString();

      // Exécution de la mise à jour dans Supabase
      const { error: updateError } = await supabase
        .from('clients')
        .update(clientUpdateData)
        .eq('id', clientId);

      if (updateError) {
        throw new Error(
          `Erreur lors de la mise à jour : ${updateError.message}`
        );
      }

      setSuccess(true);
      return {
        success: true,
        message: 'Coordonnées transférées avec succès vers la fiche client.',
      };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur inconnue';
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
