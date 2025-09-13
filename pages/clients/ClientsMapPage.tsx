import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useClients } from '../../context/ClientContext';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { MarkerClusterer } from '@googlemaps/markerclusterer';
import type { Client, ClientType } from '../../types';
import { Link } from 'react-router-dom';

const clientTypes: ClientType[] = ['Pharmacie', 'Parapharmacie', 'Grossiste Pharmacie', 'Grossiste Parapharmacie'];

const ClientsMapPage: React.FC = () => {
    const { clients } = useClients();
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [cityFilter, setCityFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    
    const mapRef = useRef<google.maps.Map>(null);
    const [markers, setMarkers] = useState<{ [key: string]: AdvancedMarker } | {}>({});
    const clusterer = useRef<MarkerClusterer | null>(null);

    const allCities = useMemo(() => [...new Set(clients.map(c => c.city))].sort(), [clients]);

    const filteredClients = useMemo(() => {
        return clients.filter(c => 
            c.latitude && c.longitude &&
            (cityFilter === 'all' || c.city === cityFilter) &&
            (typeFilter === 'all' || c.type === typeFilter)
        );
    }, [clients, cityFilter, typeFilter]);

    useEffect(() => {
        if (!mapRef.current) return;
        if (!clusterer.current) {
            clusterer.current = new MarkerClusterer({ map: mapRef.current });
        }
    }, [mapRef]);
    
    useEffect(() => {
        if (!clusterer.current) return;
        clusterer.current.clearMarkers();
        clusterer.current.addMarkers(Object.values(markers));
    }, [markers]);

    const setMarkerRef = (marker: AdvancedMarker | null, key: string) => {
        if (marker && markers[key]) return;
        if (!marker && !markers[key]) return;
        
        setMarkers(prev => {
            if (marker) {
                return { ...prev, [key]: marker };
            }
            const newMarkers = { ...prev };
            delete newMarkers[key];
            return newMarkers;
        });
    };

    if (!apiKey) {
        return <div className="p-4 text-red-500">La clé d'API Google Maps n'est pas configurée.</div>;
    }

    return (
        <div className="container mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Carte des Clients</h1>
            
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

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow h-[70vh] w-full">
                <APIProvider apiKey={apiKey}>
                    <Map
                        ref={mapRef}
                        defaultCenter={{ lat: 31.7917, lng: -7.0926 }}
                        defaultZoom={6}
                        mapId="nutrilair-clients-map"
                        gestureHandling={'greedy'}
                        disableDefaultUI={true}
                    >
                        {filteredClients.map(client => (
                            <AdvancedMarker 
                                key={client.id}
                                ref={marker => setMarkerRef(marker, client.id.toString())}
                                position={{ lat: client.latitude!, lng: client.longitude! }}
                                onClick={() => setSelectedClient(client)}
                            />
                        ))}
                         {selectedClient && (
                            <InfoWindow
                                position={{ lat: selectedClient.latitude!, lng: selectedClient.longitude! }}
                                onCloseClick={() => setSelectedClient(null)}
                            >
                                <div className="p-2">
                                    <h3 className="font-bold text-lg text-gray-800">{selectedClient.name}</h3>
                                    <p className="text-sm text-gray-600">{selectedClient.type}</p>
                                    <Link to={`/clients/details/${selectedClient.id}`} className="text-sm text-lime-600 hover:underline mt-2 inline-block">
                                        Voir les détails
                                    </Link>
                                </div>
                            </InfoWindow>
                        )}
                    </Map>
                </APIProvider>
            </div>
        </div>
    );
};

export default ClientsMapPage;