import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { useClients } from '../../context/ClientContext';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import ConfirmationModal from '../../components/ConfirmationModal';
import { MedicalVisit } from '@/types';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { usePermissions } from '../../hooks/usePermissions';

const MedicalVisitsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { canAccess } = usePermissions();
  const { showNotification } = useNotification();
  const [visits, setVisits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDelegate, setFilterDelegate] = useState('');
  const [delegates, setDelegates] = useState<any[]>([]);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [visitToDelete, setVisitToDelete] = useState<any | null>(null);
  const [visitToConvert, setVisitToConvert] = useState<any | null>(null);

  // ✅ CORRECTION: Vérification basée sur les permissions de la base de données
  const hasAccess = canAccess('visits');
  const canConvert =
    currentUser && ['Admin', 'Gérant'].includes(currentUser.role);
  const canDelete =
    currentUser && ['Admin', 'Gérant'].includes(currentUser.role);

  useEffect(() => {
    if (hasAccess) {
      fetchVisits();
      fetchDelegates();
    }
  }, [hasAccess]);

  const fetchDelegates = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, name, role')
        .eq('role', 'Délégué')
        .order('name');

      if (error) throw error;
      setDelegates(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des délégués:', error);
    }
  };

  const fetchVisits = async () => {
    try {
      setLoading(true);

      // Requête avec jointure pour récupérer le nom du délégué
      let query = supabase.from('medical_visits').select(`
          *,
          delegate:profiles!delegate_id(id, name)
        `);

      // Si délégué ou commercial, voir uniquement ses visites
      if (
        currentUser?.role === 'Délégué' ||
        currentUser?.role === 'Commercial'
      ) {
        query = query.eq('delegate_id', currentUser.id);
      }

      const { data, error } = await query.order('visit_date', {
        ascending: false,
      });

      if (error) throw error;
      setVisits(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des visites:', error);
    } finally {
      setLoading(false);
    }
  };
  const { refreshClients } = useClients();

  const handleDeleteVisitClick = (visit: any) => {
    if (!canDelete) {
      showNotification(
        "Vous n'avez pas la permission de supprimer des visites.",
        'error'
      );
      return;
    }
    setVisitToDelete(visit);
  };

  const confirmDeleteVisit = async () => {
    if (!visitToDelete) return;
    try {
      const { error } = await supabase
        .from('medical_visits')
        .delete()
        .eq('id', visitToDelete.id);
      if (error) throw error;
      setVisitToDelete(null);
      await fetchVisits();
      showNotification('Visite supprimée avec succès.', 'success');
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      showNotification('Erreur lors de la suppression de la visite.', 'error');
    }
  };

  const handleConvertToClientClick = (visit: any) => {
    if (!canConvert) {
      showNotification(
        "Vous n'avez pas la permission de convertir des visites.",
        'error'
      );
      return;
    }
    if (visit.converted_to_client) {
      showNotification('Cette visite a déjà été convertie en client.', 'info');
      return;
    }
    setVisitToConvert(visit);
  };

  const confirmConvertToClient = async () => {
    if (!visitToConvert) return;
    setConvertingId(visitToConvert.id);
    try {
      const { error } = await supabase.rpc('convert_visit_to_client', {
        visit_id: visitToConvert.id,
      });
      if (error) throw error;
      setVisitToConvert(null);
      await fetchVisits();
      await refreshClients();
      showNotification(
        `Client créé avec succès : ${visitToConvert.pv_name}`,
        'success'
      );
    } catch (error: any) {
      console.error('Erreur lors de la conversion:', error);
      showNotification(
        `Erreur lors de la conversion: ${error.message || 'Erreur inconnue'}`,
        'error'
      );
      setConvertingId(null);
    }
  };

  const filteredVisits = visits.filter((visit: any) => {
    const matchSearch =
      visit.pv_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.delegate?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.buyer_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchDelegate =
      !filterDelegate || visit.delegate_id === filterDelegate;

    return matchSearch && matchDelegate;
  });

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">Vous n'avez pas accès à cette page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          {/* En-tête */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {currentUser?.role === 'Délégué' ||
                currentUser?.role === 'Commercial'
                  ? 'Mes Visites'
                  : 'Visites Médicales'}
              </h1>
              <p className="text-gray-600 mt-2">
                {currentUser?.role === 'Délégué' ||
                currentUser?.role === 'Commercial'
                  ? 'Gestion de vos visites'
                  : 'Gestion des visites des délégués médicaux'}
              </p>
            </div>
            <button
              onClick={() => navigate('/visits/create')}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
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
                  placeholder="Rechercher par pharmacie, délégué, ville..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Filtre délégué - Uniquement pour Admin/Gérant */}
              {currentUser?.role !== 'Délégué' &&
                currentUser?.role !== 'Commercial' && (
                  <select
                    value={filterDelegate}
                    onChange={e => setFilterDelegate(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Tous les délégués</option>
                    {delegates.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                )}
            </div>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-4">
              <p className="text-gray-600 text-sm">Total des visites</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredVisits.length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <p className="text-gray-600 text-sm">Visites converties</p>
              <p className="text-2xl font-bold text-green-600">
                {filteredVisits.filter(v => v.converted_to_client).length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <p className="text-gray-600 text-sm">En attente</p>
              <p className="text-2xl font-bold text-orange-600">
                {filteredVisits.filter(v => !v.converted_to_client).length}
              </p>
            </div>
          </div>

          {/* Liste des visites */}
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              <p className="text-gray-600 mt-2">Chargement...</p>
            </div>
          ) : filteredVisits.length === 0 ? (
            <div className="text-center py-8 bg-white rounded-lg shadow">
              <p className="text-gray-600">Aucune visite trouvée</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                      {currentUser?.role !== 'Délégué' &&
                        currentUser?.role !== 'Commercial' && (
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Délégué
                          </th>
                        )}
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Pharmacie
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Ville
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Type
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Statut
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Stock
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Statut Conversion
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredVisits.map((visit: any) => (
                      <tr
                        key={visit.id}
                        className="hover:bg-gray-50 transition"
                      >
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {new Date(visit.visit_date).toLocaleDateString(
                            'fr-FR'
                          )}
                        </td>
                        {currentUser?.role !== 'Délégué' &&
                          currentUser?.role !== 'Commercial' && (
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {visit.delegate?.name || 'N/A'}
                            </td>
                          )}
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {visit.pv_name}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {visit.city || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {visit.pv_type}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              visit.pv_status === 'Actif'
                                ? 'bg-green-100 text-green-800'
                                : visit.pv_status === 'Nouveau'
                                  ? 'bg-blue-100 text-blue-800'
                                  : visit.pv_status === 'Dormant'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {visit.pv_status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {visit.current_stock}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {visit.converted_to_client ? (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircleIcon className="w-4 h-4" />
                              Converti
                            </span>
                          ) : (
                            <span className="text-orange-600">En attente</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => navigate(`/visits/${visit.id}`)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                              title="Voir détails"
                            >
                              <EyeIcon className="w-5 h-5" />
                            </button>

                            <button
                              onClick={() =>
                                navigate(`/visits/edit/${visit.id}`)
                              }
                              className="p-1 text-yellow-600 hover:bg-yellow-50 rounded transition"
                              title="Modifier"
                            >
                              <PencilIcon className="w-5 h-5" />
                            </button>

                            {canConvert && !visit.converted_to_client && (
                              <button
                                onClick={() =>
                                  handleConvertToClientClick(visit)
                                }
                                disabled={convertingId === visit.id}
                                className="p-1 text-purple-600 hover:bg-purple-50 rounded transition disabled:opacity-50"
                                title="Convertir en client"
                              >
                                <ArrowRightIcon className="w-5 h-5" />
                              </button>
                            )}

                            {canDelete && (
                              <button
                                onClick={() => handleDeleteVisitClick(visit)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded transition"
                                title="Supprimer"
                              >
                                <TrashIcon className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!visitToDelete}
        onClose={() => setVisitToDelete(null)}
        onConfirm={confirmDeleteVisit}
        title="Supprimer la visite"
        message={
          visitToDelete
            ? `Êtes-vous sûr de vouloir supprimer cette visite (${visitToDelete.pv_name}) ?`
            : ''
        }
      />
      <ConfirmationModal
        isOpen={!!visitToConvert}
        onClose={() => setVisitToConvert(null)}
        onConfirm={confirmConvertToClient}
        title="Convertir en client"
        message={
          visitToConvert
            ? `Convertir la visite "${visitToConvert.pv_name}" en fiche client ?`
            : ''
        }
        confirmButtonText="Convertir"
        confirmButtonClass="bg-green-600 hover:bg-green-700"
      />
    </>
  );
};

export default MedicalVisitsPage;
