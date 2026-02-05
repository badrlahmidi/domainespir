import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { MedicalVisit, PVType, PVStatus } from '@/types';
import { useNotification } from '../../context/NotificationContext';
import {
  ArrowLeftIcon,
  PencilSquareIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
  BuildingStorefrontIcon,
  ArchiveBoxIcon,
  ClipboardDocumentCheckIcon,
} from '@heroicons/react/24/outline';

const VisitDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [visit, setVisit] = useState<MedicalVisit | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVisit = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('medical_visits')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        if (data) setVisit(data);
      } catch (err) {
        console.error('Erreur lors du chargement de la visite:', err);
        showNotification(
          'Impossible de charger les détails de la visite.',
          'error'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVisit();
  }, [id, showNotification]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!visit) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-700">Visite non trouvée</h2>
        <button
          onClick={() => navigate('/visites')}
          className="mt-4 text-green-600 hover:underline"
        >
          Retour à la liste des visites
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/visites')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
          >
            <ArrowLeftIcon className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {visit.pv_name}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Visite du {new Date(visit.visit_date).toLocaleDateString('fr-FR')}
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            to={`/visits/edit/${visit.id}`}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
          >
            <PencilSquareIcon className="h-5 w-5" />
            Modifier
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Section 1: Informations Point de Vente & Gérant */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <div className="flex items-center gap-2 mb-6 border-b pb-4">
              <BuildingStorefrontIcon className="h-6 w-6 text-green-600" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Point de Vente & Gérant
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
              <div>
                <p className="text-sm text-gray-500 mb-1">Type de PV</p>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  {visit.pv_type}
                </span>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Statut</p>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    visit.pv_status === 'Actif'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {visit.pv_status}
                </span>
              </div>

              <div className="flex items-start gap-3">
                <MapPinIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Adresse & Quartier</p>
                  <p className="text-gray-900 dark:text-white">
                    {visit.pv_address || 'Non spécifiée'}
                    {visit.pv_quarter && `, ${visit.pv_quarter}`}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 font-medium">
                    {visit.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <PhoneIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Téléphone PV</p>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {visit.phone || 'N/A'}
                  </p>
                </div>
              </div>

              {/* ✨ Affichage Informations Gérant */}
              <div className="md:col-span-2 mt-4 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-900/30 flex flex-wrap gap-8">
                <div>
                  <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">
                    Nom du Gérant
                  </p>
                  <p className="text-gray-900 dark:text-white font-semibold">
                    {visit.manager_name || 'Non renseigné'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">
                    Téléphone Gérant
                  </p>
                  <p className="text-gray-900 dark:text-white font-semibold">
                    {visit.manager_phone || 'Non renseigné'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Acheteur & Dealer */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <div className="flex items-center gap-2 mb-6 border-b pb-4">
              <UserIcon className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Contacts & Interlocuteurs
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Acheteur */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-700 dark:text-gray-300">
                  Acheteur
                </h3>
                <div>
                  <p className="text-sm text-gray-500">Nom & Fonction</p>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {visit.buyer_name || 'N/A'}{' '}
                    {visit.buyer_function && `(${visit.buyer_function})`}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Disponibilité</p>
                  <p className="text-gray-900 dark:text-white">
                    {visit.buyer_availability}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`w-3 h-3 rounded-full ${visit.buyer_present ? 'bg-green-500' : 'bg-red-500'}`}
                  ></span>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Acheteur {visit.buyer_present ? 'présent' : 'absent'} lors
                    de la visite
                  </p>
                </div>
              </div>

              {/* Dealer */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-700 dark:text-gray-300">
                  Dealer / Vendeur
                </h3>
                <div>
                  <p className="text-sm text-gray-500">Nom & Téléphone</p>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {visit.dealer_name || 'N/A'}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    {visit.dealer_phone}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Horaires de présence</p>
                  <div className="flex gap-1 flex-wrap mt-1">
                    {visit.dealer_schedule && visit.dealer_schedule.length > 0
                      ? visit.dealer_schedule.map(s => (
                          <span
                            key={s}
                            className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-xs rounded-md"
                          >
                            {s}
                          </span>
                        ))
                      : 'Non renseigné'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: Stock & Notes */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <div className="flex items-center gap-2 mb-6 border-b pb-4">
              <ArchiveBoxIcon className="h-6 w-6 text-orange-600" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Stock & Activation
              </h2>
            </div>

            <div className="space-y-6">
              <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/10 rounded-lg">
                <p className="text-sm text-orange-700 dark:text-orange-400 font-medium mb-1">
                  Stock Actuel
                </p>
                <p className="text-3xl font-black text-orange-600">
                  {visit.current_stock}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Type d'activation</p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {visit.activation_type || 'Aucune'}
                </p>
              </div>

              {visit.wholesaler_name && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Grossiste</p>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {visit.wholesaler_name}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Photo prise
                </span>
                <span
                  className={`px-2 py-1 text-xs font-bold rounded ${visit.photo_taken ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                >
                  {visit.photo_taken ? 'OUI' : 'NON'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <div className="flex items-center gap-2 mb-4 border-b pb-4">
              <ClipboardDocumentCheckIcon className="h-6 w-6 text-purple-600" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Notes
              </h2>
            </div>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap italic">
              {visit.notes || 'Aucune note particulière.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitDetailsPage;
