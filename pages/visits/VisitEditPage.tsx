import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import VisitForm from './components/VisitForm';
import { MedicalVisit } from '../types';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

interface Dealer {
  id: string;
  user_metadata?: {
    name?: string;
  };
  email?: string;
}

const VisitEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [visit, setVisit] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [dealersLoading, setDealersLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    
    const fetchVisit = async () => {
      try {
        setLoading(true);
        const { data, error: fetchError } = await supabase
          .from('medical_visits')
          .select('*')
          .eq('id', id)
          .single();

        if (fetchError) throw fetchError;
        setVisit(data);
      } catch (err) {
        console.error('Error fetching visit:', err);
        setError('Erreur lors du chargement de la visite');
      } finally {
        setLoading(false);
      }
    };

    fetchVisit();
  }, [id]);

  // Load dealers from users table
  useEffect(() => {
    const fetchDealers = async () => {
      try {
        setDealersLoading(true);
        const { data, error: fetchError } = await supabase
          .from('users')
          .select('id, user_metadata, email')
          .order('user_metadata->name', { ascending: true });

        if (fetchError) {
          console.error('Error fetching dealers:', fetchError);
          setDealers([]);
        } else if (data) {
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
    if (!id) return;

    try {
      setUpdating(true);
      setError(null);

      const dbData = {
        ...(formData.delegateName && { delegate_name: formData.delegateName }),
        ...(formData.pvName && { pv_name: formData.pvName }),
        ...(formData.pvType && { pv_type: formData.pvType }),
        ...(formData.pvStatus && { pv_status: formData.pvStatus }),
        ...(formData.buyerName && { buyer_name: formData.buyerName }),
        ...(formData.buyerAvailability && { buyer_availability: formData.buyerAvailability }),
        ...(formData.dealerName && { dealer_name: formData.dealerName }),
        ...(formData.dealerInfluence && { dealer_influence: formData.dealerInfluence }),
        ...(formData.dealerMotivation && { dealer_motivation: formData.dealerMotivation }),
        ...(formData.currentStock && { current_stock: formData.currentStock }),
        ...(formData.activationType && { activation_type: formData.activationType }),
        ...(formData.notes && { notes: formData.notes }),
        ...(formData.city && { city: formData.city }),
        ...(formData.phone && { phone: formData.phone }),
        updated_at: new Date().toISOString(),
      };

      const { error: updateError } = await supabase
        .from('medical_visits')
        .update(dbData)
        .eq('id', id);

      if (updateError) throw updateError;

      setTimeout(() => {
        navigate('/visits');
      }, 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la mise à jour';
      console.error('Update error:', errorMessage);
      setError(errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto text-center text-gray-600">Chargement...</div>
      </div>
    );
  }

  if (error || !visit) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-semibold">{error || 'Visite non trouvée'}</p>
          </div>
          <button
            onClick={() => navigate('/visits')}
            className="flex items-center gap-2 text-teal-600 hover:text-teal-700"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Retour aux visites
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <button
            onClick={() => navigate('/visits')}
            className="flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Retour
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Modifier Visite DPD</h1>
          <p className="text-gray-600 mt-2">Mise à jour de la visite DPD</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-semibold mb-2">Erreur:</p>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <VisitForm
          onSubmit={handleSubmit}
          loading={updating}
          dealers={dealers}
          dealersLoading={dealersLoading}
        />
      </div>
    </div>
  );
};

export default VisitEditPage;
