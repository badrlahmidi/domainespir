import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useClients } from '../../context/ClientContext';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { MarkerClusterer } from '@googlemaps/markerclusterer';
import type { Client, ClientType } from '../../types';
import { Link } from 'react-router-dom';

// Nouveaux types alignés avec l'app
const clientTypes: ClientType[] = ['Pharmacie 1','Pharmacie 2','Pharmacie 3','Parapharmacie 1','Parapharmacie 2','Grossiste Pharmacie','Grossiste Parapharmacie','Divers'];

// Palette regroupée par famille pour garder une légende simple
const getPinStyle = (clientType: ClientType) => {
    if (clientType.startsWith('Pharmacie')) {
        return { background: '#16a34a', borderColor: '#15803d', glyphColor: '#ffffff' }; // Vert
    }
    if (clientType.startsWith('Parapharmacie')) {
        return { background: '#2563eb', borderColor: '#1d4ed8', glyphColor: '#ffffff' }; // Bleu
    }
    if (clientType.startsWith('Grossiste')) {
        return { background: '#f59e0b', borderColor: '#d97706', glyphColor: '#ffffff' }; // Ambre
    }
    return { background: '#4b5563', borderColor: '#374151', glyphColor: '#ffffff' }; // Gris
};

const MapLegend: React.FC = () => {
    const legendData = [
        { type: 'Pharmacie (1,2,3)', style: getPinStyle('Pharmacie 1' as ClientType) },
        { type: 'Parapharmacie (1,2)', style: getPinStyle('Parapharmacie 1' as ClientType) },
        { type: 'Grossiste Pharmacie', style: getPinStyle('Grossiste Pharmacie' as ClientType) },
        { type: 'Grossiste Parapharmacie', style: getPinStyle('Grossiste Parapharmacie' as ClientType) },
        { type: 'Divers', style: getPinStyle('Divers' as ClientType) },
    ];

    return (
        <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border dark:border-gray-700">
            <h4 className="font-bold mb-2 text-sm text-gray-800 dark:text-white">Légende</h4>
            <ul className="space-y-2">
                {legendData.map(item => (
                    <li key={item.type} className="flex items-center">
                        <span className="w-4 h-4 rounded-full inline-block mr-2" style={{ backgroundColor: item.style.background, border: `1px solid ${item.style.borderColor}` }}></span>
                        <span className="text-xs text-gray-700 dark:text-gray-300">{item.type}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

const Markers: React.FC<{ clients: Client[] }> = ({ clients }) => {
    const map = useMap();
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const clusterer = useRef<MarkerClusterer | null>(null);
    const markers = useRef<{ [key: string]: google.maps.Marker }>({});

    useEffect(() => {
        if (!map) return;
        if (!clusterer.current) {
            clusterer.current = new MarkerClusterer({ map });
        }
    }, [map]);

    useEffect(() => {
        if (!clusterer.current) return;
        
        clusterer.current.clearMarkers();
        clusterer.current.addMarkers(Object.values(markers.current));
    }, [markers, clients]);

    const setMarkerRef = (marker: google.maps.Marker | null, client: Client) => {
        if (marker) {
            markers.current[client.id.toString()] = marker;
        } else {
            delete markers.current[client.id.toString()];
        }
    };
    
    return (
        <>
            {clients.map(client => {
                const pinStyle = getPinStyle(client.type);
                return (
                    <AdvancedMarker
                        key={client.id}
                        position={{ lat: client.latitude!, lng: client.longitude! }}
                        ref={marker => setMarkerRef(marker, client)}
                        onClick={() => setSelectedClient(client)}
                    >
                        <Pin 
                            background={pinStyle.background} 
                            borderColor={pinStyle.borderColor} 
                            glyphColor={pinStyle.glyphColor} 
                        />
                    </AdvancedMarker>
                );
            })}
            {selectedClient && (
                <InfoWindow
                    position={{ lat: selectedClient.latitude!, lng: selectedClient.longitude! }}
                    onCloseClick={() => setSelectedClient(null)}
                >
                    <div className="p-2">
                        <h3 className="font-bold text-lg text-gray-800">{selectedclient.pvName}</h3>
                        <p className="text-sm text-gray-600">{selectedClient.type}</p>
                        <Link to={`/clients/details/${selectedClient.id}`} className="text-sm text-lime-600 hover:underline mt-2 inline-block">
                            Voir les détails
                        </Link>
                    </div>
                </InfoWindow>
            )}
        </>
    );
};

const MapController: React.FC<{ city: string, clients: Client[] }> = ({ city, clients }) => {
    const map = useMap();

    useEffect(() => {
        if (!map) return;

        if (city === 'all') {
            map.panTo({ lat: 31.7917, lng: -7.0926 }); // Morocco
            map.setZoom(6);
        } else {
            const cityClient = clients.find(c => c.city === city && c.latitude && c.longitude);
            if (cityClient) {
                map.panTo({ lat: cityClient.latitude!, lng: cityClient.longitude! });
                map.setZoom(11);
            }
        }
    }, [city, map, clients]);

    return null;
};

const ClientsMapPage: React.FC = () => {
    const { clients } = useClients();
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    const [cityFilter, setCityFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    
    const allCities = useMemo(() => [...new Set(clients.map(c => c.city))].sort(), [clients]);

    const filteredClients = useMemo(() => {
        return clients.filter(c => 
            c.latitude && c.longitude &&
            (cityFilter === 'all' || c.city === cityFilter) &&
            (typeFilter === 'all' || c.type === typeFilter)
        );
    }, [clients, cityFilter, typeFilter]);

    if (!apiKey) {
        return <div className="p-4 text-red-500">La clé d'API Google Maps n'est pas configurée.</div>;
    }

    return (
        <div className="container mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 dark:text_white mb-6">Carte des Clients</h1>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <select 
                      value={cityFilter} 
                      onChange={e => setCityFilter(e.target.value)}
                      className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
                    >
                      <option value="all">Toutes les villes</option>
                      {allCities.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                    <select 
                      value={typeFilter} 
                      onChange={e => setTypeFilter(e.target.value)}
                      className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
                    >
                      <option value="all">Tous les types</option>
                      {clientTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow h-[70vh] w-full relative">
                <APIProvider apiKey={apiKey}>
                    <Map
                        defaultCenter={{ lat: 31.7917, lng: -7.0926 }}
                        defaultZoom={6}
                        mapId="nutrilair-clients-map"
                        gestureHandling={'greedy'}
                        disableDefaultUI={true}
                    >
                        <Markers clients={filteredClients} />
                        <MapController city={cityFilter} clients={clients} />
                    </Map>
                    <MapLegend />
                </APIProvider>
            </div>
        </div>
    );
};

export default ClientsMapPage;
