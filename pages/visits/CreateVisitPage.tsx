import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../supabaseClient'
  ;import VisitForm from './components/VisitForm';
import { MedicalVisit } from '../types';

const CreateVisitPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: Partial<MedicalVisit>) => {
    try {
      setLoading(true);
      setError(null);

      const { error: insertError } = await supabase
        .from('medical_visits')
        .insert([{
          ...formData,
          visit_date: new Date().toISOString(),
        }]);

      if (insertError) throw insertError;

      navigate('/visits');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'enregistrement');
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
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
            {error}
          </div>
        )}

        <VisitForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
};

export default CreateVisitPage;
