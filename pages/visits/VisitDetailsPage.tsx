import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient'
  ;import { MedicalVisit } from '../types';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { TransferToClientButton } from './components/TransferToClientButton';

const VisitDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [visit, 34
        ] = useState<MedicalVisit | null>(null);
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
        setVisit({...data, pvName: data.pv_name || data.pvName, delegateName: data.delegate_name, pvType: data.pv_type, pvStatus: data.pv_status, visitDate: data.visit_date, buyerName: data.buyer_name, buyerAvailability: data.buyer_availability, dealerName: data.dealer_name, dealerInfluence: data.dealer_influence, dealerMotivation: data.dealer_motivation, currentStock: data.current_stock, activationType: data.activation_type, notes: data.notes});
               // Search for client by pvName
       if (data?.pvName) {
        const { data: clientData } = await supabase
          .from('clients')
          .select('id')
          .eq('name', data.pvName)
          .single();
        if (clientData?.id) {
          setClientId(clientData.id);
        }
       }
      } catch (error) {
        console.error('Erreur:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVisit();
  }, [id]);

  if (loading) return <div className="p-8">Chargement...</div>;
  if (!visit) return <div className="p-8">Visite non trouvée</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/visits')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-8"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Retour à la liste
        </button>

        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">{visit.pvName}</h1>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <h2 className="text-xl font-bold text-gray-700 mb-4">Point de Vente</h2>
              <p><strong>Nom:</strong> {visit.pvName}</p>
              <p><strong>Type:</strong> {visit.pvType}</p>
              <p><strong>Statut:</strong> {visit.pvStatus}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-700 mb-4">Délégué</h2>
              <p><strong>Nom:</strong> {visit.delegateName}</p>
              <p><strong>Date:</strong> {visit.visitDate ? new Date(visit.visitDate).toLocaleDateString('fr-FR') : 'N/A'}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-700 mb-4">Décideur</h2>
              <p><strong>Nom:</strong> {visit.buyerName || 'N/A'}</p>
              <p><strong>Disponibilité:</strong> {visit.buyerAvailability || 'N/A'}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-700 mb-4">Dealer</h2>
              <p><strong>Nom:</strong> {visit.dealerName || 'N/A'}</p>
              <p><strong>Influence:</strong> {visit.dealerInfluence || 'N/A'}</p>
              <p><strong>Motivation:</strong> {visit.dealerMotivation || 'N/A'}</p>
            </div>
          </div>

          {visit.notes && (
            <div className="mt-8 p-4 bg-gray-50 rounded">
              <h2 className="text-lg font-bold text-gray-700 mb-2">Notes</h2>
              <p>{visit.notes}</p>
            </div>
            )}
          
      
          {/* Button to transfer coordinates to client file */}
          {visit && ( clientId &&
            <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
              <TransferToClientButton
                visitData={visit}
                clientId={clientId} // Using visit.id as fallback; consider linking to actual client ID
                pvName={visit.pvName || 'Point de Vente'}
                onSuccess={() => {
                  console.log('Coordonnées transférées avec succès');
                  // Optional: refresh data or show toast notification
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VisitDetailsPage;
