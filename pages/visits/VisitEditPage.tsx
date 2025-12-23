import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import VisitForm from './components/VisitForm';
import { MedicalVisit } from '../types';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const VisitEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [visit, setVisit] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchVisit();
  }, [id]);

  const fetchVisit = async () => {
    try {
      const { data, error: err } = await supabase
        .from('medical_visits')
        .select('*')
        .eq('id', id)
        .single();
      if (err) throw err;
      setVisit(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading visit');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData: any) => {
    if (!id) return;
    try {
      setUpdating(true);
      const dbData: any = {};
      if (formData.pvName) dbData.pv_name = formData.pvName;
      if (formData.pvType) dbData.pv_type = formData.pvType;
      if (formData.pvStatus) dbData.pv_status = formData.pvStatus;
      if (formData.delegateName) dbData.delegate_name = formData.delegateName;
      if (formData.buyerName) dbData.buyer_name = formData.buyerName;
      if (formData.buyerAvailability) dbData.buyer_availability = formData.buyerAvailability;
      if (formData.dealerName) dbData.dealer_name = formData.dealerName;
      if (formData.dealerInfluence) dbData.dealer_influence = formData.dealerInfluence;
      if (formData.dealerMotivation) dbData.dealer_motivation = formData.dealerMotivation;
      if (formData.currentStock) dbData.current_stock = formData.currentStock;
      if (formData.activationType) dbData.activation_type = formData.activationType;
      if (formData.notes) dbData.notes = formData.notes;
      const { error: err } = await supabase
        .from('medical_visits')
        .update(dbData)
        .eq('id', id);
      if (err) throw err;
      navigate('/visits');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="p-8">Chargement...</div>;
  if (!visit) return <div className="p-8">Visite non trouvee</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/visits')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-8"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Retour a la liste
        </button>
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Modifier la Visite</h1>
        {error && <div className="text-red-600 mb-4">{error}</div>}
        <VisitForm onSubmit={handleSubmit} loading={updating} initialData={visit} />
      </div>
    </div>
  );
};

export default VisitEditPage;
