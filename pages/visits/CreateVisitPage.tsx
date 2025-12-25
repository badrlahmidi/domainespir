import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import VisitForm from './components/VisitForm';
import { MedicalVisit } from '../types';

// Interface for dealer from users table
interface Dealer {
  id: string;
  user_metadata?: {
    name?: string;
  };
  email?: string;
}

// Function to map form fields (camelCase) to Supabase columns (snake_case)
// Only includes fields with actual values
const mapFormDataToDatabase = (formData: Partial<MedicalVisit>) => {
  const data: any = {};
  
  // Add fields only if they have values
  if (formData.delegateName) data.delegate_name = formData.delegateName;
  if (formData.pvName) data.pv_name = formData.pvName;
  if (formData.pvType) data.pv_type = formData.pvType;
  if (formData.pvStatus) data.pv_status = formData.pvStatus;
  if (formData.buyerName) data.buyer_name = formData.buyerName;
    // Valeur par défaut pour delegate_name si non fourni
  if (!data.delegate_name) data.delegate_name = 'Admin';
  if (formData.buyerAvailability) data.buyer_availability = formData.buyerAvailability;
  if (formData.dealerName) data.dealer_name = formData.dealerName;
  if (formData.dealerInfluence) data.dealer_influence = formData.dealerInfluence;
  if (formData.dealerMotivation) data.dealer_motivation = formData.dealerMotivation;
  if (formData.currentStock) data.current_stock = formData.currentStock;
  if (formData.activationType) data.activation_type = formData.activationType;
  if (formData.notes) data.notes = formData.notes;
  if (formData.city) data.city = formData.city;
  if (formData.phone) data.phone = formData.phone;
  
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
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [dealersLoading, setDealersLoading] = useState(true);
  const [visitId, setVisitId] = useState<string | null>(null);
  const [visitData, setVisitData] = useState<Partial<MedicalVisit> | null>(null);

  // Load dealers from users table on component mount
  useEffect(() => {
    const fetchDealers = async () => {
      try {
        setDealersLoading(true);
        const { data, error: fetchError } = await supabase
          .from('users')
          .select('id, user_metadata, email')
          // Filter by role if available - adjust based on your users table structure
          .order('user_metadata->name', { ascending: true });

        if (fetchError) {
          console.error('Error fetching dealers:', fetchError);
          setDealers([]);
        } else if (data) {
          // Filter users that have a name in metadata (indicating they are dealers)
          const dealerList = data.filter((user: any) => 
            user.user_metadata?.name || user.email
          ) as Dealer[];
          setDealers(dealerList);
        }
      } catch (err) {
        console.error('Error in fetchDealers:', err);
        setDealers([]);
      } finally {
        setDealersLoading(false);
      }
    };

    fetchDealers();
  }, []);

  const handleSubmit = async (formData: Partial<MedicalVisit>) => {
    try {
      setLoading(true);
      setError(null);
      
      // Map form data to database format
      const dbData = mapFormDataToDatabase(formData);
      
      console.log('Data to send to Supabase:', JSON.stringify(dbData, null, 2));
      const { data: insertedData, error: insertError } = await supabase
        .from('medical_visits')
        .insert([dbData])
        .select();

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

      // Store visit data for potential transfer to client
      if (insertedData && insertedData.length > 0) {
        setVisitId(insertedData[0].id);
        setVisitData(formData);
      }

      // Navigate back to visits list
      setTimeout(() => {
        navigate('/visits');
      }, 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error during registration';
      console.error('Complete error:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTransferSuccess = () => {
    // Navigate to clients page after successful transfer
    setTimeout(() => {
      navigate('/clients');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Nouvelle Visite DPD</h1>
          <p className="text-gray-600 mt-2">Enregistrez une visite de délégué auprès d'un point de vente</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-semibold mb-2">Erreur:</p>
            <p className="text-red-700 text-sm whitespace-pre-wrap break-words">{error}</p>
            <p className="text-red-600 text-xs mt-2">Consultez la console du navigateur (F12) pour plus de détails</p>
          </div>
        )}

        {!loading && visitId && visitData && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 font-semibold mb-4">✓ Visite enregistrée avec succès!</p>
            <p className="text-green-700 text-sm mb-4">Vous pouvez maintenant transférer les informations du client vers la fiche client.</p>
            <TransferToClientButton
              visitData={visitData}
              clientId={visitId}
              pvName={visitData.pvName || ''}
              onSuccess={handleTransferSuccess}
            />
          </div>
        )}

        <VisitForm 
          onSubmit={handleSubmit} 
          loading={loading}
          dealers={dealers}
          dealersLoading={dealersLoading}
        />
      </div>
    </div>
  );
};

export default CreateVisitPage;
