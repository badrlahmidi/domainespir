import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeftIcon, PencilIcon } from '@heroicons/react/24/outline';

const VisitDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [visit, setVisit] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchVisit();
    }
  }, [id]);

  const fetchVisit = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('medical_visits')
        .select(`
          *,
          delegate:profiles!delegate_id(id, name)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setVisit(data);
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors du chargement de la visite');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!visit) {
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
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate('/visits')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Retour aux visites
          </button>
          <button
            onClick={() => navigate(`/visits/edit/${id}`)}
            className="flex items-center gap-2 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition"
          >
            <PencilIcon className="w-5 h-5" />
            Modifier
          </button>
        </div>

        {/* Title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">{visit.pv_name}</h1>
          <p className="text-gray-600 mt-2">
            Visite du {new Date(visit.visit_date).toLocaleDateString('fr-FR')}
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Délégué */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Délégué</h2>
            <p className="text-gray-700">{visit.delegate?.name || 'N/A'}</p>
          </div>

          {/* Point de Vente */}
          <div className="border-t pt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Point de Vente</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Type</p>
                <p className="font-medium">{visit.pv_type}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Statut</p>
                <p className="font-medium">{visit.pv_status}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Ville</p>
                <p className="font-medium">{visit.city || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Téléphone</p>
                <p className="font-medium">{visit.phone || '-'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-600">Adresse</p>
                <p className="font-medium">{visit.address || '-'}</p>
              </div>
            </div>
          </div>

          {/* Acheteur */}
          {visit.buyer_name && (
            <div className="border-t pt-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Acheteur</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Nom</p>
                  <p className="font-medium">{visit.buyer_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Disponibilité</p>
                  <p className="font-medium">{visit.buyer_availability || '-'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Dealer */}
          {visit.dealer_name && (
            <div className="border-t pt-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Dealer</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Nom</p>
                  <p className="font-medium">{visit.dealer_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Influence</p>
                  <p className="font-medium">{visit.dealer_influence || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Motivation</p>
                  <p className="font-medium">{visit.dealer_motivation || '-'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Stock */}
          <div className="border-t pt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Stock et Activation</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Stock actuel</p>
                <p className="font-medium">{visit.current_stock}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Type d'activation</p>
                <p className="font-medium">{visit.activation_type || '-'}</p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {visit.notes && (
            <div className="border-t pt-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Notes</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{visit.notes}</p>
            </div>
          )}

          {/* Statut Conversion */}
          <div className="border-t pt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Statut de Conversion</h2>
            {visit.converted_to_client ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">✓ Converti en client</p>
                <p className="text-green-700 text-sm mt-1">
                  Le {new Date(visit.converted_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
            ) : (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-orange-800 font-medium">En attente de conversion</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitDetailsPage;
