import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../supabaseClient';
import { MedicalVisit } from '../types';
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVisits.map((visit: any) => (
              <div
                key={visit.id}
                onClick={() => navigate(`/visits/${visit.id}`)}
                className="bg-white rounded-lg shadow hover:shadow-lg cursor-pointer p-6 transition"
              >
                <div className="mb-4">
                  <h3 className="font-bold text-lg text-gray-900">{visit.pv_name}</h3>
                  <p className="text-sm text-gray-600">{visit.pv_type}</p>
                </div>
                
                <div className="space-y-2 text-sm">
                  <p><strong>Délégué:</strong> {visit.delegate_name}</p>
                  <p><strong>Statut PV:</strong> {visit.pv_status}</p>
                  <p><strong>Activation:</strong> {visit.activation_type || 'Non définie'}</p>
                  <p className="text-gray-500">
                    {new Date(visit.visit_date).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicalVisitsPage;
