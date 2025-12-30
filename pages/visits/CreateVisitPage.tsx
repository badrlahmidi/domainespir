import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import VisitForm from './components/VisitForm';
import { MedicalVisit } from '../../types';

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

  /**
   * Gère la soumission du formulaire
   * Les données reçues de VisitForm sont déjà au format snake_case compatible avec Supabase
   */
  const handleSubmit = async (formData: Partial<MedicalVisit>) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);
      
      // Préparation du payload final
      const payload = {
        ...formData,
        delegate_id: currentUser.id,
        // On peut aussi stocker le nom pour l'historique si la colonne existe
        delegate_name: currentUser.name, 
        visit_date: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      console.log('Envoi de la visite à Supabase:', payload);
      
      const { data: insertedData, error: insertError } = await supabase
        .from('medical_visits')
        .insert([payload])
        .select();

      if (insertError) {
        console.error('Erreur Supabase insertion:', insertError);
        throw new Error(`Erreur lors de l'enregistrement: ${insertError.message}`);
      }

      console.log('✅ Visite créée avec succès:', insertedData);
      setSuccess(true);
      
      // Redirection vers la liste des visites
      setTimeout(() => {
        navigate('/visits');
      }, 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de l\'enregistrement';
      console.error('Erreur complète lors de la création:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/visits');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors duration-200">
      <div className="max-w-4xl mx-auto">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Nouvelle Visite</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Saisie en tant que : <span className="font-semibold text-green-600 dark:text-green-400">{currentUser.name}</span>
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg animate-pulse">
            <div className="flex items-center">
              <span className="text-red-800 dark:text-red-400 font-bold mr-2">❌ Erreur :</span>
              <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Message de succès */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-green-800 dark:text-green-400 font-semibold flex items-center">
              <span className="mr-2">✓</span> Visite enregistrée avec succès !
            </p>
            <p className="text-green-700 dark:text-green-500 text-sm mt-1 ml-6">Redirection vers le journal des visites...</p>
          </div>
        )}

        {/* Formulaire de visite (VisitForm gère ses propres sections Gérant, Acheteur, etc.) */}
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