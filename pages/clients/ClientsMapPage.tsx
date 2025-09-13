import React from 'react';
import { useClients } from '../../context/ClientContext';
import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps';

const ClientsMapPage: React.FC = () => {
    const { clients } = useClients();
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    const clientsWithCoords = clients.filter(c => c.latitude && c.longitude);

    if (!apiKey) {
        return <div className="p-4 text-red-500">La clé d'API Google Maps n'est pas configurée.</div>;
    }

    return (
        <div className="container mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Carte des Clients</h1>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow h-[70vh] w-full">
                <APIProvider apiKey={apiKey}>
                    <Map
                        defaultCenter={{ lat: 31.7917, lng: -7.0926 }} // Center of Morocco
                        defaultZoom={6}
                        mapId="nutrilair-clients-map"
                    >
                        {clientsWithCoords.map(client => (
                            <Marker 
                                key={client.id}
                                position={{ lat: client.latitude!, lng: client.longitude! }}
                                title={client.name}
                            />
                        ))}
                    </Map>
                </APIProvider>
            </div>
        </div>
    );
};

export default ClientsMapPage;