import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import VisitForm from './components/VisitForm';
import { MedicalVisit } from '../types';

// Function to map form fields (camelCase) to Supabase columns (snake_case)
// Only includes fields with actual values
const mapFormDataToDatabase = (formData: Partial<MedicalVisit>) => {
  const data: any = {};
  
  // Add fields only if they have values
  if (formData.delegateName) data.delegate_name = formData.delegateName;
   if (formData.buyerName) data.delegate_name = formData.buyerName;
  if (formData.pvName) data.pv_name = formData.pvName;
  if (formData.pvType) data.pv_type = formData.pvType;
  if (formData.pvStatus) data.pv_status = formData.pvStatus;
  if (formData.buyerName) data.buyer_name = formData.buyerName;
  if (formData.buyerAvailability) data.buyer_availability = formData.buyerAvailability;
  if (formData.dealerName) data.dealer_name = formData.dealerName;
  if (formData.dealerInfluence) data.dealer_influence = formData.dealerInfluence;
  if (formData.dealerMotivation) data.dealer_motivation = formData.dealerMotivation;
  if (formData.currentStock) data.current_stock = formData.currentStock;
  if (formData.activationType) data.activation_type = formData.activationType;
  if (formData.notes) data.notes = formData.notes;
  
  // Set defaults for required fields
  data.buyer_present = false;
  data.dealer_has_contract = false;
  data.photo_taken = false;
  data.dealer_schedule = [];
  data.selected_pack = null;
  data.visit_date = new Date().toISOString();
  
  return data;
};

const CreateVisitPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: Partial<MedicalVisit>) => {
    try {
      setLoading(true);
      setError(null);

      // Map form data to database format
      const dbData = mapFormDataToDatabase(formData);
      
      console.log('Data to send to Supabase:', JSON.stringify(dbData, null, 2));

      const { error: insertError } = await supabase
        .from('medical_visits')
        .insert([dbData]);

      if (insertError) {
        console.error('Supabase complete error:', insertError);
        // Display more error details
        const errorDetails = {
          message: insertError.message,
          code: insertError.code,
          details: insertError.details,
          hint: insertError.hint,
        };
        console.error('Error details:', JSON.stringify(errorDetails, null, 2));
        throw new Error(`Supabase Error 400: ${insertError.message}${insertError.details ? ' - ' + insertError.details : ''}`);
      }

      navigate('/visits');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error during registration';
      console.error('Complete error:', errorMessage);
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
            <p className="text-red-800 font-semibold mb-2">Error:</p>
            <p className="text-red-700 text-sm whitespace-pre-wrap break-words">{error}</p>
            <p className="text-red-600 text-xs mt-2">Check the browser console (F12) for complete details</p>
          </div>
        )}
        <VisitForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
};

export default CreateVisitPage;
