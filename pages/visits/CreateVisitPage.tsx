import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import VisitForm from './components/VisitForm';
import { MedicalVisit } from '../types';

// Fonction pour mapper les champs du formulaire (camelCase) aux colonnes Supabase (snake_case)
const mapFormDataToDatabase = (formData: Partial<MedicalVisit>) => {
  return {
    delegate_name: formData.delegateName || '',
    pv_name: formData.pvName || '',
    pv_address: '', // Champ manquant dans le formulaire
    pv_quarter: '', // Champ manquant dans le formulaire
    pv_type: formData.pvType || '',
    pv_status: formData.pvStatus || '',
    buyer_name: formData.buyerName || '',
    buyer_function: '', // Champ manquant dans le formulaire
    buyer_present: false, // Par défaut
    buyer_availability: formData.buyerAvailability || '',
    dealer_name: formData.dealerName || '',
    dealer_schedule: [], // Tableau vide par défaut
    dealer_influence: formData.dealerInfluence || '',
    dealer_motivation: formData.dealerMotivation || '',
    dealer_has_contract: false, // Par défaut
    current_stock: formData.currentStock || '',
    photo_taken: false, // Par défaut
    activation_type: formData.activationType || '',
    wholesaler_name: '', // Champ manquant dans le formulaire
    selected_pack: null, // Par défaut
    notes: formData.notes || '',
    visit_date: new Date().toISOString(),
  };
};

const CreateVisitPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: Partial<MedicalVisit>) => {
    try {
      setLoading(true);
      setError(null);

      // Mapper les données du formulaire aux colonnes de la base de données
      const dbData = mapFormDataToDatabase(formData);
      
      console.log('Données à envoyer à Supabase:', JSON.stringify(dbData, null, 2));

      const { error: insertError } = await supabase
        .from('medical_visits')
        .insert([dbData]);

      if (insertError) {
        console.error('Erreur Supabase complète:', insertError);
        // Afficher plus de détails sur l'erreur
        const errorDetails = {
          message: insertError.message,
          code: insertError.code,
          details: insertError.details,
          hint: insertError.hint,
        };
        console.error('Détails de l\'erreur:', JSON.stringify(errorDetails, null, 2));
        throw new Error(`Erreur 400 Supabase: ${insertError.message}${insertError.details ? ' - ' + insertError.details : ''}`);
      }

      navigate('/visits');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de l\'enregistrement';
      console.error('Erreur complète:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Nouvelle Visite Médicale</h1>
          <p className="text-gray-600 mt-2">Enregistrez une visite de délégué médical auprès d'un point de vente</p>
        </div>
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-semibold mb-2">Erreur:</p>
            <p className="text-red-700 text-sm whitespace-pre-wrap break-words">{error}</p>
            <p className="text-red-600 text-xs mt-2">Vérifiez la console du navigateur (F12) pour les détails complets</p>
          </div>
        )}
        <VisitForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
};

export default CreateVisitPage;
