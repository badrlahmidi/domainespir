import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { usePermissions } from '../../hooks/usePermissions';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const CreateVisitPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();
  const { canAccess } = usePermissions();
  const [loading, setLoading] = useState(false);
  const [delegates, setDelegates] = useState<any[]>([]);
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'requesting' | 'success' | 'denied' | 'unavailable' | 'timeout'
  >('idle');
  const [locationData, setLocationData] = useState<{
    latitude: number | null;
    longitude: number | null;
    accuracy: number | null;
    capturedAt: string | null;
  }>({ latitude: null, longitude: null, accuracy: null, capturedAt: null });

  const [formData, setFormData] = useState({
    delegate_id: currentUser?.id || '',
    visit_date: new Date().toISOString().split('T')[0],
    pv_name: '',
    pv_type: 'Pharmacie',
    pv_status: 'Nouveau',
    city: '',
    address: '',
    phone: '',
    buyer_name: '',
    buyer_function: '',
    current_stock: '0',
    notes: '',
  });

  // Charger les délégués si Admin/Gérant (doit être avant le return conditionnel)
  useEffect(() => {
    if (currentUser?.role === 'Admin' || currentUser?.role === 'Gérant') {
      fetchDelegates();
    }
  }, [currentUser]);

  // Capturer la position GPS dès l'ouverture du formulaire (best-effort,
  // ne bloque jamais la création de la visite si refusée/indisponible).
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setLocationStatus('unavailable');
      return;
    }
    setLocationStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLocationData({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          capturedAt: new Date().toISOString(),
        });
        setLocationStatus('success');
      },
      err => {
        setLocationStatus(
          err.code === err.PERMISSION_DENIED
            ? 'denied'
            : err.code === err.TIMEOUT
              ? 'timeout'
              : 'unavailable'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  // Vérifier l'accès (après tous les hooks)
  if (!canAccess('visits')) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">
              Vous n&apos;avez pas accès à cette page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const fetchDelegates = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, name, role')
        .in('role', ['Délégué', 'Commercial'])
        .order('name');

      if (error) throw error;
      setDelegates(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des délégués:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from('medical_visits').insert([
        {
          ...formData,
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          location_accuracy: locationData.accuracy,
          location_captured_at: locationData.capturedAt,
        },
      ]);

      if (error) throw error;

      showNotification('Visite créée avec succès.', 'success');
      navigate('/visits');
    } catch (error: any) {
      console.error('Erreur lors de la création:', error);
      showNotification(
        error?.message
          ? `Erreur: ${error.message}`
          : 'Erreur lors de la création.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => navigate('/visits')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Retour aux visites
        </button>

        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Nouvelle Visite Médicale
          </h1>

          {locationStatus === 'requesting' && (
            <p className="text-xs text-gray-500 mb-4">Localisation en cours…</p>
          )}
          {locationStatus === 'success' && (
            <p className="text-xs text-green-600 mb-4">
              Position GPS capturée ✓
            </p>
          )}
          {(locationStatus === 'denied' ||
            locationStatus === 'unavailable' ||
            locationStatus === 'timeout') && (
            <p className="text-xs text-amber-600 mb-4">
              Position GPS non disponible — la visite sera créée sans
              localisation.
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Champ Délégué - Visible uniquement pour Admin/Gérant */}
            {(currentUser?.role === 'Admin' ||
              currentUser?.role === 'Gérant') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Délégué *
                </label>
                <select
                  required
                  value={formData.delegate_id}
                  onChange={e =>
                    setFormData({ ...formData, delegate_id: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Sélectionner un délégué</option>
                  {delegates.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de visite *
              </label>
              <input
                type="date"
                required
                value={formData.visit_date}
                onChange={e =>
                  setFormData({ ...formData, visit_date: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du PV *
              </label>
              <input
                type="text"
                required
                value={formData.pv_name}
                onChange={e =>
                  setFormData({ ...formData, pv_name: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="Pharmacie / Cabinet médical"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type *
                </label>
                <select
                  required
                  value={formData.pv_type}
                  onChange={e =>
                    setFormData({ ...formData, pv_type: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="Pharmacie">Pharmacie</option>
                  <option value="Parapharmacie">Parapharmacie</option>
                  <option value="Grossiste Pharmacie">
                    Grossiste Pharmacie
                  </option>
                  <option value="Grossiste Parapharmacie">
                    Grossiste Parapharmacie
                  </option>
                  <option value="Divers">Divers</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Statut *
                </label>
                <select
                  required
                  value={formData.pv_status}
                  onChange={e =>
                    setFormData({ ...formData, pv_status: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="Nouveau">Nouveau</option>
                  <option value="Actif">Actif</option>
                  <option value="Dormant">Dormant</option>
                  <option value="Sans stock">Sans stock</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ville
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={e =>
                  setFormData({ ...formData, city: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Adresse
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={e =>
                  setFormData({ ...formData, address: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Téléphone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={e =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom de l'acheteur
              </label>
              <input
                type="text"
                value={formData.buyer_name}
                onChange={e =>
                  setFormData({ ...formData, buyer_name: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Spécialité de l'acheteur
              </label>
              <input
                type="text"
                value={formData.buyer_function}
                onChange={e =>
                  setFormData({ ...formData, buyer_function: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stock actuel
              </label>
              <select
                value={formData.current_stock}
                onChange={e =>
                  setFormData({ ...formData, current_stock: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="0">0</option>
                <option value="1-5">1-5</option>
                <option value="5-10">5-10</option>
                <option value="10+">10+</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={e =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                rows={4}
              />
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/visits')}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Création...' : 'Créer la visite'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateVisitPage;
