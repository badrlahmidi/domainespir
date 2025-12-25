import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import VisitForm from './components/VisitForm';
import { MedicalVisit } from '../../types';

// Function to map form fields (camelCase) to Supabase columns (snake_case)
const mapFormDataToDatabase = (formData: Partial<MedicalVisit>, delegateId: string) => {
  const data: any = {
    // Lier automatiquement au délégué connecté
    delegate_id: delegateId,
    visit_date: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };
  
  // Champs obligatoires
  if (formData.pvName) data.pv_name = formData.pvName;
  if (formData.pvType) data.pv_type = formData.pvType;
  if (formData.pvStatus) data.pv_status = formData.pvStatus;
  if (formData.currentStock) data.current_stock = formData.currentStock;
  
  // Informations de localisation
  if (formData.city) data.city = formData.city;
  if (formData.address) data.address = formData.address;
  if (formData.pvAddress) data.pv_address = formData.pvAddress;
  if (formData.pvQuarter) data.pv_quarter = formData.pvQuarter;
  if (formData.phone) data.phone = formData.phone;
  
  // Informations acheteur
  if (formData.buyerName) data.buyer_name = formData.buyerName;
  if (formData.buyerFunction) data.buyer_function = formData.buyerFunction;
  if (formData.buyerAvailability) data.buyer_availability = formData.buyerAvailability;
  data.buyer_present = formData.buyerPresent || false;
  
  // Informations dealer
  if (formData.dealerName) data.dealer_name = formData.dealerName;
  if (formData.dealerPhone) data.dealer_phone = formData.dealerPhone;
  if (formData.dealerInfluence) data.dealer_influence = formData.dealerInfluence;
  if (formData.dealerMotivation) data.dealer_motivation = formData.dealerMotivation;
  data.dealer_has_contract = formData.dealerHasContract || false;
  data.dealer_schedule = formData.dealerSchedule || [];
  
  // Autres informations
  if (formData.activationType) data.activation_type = formData.activationType;
  if (formData.wholesalerName) data.wholesaler_name = formData.wholesalerName;
  if (formData.selectedPack) data.selected_pack = formData.selectedPack;
  if (formData.notes) data.notes = formData.notes;
  data.photo_taken = formData.photoTaken || false;
  
  return data;
};

const CreateVisitPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Vérifier que l'utilisateur est connecté
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">Vous devez être connecté pour créer une visite.</p>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (formData: Partial<MedicalVisit>) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);
      
      // Mapper les données du formulaire avec l'ID du délégué
      const dbData = mapFormDataToDatabase(formData, currentUser.id);
      
      console.log('Données envoyées à Supabase:', dbData);
      
      const { data: insertedData, error: insertError } = await supabase
        .from('medical_visits')
        .insert([dbData])
        .select();

      if (insertError) {
        console.error('Erreur Supabase:', insertError);
        throw new Error(`Erreur lors de l'enregistrement: ${insertError.message}`);
      }

      console.log('Visite créée avec succès:', insertedData);
      setSuccess(true);
      
      // Rediriger après 1.5 secondes
      setTimeout(() => {
        navigate('/visits');
      }, 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de l\'enregistrement';
      console.error('Erreur complète:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/visits');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Nouvelle Visite</h1>
          <p className="text-gray-600 mt-2">
            Délégué: <span className="font-semibold">{currentUser.name}</span>
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-semibold mb-2">❌ Erreur</p>
            <p className="text-red-700 text-sm whitespace-pre-wrap">{error}</p>
          </div>
        )}

        {/* Message de succès */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 font-semibold">✓ Visite enregistrée avec succès!</p>
            <p className="text-green-700 text-sm mt-2">Redirection en cours...</p>
          </div>
        )}

        {/* Formulaire */}
        <VisitForm 
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default CreateVisitPage;
