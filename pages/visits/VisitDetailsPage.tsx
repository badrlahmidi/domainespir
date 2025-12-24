import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { MedicalVisit } from '../types';
import { ArrowLeftIcon, PencilIcon } from '@heroicons/react/24/outline';
import TransferToClientButton from './components/TransferToClientButton';

const VisitDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [visit, setVisit] = useState<MedicalVisit | null>(null);
  const [loading, setLoading] = useState(true);
  const [clientId, setClientId] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchVisit = async () => {
      try {
        const { data, error } = await supabase
          .from('medical_visits')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setVisit(data);
      } catch (error) {
        console.error('Error fetching visit:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVisit();
  }, [id]);

  const handleTransferSuccess = () => {
    setTimeout(() => {
      navigate('/clients');
    }, 1000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto text-center text-gray-600">Chargement...</div>
      </div>
    );
  }

  if (!visit) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-semibold">Visite non trouvée</p>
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Détails Visite DPD</h1>
              <p className="text-gray-600 mt-2">{visit.pv_name}</p>
            </div>
            <button
              onClick={() => navigate(`/visits/${id}/edit`)}
              className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
            >
              <PencilIcon className="w-5 h-5" />
              Modifier
            </button>
          </div>
        </div>

        {/* Visit Details Card */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Client Information */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">Informations Client</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Nom Décideur</label>
                  <p className="text-gray-900">{visit.delegate_name || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Nom Acheteur</label>
                  <p className="text-gray-900">{visit.buyer_name || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Téléphone</label>
                  <p className="text-gray-900">{visit.phone || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Ville</label>
                  <p className="text-gray-900">{visit.city || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Disponibilité</label>
                  <p className="text-gray-900">{visit.buyer_availability || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Dealer Information */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">Informations Dealer</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Dealer</label>
                  <p className="text-gray-900">{visit.dealer_name || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Influence</label>
                  <p className="text-gray-900">{visit.dealer_influence || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Motivation</label>
                  <p className="text-gray-900">{visit.dealer_motivation || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Visit Details */}
          <div className="mt-8 pt-8 border-t grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Détails Visite</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Point de Vente</label>
                  <p className="text-gray-900">{visit.pv_name || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Type PV</label>
                  <p className="text-gray-900">{visit.pv_type || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Statut PV</label>
                  <p className="text-gray-900">{visit.pv_status || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Stock Actuel</label>
                  <p className="text-gray-900">{visit.current_stock || 'N/A'}</p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Activation</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Type d'Activation</label>
                  <p className="text-gray-900">{visit.activation_type || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Date Visite</label>
                  <p className="text-gray-900">
                    {visit.visit_date ? new Date(visit.visit_date).toLocaleDateString('fr-FR') : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {visit.notes && (
            <div className="mt-8 pt-8 border-t">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Notes</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{visit.notes}</p>
            </div>
          )}
        </div>

        {/* Transfer to Client Button */}
        <div className="bg-teal-50 border border-teal-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-teal-900 mb-4">Transférer vers Fiche Client</h2>
          <p className="text-teal-800 mb-4">
            Vous pouvez transférer les informations de cette visite vers la fiche client pour enregistrer le client.
          </p>
          <TransferToClientButton
            visitData={visit}
            clientId={clientId || ''}
            pvName={visit.pv_name || ''}
            onSuccess={handleTransferSuccess}
          />
        </div>
      </div>
    </div>
  );
};

export default VisitDetailsPage;
