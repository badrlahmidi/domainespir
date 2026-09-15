import React, { useState, useMemo, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';

// Palette de couleurs stable, attribuée par hash de l'id du délégué
const PALETTE = [
  '#16a34a', // vert
  '#2563eb', // bleu
  '#f59e0b', // ambre
  '#7c3aed', // violet
  '#dc2626', // rouge
  '#0891b2', // cyan
  '#db2777', // rose
  '#65a30d', // olive
  '#9333ea', // pourpre
  '#ea580c', // orange
];

const colorForDelegate = (delegateId: string | null | undefined): string => {
  if (!delegateId) return '#6b7280'; // gris = délégué inconnu
  let hash = 0;
  for (let i = 0; i < delegateId.length; i++) {
    hash = (hash << 5) - hash + delegateId.charCodeAt(i);
    hash |= 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
};

const divIconForColor = (color: string) =>
  L.divIcon({
    className: 'visit-marker',
    html: `<span style="background:${color};width:16px;height:16px;display:block;border-radius:50%;border:2px solid white;box-shadow:0 0 2px rgba(0,0,0,0.5);"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

interface VisitPin {
  id: string;
  pv_name: string;
  visit_date: string;
  pv_status: string | null;
  delegate_id: string | null;
  latitude: number;
  longitude: number;
  delegate?: { id: string; name: string } | null;
}

const MapLegend: React.FC<{ delegates: { id: string; name: string }[] }> = ({
  delegates,
}) => {
  if (delegates.length === 0) return null;
  return (
    <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border dark:border-gray-700 max-h-56 overflow-y-auto z-[1000]">
      <h4 className="font-bold mb-2 text-sm text-gray-800 dark:text-white">
        Légende (délégués)
      </h4>
      <ul className="space-y-2">
        {delegates.map(d => (
          <li key={d.id} className="flex items-center">
            <span
              className="w-3.5 h-3.5 rounded-full inline-block mr-2 border border-white"
              style={{ backgroundColor: colorForDelegate(d.id) }}
            ></span>
            <span className="text-xs text-gray-700 dark:text-gray-300">
              {d.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// Regroupe les marqueurs via leaflet.markercluster (piloté à la main,
// react-leaflet-cluster n'étant pas compatible avec React 18 / react-leaflet 4).
const ClusteredMarkers: React.FC<{ visits: VisitPin[] }> = ({ visits }) => {
  const map = useMap();
  const clusterGroup = useRef<L.MarkerClusterGroup | null>(null);

  useEffect(() => {
    if (!clusterGroup.current) {
      clusterGroup.current = L.markerClusterGroup();
      map.addLayer(clusterGroup.current);
    }
    return () => {
      if (clusterGroup.current) {
        map.removeLayer(clusterGroup.current);
        clusterGroup.current = null;
      }
    };
  }, [map]);

  useEffect(() => {
    if (!clusterGroup.current) return;
    clusterGroup.current.clearLayers();

    visits.forEach(visit => {
      const marker = L.marker([visit.latitude, visit.longitude], {
        icon: divIconForColor(colorForDelegate(visit.delegate_id)),
      });
      const detailsUrl = `/visits/${visit.id}`;
      marker.bindPopup(
        `<div class="text-sm">
          <p class="font-bold">${visit.pv_name}</p>
          <p>Délégué: ${visit.delegate?.name || 'Inconnu'}</p>
          <p>Date: ${new Date(visit.visit_date).toLocaleDateString('fr-FR')}</p>
          <p>Statut: ${visit.pv_status || 'N/A'}</p>
          <a href="${detailsUrl}" class="text-lime-600 underline">Voir les détails</a>
        </div>`
      );
      clusterGroup.current!.addLayer(marker);
    });
  }, [visits]);

  return null;
};

const VisitsMapPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [visits, setVisits] = useState<VisitPin[]>([]);
  const [totalVisitsInRange, setTotalVisitsInRange] = useState(0);
  const [delegates, setDelegates] = useState<{ id: string; name: string }[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [filterDelegate, setFilterDelegate] = useState('');

  const defaultDateFrom = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  }, []);
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dateFrom, setDateFrom] = useState(defaultDateFrom);
  const [dateTo, setDateTo] = useState(today);

  useEffect(() => {
    if (currentUser?.role === 'Admin') {
      fetchDelegates();
      fetchVisits();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, dateFrom, dateTo]);

  const fetchDelegates = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, role')
      .eq('role', 'Délégué')
      .order('name');
    if (!error) setDelegates(data || []);
  };

  const fetchVisits = async () => {
    try {
      setLoading(true);

      const baseQuery = supabase
        .from('medical_visits')
        .select('id, pv_name, visit_date, pv_status, delegate_id')
        .gte('visit_date', dateFrom)
        .lte('visit_date', dateTo);

      const { count: totalCount } = await baseQuery;
      setTotalVisitsInRange(totalCount || 0);

      const { data, error } = await supabase
        .from('medical_visits')
        .select(
          'id, pv_name, visit_date, pv_status, delegate_id, latitude, longitude, delegate:profiles!delegate_id(id, name)'
        )
        .gte('visit_date', dateFrom)
        .lte('visit_date', dateTo)
        .not('latitude', 'is', null)
        .not('longitude', 'is', null);

      if (error) throw error;
      setVisits((data as any) || []);
    } catch (error) {
      console.error('Erreur lors du chargement des visites:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredVisits = useMemo(
    () =>
      visits.filter(v => !filterDelegate || v.delegate_id === filterDelegate),
    [visits, filterDelegate]
  );

  const missingCount = totalVisitsInRange - visits.length;

  if (currentUser?.role !== 'Admin') {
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

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
          Carte des Visites
        </h1>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              value={filterDelegate}
              onChange={e => setFilterDelegate(e.target.value)}
              className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
            >
              <option value="">Tous les délégués</option>
              {delegates.map(d => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
            />
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
            />
          </div>
        </div>

        {!loading && missingCount > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-amber-800">
              {missingCount} visite{missingCount > 1 ? 's' : ''} sur{' '}
              {totalVisitsInRange} sans position GPS enregistrée sur cette
              période.
            </p>
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow h-[70vh] w-full relative">
          <MapContainer
            center={[31.7917, -7.0926]}
            zoom={6}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <ClusteredMarkers visits={filteredVisits} />
          </MapContainer>
          <MapLegend delegates={delegates} />
        </div>
      </div>
    </div>
  );
};

export default VisitsMapPage;
