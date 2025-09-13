import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useClients } from '../../context/ClientContext';
import { useOrders } from '../../context/OrderContext';
import { useInvoices } from '../../context/InvoiceContext';
import { useDeliveryNotes } from '../../context/DeliveryNoteContext';
import { ShoppingCartIcon, DocumentTextIcon, TruckIcon, CurrencyDollarIcon, ExclamationTriangleIcon } from '../../components/icons/Icons';
import { Order, Invoice, DeliveryNote } from '../../types';
import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps';

const StatCard: React.FC<{ title: string; value: string; icon: React.ElementType; color: string }> = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 flex items-center">
    <div className={`p-3 rounded-full mr-4 ${color}`}>
      <Icon className="h-6 w-6 text-white" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
      <p className="text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
    </div>
  </div>
);

const Tab: React.FC<{ title: string, count: number, active: boolean, onClick: () => void }> = ({ title, count, active, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 focus:outline-none ${
            active
                ? 'border-b-2 border-lime-500 text-lime-600 dark:text-lime-400'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
        }`}
    >
        {title} <span className="ml-1 px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded-full text-xs">{count}</span>
    </button>
);


const ClientDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { getClientById } = useClients();
    const { orders } = useOrders();
    const { invoices } = useInvoices();
    const { deliveryNotes } = useDeliveryNotes();
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    const [activeTab, setActiveTab] = React.useState<'orders' | 'invoices' | 'deliveryNotes' | 'notes'>('orders');

    const client = getClientById(Number(id));

    const clientOrders = React.useMemo(() =>
        orders.filter(o => o.client.id === Number(id)).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        [orders, id]
    );

    const clientInvoices = React.useMemo(() =>
        invoices.filter(i => i.client.id === Number(id)).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        [invoices, id]
    );
    
    const clientDeliveryNotes = React.useMemo(() =>
        deliveryNotes.filter(dn => dn.client.id === Number(id)).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        [deliveryNotes, id]
    );
    
    const totalRevenue = React.useMemo(() =>
        clientOrders
            .filter(o => ['Validée', 'Livré', 'Facturé'].includes(o.status))
            .reduce((sum, o) => sum + o.total, 0),
        [clientOrders]
    );
    
    const outstandingBalance = React.useMemo(() =>
        clientInvoices
            .filter(i => ['Impayée', 'Payée partiellement'].includes(i.status))
            .reduce((sum, i) => {
                const totalPaid = i.payments.reduce((pSum, p) => pSum + p.amount, 0);
                return sum + (i.total - totalPaid);
            }, 0),
        [clientInvoices]
    );

    if (!client) {
        return <div className="text-center p-10">Client non trouvé.</div>;
    }

    const renderTable = (data: (Order | Invoice | DeliveryNote)[], type: 'orders' | 'invoices' | 'deliveryNotes') => {
        const headers = {
            orders: ['Commande ID', 'Date', 'Total', 'Statut'],
            invoices: ['Facture ID', 'Date', 'Total', 'Statut'],
            deliveryNotes: ['BL ID', 'Date', 'Commande Origine', 'Statut Commande'],
        };
        const paths = {
            orders: '/commandes/consulter/',
            invoices: '/factures/consulter/',
            deliveryNotes: '/bl/consulter/',
        };

        if (data.length === 0) {
            return <p className="text-center text-gray-500 py-8">Aucun document de ce type.</p>
        }

        return (
             <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            {headers[type].map(h => <th key={h} scope="col" className="px-6 py-3">{h}</th>)}
                            <th scope="col" className="px-6 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map(item => (
                            <tr key={item.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{item.id}</td>
                                <td className="px-6 py-4">{item.date}</td>
                                {type === 'deliveryNotes' ? (
                                    <>
                                        <td className="px-6 py-4">{(item as DeliveryNote).orderId}</td>
                                        <td className="px-6 py-4">{orders.find(o => o.id === (item as DeliveryNote).orderId)?.status || '-'}</td>
                                    </>
                                ) : (
                                    <>
                                        <td className="px-6 py-4">{(item as Order | Invoice).total.toFixed(2)} MAD</td>
                                        <td className="px-6 py-4">{(item as Order | Invoice).status}</td>
                                    </>
                                )}
                                <td className="px-6 py-4 text-right">
                                    <Link to={`${paths[type]}${item.id}`} className="font-medium text-lime-600 dark:text-lime-500 hover:underline">Voir</Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )
    }
    
    const ContactInfo: React.FC<{title: string, name?: string, phone?: string}> = ({title, name, phone}) => {
        if (!name && !phone) return null;
        return (
            <div>
                <p className="font-semibold text-gray-600 dark:text-gray-400">{title}</p>
                <p className="text-gray-800 dark:text-white">{name || '-'}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{phone || '-'}</p>
            </div>
        );
    };

    return (
        <div className="container mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{client.name}</h1>
                    <p className="text-gray-500 dark:text-gray-400">{client.type} - {client.city}</p>
                </div>
                <button onClick={() => navigate('/clients/liste')} className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600">
                    Retour à la liste
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <StatCard title="Chiffre d'affaires total" value={`${totalRevenue.toFixed(2)} MAD`} icon={CurrencyDollarIcon} color="bg-lime-500" />
                 <StatCard title="Commandes totales" value={clientOrders.length.toString()} icon={ShoppingCartIcon} color="bg-blue-500" />
                 <StatCard title="Solde dû" value={`${outstandingBalance.toFixed(2)} MAD`} icon={ExclamationTriangleIcon} color="bg-red-500" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-fit">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 border-b pb-2">Coordonnées</h2>
                    <div className="space-y-4 text-sm">
                        <ContactInfo title="Contact Principal" name={client.contactPerson} phone={client.phone} />
                        <ContactInfo title="Gérant" name={client.manager_name} phone={client.manager_phone} />
                        <ContactInfo title="Acheteur 1" name={client.buyer_1_name} phone={client.buyer_1_phone} />
                        <ContactInfo title="Acheteur 2" name={client.buyer_2_name} phone={client.buyer_2_phone} />
                        <div>
                            <p className="font-semibold text-gray-600 dark:text-gray-400">Email</p>
                            <p className="text-gray-800 dark:text-white">{client.email || '-'}</p>
                        </div>
                         <div>
                            <p className="font-semibold text-gray-600 dark:text-gray-400">Adresse</p>
                            <p className="text-gray-800 dark:text-white">{client.address || '-'}</p>
                        </div>
                        <div className="mt-2">
                            <p className="font-semibold text-gray-600 dark:text-gray-400">Notes:</p>
                            <div className="whitespace-pre-wrap bg-gray-50 dark:bg-gray-700 p-2 rounded text-gray-700 dark:text-gray-300 max-h-40 overflow-y-auto">
                                {client.notes || 'Aucune note.'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow">
                    <div className="border-b border-gray-200 dark:border-gray-700 px-4">
                        <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Tabs">
                            <Tab title="Commandes" count={clientOrders.length} active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} />
                            <Tab title="Factures" count={clientInvoices.length} active={activeTab === 'invoices'} onClick={() => setActiveTab('invoices')} />
                            <Tab title="Bons de Livraison" count={clientDeliveryNotes.length} active={activeTab === 'deliveryNotes'} onClick={() => setActiveTab('deliveryNotes')} />
                        </nav>
                    </div>
                    <div className="p-0 sm:p-4">
                        {activeTab === 'orders' && renderTable(clientOrders, 'orders')}
                        {activeTab === 'invoices' && renderTable(clientInvoices, 'invoices')}
                        {activeTab === 'deliveryNotes' && renderTable(clientDeliveryNotes, 'deliveryNotes')}
                    </div>
                </div>
            </div>

            {client.latitude && client.longitude && apiKey &&
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Localisation</h2>
                    <div className="h-80 w-full rounded-lg overflow-hidden">
                        <APIProvider apiKey={apiKey}>
                            <Map
                                center={{ lat: client.latitude, lng: client.longitude }}
                                zoom={15}
                                mapId={`map-${client.id}`}
                            >
                                <Marker position={{ lat: client.latitude, lng: client.longitude }} />
                            </Map>
                        </APIProvider>
                    </div>
                </div>
            }

        </div>
    );
};

export default ClientDetail;