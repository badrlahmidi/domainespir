import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { MedicalVisit } from '../types';
import { PlusIcon, MagnifyingGlassIcon, ArrowRightIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

const MedicalVisitsPage: React.FC = () => {
  const navigate = useNavigate();
  const [visits, setVisits] = useState<MedicalVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDelegate, setFilterDelegate] = useState('');
  const [delegates, setDelegates] = useState<string[]>([]);
  const [convertingId, setConvertingId] = useState<string | null>(null);

  useEffect(() => {
    fetchVisits();
  }, []);

  const fetchVisits = async () => {
    try {
      const { data, error } = await supabase
        .from('medical_visits')
        .select('*')
        .order('visit_date', { ascending: false });

      if (error) throw error;

      setVisits(data || []);
      // Extraire les délégués uniques
      const uniqueDelegates = Array.from(
        new Set((data || []).map((v: any) => v.delegate_name))
      ) as string[];
      setDelegates(uniqueDelegates.sort());
    } catch (error) {
      console.error('Erreur lors du chargement des visites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVisit = async (visitId: string) => {
    try {
      const { error } = await supabase
        .from('medical_visits')
        .delete()
        .eq('id', visitId);

      if (error) throw error;
      await fetchVisits();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  };

  const handleConvertToClient = async (visit: any) => {
    setConvertingId(visit.id);
    try {
      // Créer un nouveau client à partir de la visite
      const clientData = {
        name: visit.pv_name,
        city: visit.city || '',
        address: visit.address || '',
        phone: visit.phone || '',
        type: 'Pharmacie',
        contact_person: visit.buyer_name || visit.dealer_name || '',
        notes: `Converti depuis visite du ${new Date(visit.visit_date).toLocaleDateString('fr-FR')}\n${visit.notes || ''}`,
        created_at: new Date().toISOString()
      };

      const { data: newClient, error: clientError } = await supabase
        .from('clients')
        .insert([clientData])
        .select()
        .single();

      if (clientError) throw clientError;

      // Marquer la visite comme convertie
      const { error: updateError } = await supabase
        .from('medical_visits')
        .update({ 
          converted_to_client: true,
          converted_at: new Date().toISOString(),
          client_id: newClient.id
        })
        .eq('id', visit.id);

      if (updateError) throw updateError;

      // Recharger les visites
      await fetchVisits();
      alert(`Client créé avec succès! Nom: ${newClient.name}`);
    } catch (error) {
      console.error('Erreur lors de la conversion:', error);
      alert('Erreur lors de la conversion en client');
    } finally {
      setConvertingId(null);
    }
  };

  const filteredVisits = visits.filter((visit: any) => {
    const matchSearch =
      visit.pv_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.delegate_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.city?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchDelegate = !filterDelegate || visit.delegate_name === filterDelegate;
    return matchSearch && matchDelegate;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Visites Médicales</h1>
            <p className="text-gray-600 mt-2">Gestion des visites des délégués médicaux</p>
          </div>
          <button
            onClick={() => navigate('/visits/create')}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            <PlusIcon className="w-5 h-5" />
            Nouvelle Visite
          </button>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Recherche */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par pharmacie, délégué ou ville..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            {/* Filtre délégué */}
            <select
              value={filterDelegate}
              onChange={(e) => setFilterDelegate(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Tous les délégués</option>
              {delegates.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Liste des visites */}
        {loading ? (
          <div className="text-center py-8">Chargement...</div>
        ) : filteredVisits.length === 0 ? (
          <div className="text-center py-8 text-gray-600">Aucune visite trouvée</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300 bg-white">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-4 py-2 text-left">Date</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Délégué</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Pharmacie</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Ville</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Acheteur</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Dealer</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Statut</th>
                  <th className="border border-gray-300 px-4 py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVisits.map((visit: any) => (
                  <tr key={visit.id} className="hover:bg-gray-50">
                    <td className="border border-gray-300 px-4 py-2">
                      {new Date(visit.visit_date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">{visit.delegate_name}</td>
                    <td className="border border-gray-300 px-4 py-2 font-medium">{visit.pv_name}</td>
                    <td className="border border-gray-300 px-4 py-2">{visit.city || '-'}</td>
                    <td className="border border-gray-300 px-4 py-2">{visit.buyer_name || '-'}</td>
                    <td className="border border-gray-300 px-4 py-2">{visit.dealer_name || '-'}</td>
                    <td className="border border-gray-300 px-4 py-2">
                      {visit.converted_to_client ? (
                        <span className="flex items-center gap-1 text-green-600 text-sm">
                          <CheckCircleIcon className="w-4 h-4" />
                          Converti
                        </span>
                      ) : (
                        <span className="text-gray-500 text-sm">En attente</span>
                      )}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      <div className="flex gap-2 flex-wrap justify-center">
                        <button
                          onClick={() => navigate('/visits/' + visit.id)}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                        >
                          Voir
                        </button>
                        <button
                          onClick={() => navigate('/visits/edit/' + visit.id)}
                          className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700"
                        >
                          Modifier
                        </button>
                        {!visit.converted_to_client && (
                          <button
                            onClick={() => handleConvertToClient(visit)}
                            disabled={convertingId === visit.id}
                            className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700 disabled:opacity-50 flex items-center gap-1"
                          >
                            <ArrowRightIcon className="w-4 h-4" />
                            {convertingId === visit.id ? 'Conversion...' : 'Vers Client'}
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteVisit(visit.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicalVisitsPage;
