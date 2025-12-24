import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient'
  ;import { MedicalVisit } from '../types';
import { PlusIcon, MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';

const MedicalVisitsPage: React.FC = () => {
  const navigate = useNavigate();
  const [visits, setVisits] = useState<MedicalVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDelegate, setFilterDelegate] = useState('');
  const [delegates, setDelegates] = useState<string[]>([]);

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

  const filteredVisits = visits.filter((visit: any) => {
    const matchSearch = 
      visit.pv_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.delegate_name.toLowerCase().includes(searchTerm.toLowerCase());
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
          <div className="
          grid-cols-1 md:grid-cols-3 gap-4">
            {/* Recherche */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher..."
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
        ) : (      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border border-gray-300 px-4 py-2 text-left">Nom du Client</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Type</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Ville</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Délégué</th>
              <th className="border border-gray-300 px-4 py-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredVisits.map((visit: any) => (
              <tr key={visit.id} className="hover:bg-gray-50 border border-gray-300">
                <td className="border border-gray-300 px-4 py-2">{visit.pv_name || '-'}</td>
                <td className="border border-gray-300 px-4 py-2">{visit.pv_type || '-'}</td>
                <td className="border border-gray-300 px-4 py-2">{visit.pv_city || '-'}</td>
                <td className="border border-gray-300 px-4 py-2">{visit.delegate_name || '-'}</td>
                <td className="border border-gray-300 px-4 py-2">
                  <div className="flex gap-2 justify-center flex-wrap">
                    <button
                      onClick={() => navigate(`/visits/${visit.id}`)}
                      className="px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm whitespace-nowrap"
                    >
                      Consulter
                    </button>
                    <button
                      onClick={() => navigate(`/visits/${visit.id}/edit`)}
                      className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 text-sm whitespace-nowrap"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={async () => {
                        if (window.confirm('Supprimer cette visite ?')) {
                          try {
                            try {
                      const { error } = await supabase
                        .from('medical_visits')
                        .delete()
                        .eq('id', visit.id);
                      
                      if (error) {
                        alert(`Erreur lors de la suppression: ${error.message}`);
                        console.error('Erreur suppression:', error);
                      } else {
                        // Suppression réussie - mettre à jour l'état
                        setVisits(visits.filter(v => v.id !== visit.id));
                        alert('Visite supprimée avec succès!');
                      }
                    } catch (err: any) {
                      alert(`Erreur: ${err.message || 'Impossible de supprimer la visite'}`);
                      console.error('Erreur suppression:', err);
                    }
                      className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm whitespace-nowrap"
                    >
                      Supprimer
                    </button>
                    <button
                      onClick={() => navigate(`/visits/${visit.id}?transferToClient=true`)}
                      className="px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm whitespace-nowrap"
                    >
                      Transférer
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
