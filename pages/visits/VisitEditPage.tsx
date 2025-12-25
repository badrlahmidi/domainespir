import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import VisitForm from './components/VisitForm';
import { MedicalVisit } from '../../types';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

// Fonction pour mapper les données de la base (snake_case) vers le formulaire (camelCase)
const mapDatabaseToForm = (dbData: any): Partial<MedicalVisit> => {
  return {
    pvName: dbData.pv_name || '',
    pvType: dbData.pv_type || 'Pharmacie',
    pvStatus: dbData.pv_status || 'Nouveau',
    pvAddress: dbData.pv_address || dbData.address || '',
    pvQuarter: dbData.pv_quarter || '',
    city: dbData.city || '',
    phone: dbData.phone || '',
    buyerName: dbData.buyer_name || '',
    buyerFunction: dbData.buyer_function || '',
    buyerAvailability: dbData.buyer_availability || 'Immédiate',
    buyerPresent: dbData.buyer_present || false,
    dealerName: dbData.dealer_name || '',
    dealerPhone: dbData.dealer_phone || '',
    dealerInfluence: dbData.dealer_influence || 'Moyenne',
    dealerMotivation: dbData.dealer_motivation || 'Tiède',
    dealerHasContract: dbData.dealer_has_contract || false,
    dealerSchedule: dbData.dealer_schedule || [],
    currentStock: dbData.current_stock || '0',
    photoTaken: dbData.photo_taken || false,
    activationType: dbData.activation_type || undefined,
    wholesalerName: dbData.wholesaler_name || '',
    selectedPack: dbData.selected_pack || undefined,
    notes: dbData.notes || ''
  };
};

// Fonction pour mapper le formulaire (camelCase) vers la base (snake_case)
const mapFormToDatabase = (formData: Partial<MedicalVisit>) => {
  const data: any = {};
  
  if (formData.pvName) data.pv_name = formData.pvName;
  if (formData.pvType) data.pv_type = formData.pvType;
  if (formData.pvStatus) data.pv_status = formData.pvStatus;
  if (formData.pvAddress) data.address = formData.pvAddress;
  if (formData.pvQuarter) data.pv_quarter = formData.pvQuarter;
  if (formData.city) data.city = formData.city;
  if (formData.phone) data.phone = formData.phone;
  
  if (formData.buyerName) data.buyer_name = formData.buyerName;
  if (formData.buyerFunction) data.buyer_function = formData.buyerFunction;
  if (formData.buyerAvailability) data.buyer_availability = formData.buyerAvailability;
  data.buyer_present = formData.buyerPresent || false;
  
  if (formData.dealerName) data.dealer_name = formData.dealerName;
  if (formData.dealerPhone) data.dealer_phone = formData.dealerPhone;
  if (formData.dealerInfluence) data.dealer_influence = formData.dealerInfluence;
  if (formData.dealerMotivation) data.dealer_motivation = formData.dealerMotivation;
  data.dealer_has_contract = formData.dealerHasContract || false;
  data.dealer_schedule = formData.dealerSchedule || [];
  
  if (formData.currentStock) data.current_stock = formData.currentStock;
  if (formData.activationType) data.activation_type = formData.activationType;
  if (formData.wholesalerName) data.wholesaler_name = formData.wholesalerName;
  if (formData.selectedPack) data.selected_pack = formData.selectedPack;
  if (formData.notes) data.notes = formData.notes;
  data.photo_taken = formData.photoTaken || false;
  
  data.updated_at = new Date().toISOString();
  
  return data;
};

const VisitEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialData, setInitialData] = useState<Partial<MedicalVisit> | null>(null);

  useEffect(() => {
    if (id) {
      fetchVisit();
    }
  }, [id]);

  const fetchVisit = async () => {
    try {
      setFetchLoading(true);
      const { data, error: fetchError } = await supabase
        .from('medical_visits')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;
      
      console.log('Données récupérées de Supabase:', data);
      
      // Mapper les données vers le format du formulaire
      const mappedData = mapDatabaseToForm(data);
      console.log('Données mappées pour le formulaire:', mappedData);
      
      setInitialData(mappedData);
    } catch (err) {
      console.error('Erreur:', err);
      setError('Erreur lors du chargement de la visite');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSubmit = async (formData: Partial<MedicalVisit>) => {
    try {
      setLoading(true);
      setError(null);
      
      // Mapper les données du formulaire vers le format de la base
      const dbData = mapFormToDatabase(formData);
      
      console.log('Données à envoyer:', dbData);
      
      const { error: updateError } = await supabase
        .from('medical_visits')
        .update(dbData)
        .eq('id', id);

      if (updateError) throw updateError;

      alert('Visite modifiée avec succès!');
      navigate('/visits');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la modification';
      console.error('Erreur:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/visits');
  };

  if (fetchLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!initialData) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">Visite non trouvée</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/visits')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Retour aux visites
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Modifier la Visite</h1>
          <p className="text-gray-600 mt-2">
            Délégué: <span className="font-semibold">{currentUser?.name}</span>
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-semibold mb-2">❌ Erreur</p>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Formulaire */}
        <VisitForm 
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
          initialData={initialData}
        />
      </div>
    </div>
  );
};

export default VisitEditPage;
