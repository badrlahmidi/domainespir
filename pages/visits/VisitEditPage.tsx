import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import VisitForm from './components/VisitForm';
import { MedicalVisit } from '@/types';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const VisitEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialData, setInitialData] = useState<Partial<MedicalVisit> | null>(
    null
  );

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

      // On passe les données telles quelles car le formulaire est désormais aligné (snake_case)
      setInitialData(data);
    } catch (err) {
      console.error('Erreur lors du chargement:', err);
      setError('Erreur lors du chargement de la visite');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSubmit = async (formData: Partial<MedicalVisit>) => {
    try {
      setLoading(true);
      setError(null);

      // Préparation des données pour la mise à jour
      const updateData = {
        ...formData,
        updated_at: new Date().toISOString(),
      };

      const { error: updateError } = await supabase
        .from('medical_visits')
        .update(updateData)
        .eq('id', id);

      if (updateError) throw updateError;

      showNotification('Visite modifiée avec succès.', 'success');
      navigate('/visits');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la modification';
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
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Chargement de la visite...
          </p>
        </div>
      </div>
    );
  }

  if (!initialData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-red-800 dark:text-red-400">
              Visite non trouvée ou indisponible.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/visits')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Retour à la liste
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Modifier la Visite
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Point de vente :{' '}
            <span className="font-semibold text-green-600">
              {initialData.pv_name}
            </span>
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-400 font-semibold mb-1">
              ❌ Erreur
            </p>
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        )}

        {/* Formulaire utilisant l'interface MedicalVisit (snake_case) */}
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
