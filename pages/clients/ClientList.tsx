import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import type { Client, PVType, PVStatus } from '../../types';
import { useClients } from '../../context/ClientContext';
import { useOrders } from '../../context/OrderContext';
import { useNotification } from '../../context/NotificationContext';
import ConfirmationModal from '../../components/ConfirmationModal';
import { UserCircleIcon, PencilSquareIcon, TrashIcon, DocumentArrowDownIcon, EyeIcon } from '../../components/icons/Icons';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const pvTypes: PVType[] = ['Pharmacie', 'Parapharmacie', 'Grossiste Pharmacie', 'Grossiste Parapharmacie', 'Divers'];const pvStatuses: PVStatus[] = ['Nouveau', 'Actif', 'Dormant', 'Sans stock'];

const DEFAULT_PAGE_SIZE = Number(localStorage.getItem('clients_page_size') || 100);

const ClientList: React.FC = () => {
  const { currentUser } = useAuth();
  const { listClients, deleteClient } = useClients();
  const { orders } = useOrders();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | PVType>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | PVStatus>('all');
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [rows, setRows] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const reload = async () => {
    setLoading(true);
    const { rows: allRows, total: totalCount } = await listClients({ page, pageSize });
    
    // Filtre côté client pour pvType et pvStatus
    const filtered = allRows.filter(client => {
      const matchesSearch = 
        client.pvName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (client.city && client.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (client.dealerName && client.dealerName.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCity = !cityFilter || (client.city && client.city.toLowerCase().includes(cityFilter.toLowerCase()));
      const matchesType = selectedType === 'all' || client.pvType === selectedType;
      const matchesStatus = selectedStatus === 'all' || client.pvStatus === selectedStatus;
      
      return matchesSearch && matchesCity && matchesType && matchesStatus;
    });
    
    setRows(filtered);
    setTotal(filtered.length);
    setLoading(false);
  };

  useEffect(() => { reload(); /* eslint-disable-next-line */ }, [page, pageSize]);
  useEffect(() => { setPage(1); reload(); /* eslint-disable-next-line */ }, [searchTerm, cityFilter, selectedType, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  const exportToPDF = () => {
    setIsExporting(true);
    showNotification("Préparation de l'export PDF...", 'info');
    setTimeout(() => {
      const doc = new jsPDF();
      doc.text("Liste des Clients", 14, 15);
      autoTable(doc, {
        head: [['ID', 'Nom PV', 'Type', 'Ville', 'Téléphone', 'Dealer', 'Statut']],
        body: rows.map(c => [
          c.id, 
          c.pvName, 
          c.pvType, 
          c.city || '-', 
          c.phone || '-', 
          c.dealerName || '-', 
          c.pvStatus
        ]),
        startY: 20,
      });
      doc.save('liste_clients.pdf');
      setIsExporting(false);
      showNotification('Export PDF généré avec succès.', 'success');
    }, 100);
  };

  const exportToXLSX = () => {
    setIsExporting(true);
    showNotification("Préparation de l'export Excel...", 'info');
    setTimeout(() => {
      const exportData = rows.map(c => ({
        ID: c.id,
        'Nom PV': c.pvName,
        Type: c.pvType,
        Statut: c.pvStatus,
        Adresse: c.pvAddress || '-',
        Quartier: c.pvQuarter || '-',
        Ville: c.city || '-',
        Téléphone: c.phone || '-',
        'Nom Acheteur': c.buyerName || '-',
        'Fonction Acheteur': c.buyerFunction || '-',
        'Nom Dealer': c.dealerName || '-',
        'Téléphone Dealer': c.dealerPhone || '-',
        'Stock Actuel': c.currentStock,
        Notes: c.notes || '-'
      }));
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Clients");
      XLSX.writeFile(workbook, "liste_clients.xlsx");
      setIsExporting(false);
      showNotification('Export Excel généré avec succès.', 'success');
    }, 100);
  };

  const handleDeleteClick = (client: Client) => {
    const clientHasOrders = orders.some(order => order.client.id === client.id);
    if (clientHasOrders) {
      showNotification(`Impossible de supprimer \"${client.pvName}\". Il est lié à des commandes existantes.`, 'error');
      return;
    }
    setClientToDelete(client);
  };

  const confirmDelete = async () => {
    if (clientToDelete) {
      await deleteClient(clientToDelete.id);
      showNotification(`Client \"${clientToDelete.pvName}\" supprimé avec succès.`, 'success');
      setClientToDelete(null);
      reload();
    }
  };

  const onChangePageSize = (val: number) => {
    setPageSize(val);
    localStorage.setItem('clients_page_size', String(val));
    setPage(1);
  };

  return (
    <>
      <div className="container mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Liste des Clients</h1>
          <div className="flex gap-2">
            <button onClick={exportToXLSX} disabled={isExporting} className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 flex items-center gap-2 disabled:bg-gray-400">
              <DocumentArrowDownIcon className="h-5 w-5" /> {isExporting ? 'Export...' : 'Excel'}
            </button>
            <button onClick={exportToPDF} disabled={isExporting} className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center gap-2 disabled:bg-gray-400">
              <DocumentArrowDownIcon className="h-5 w-5" /> {isExporting ? 'Export...' : 'PDF'}
            </button>
            <button onClick={() => navigate('/clients/ajouter')} className="bg-lime-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-lime-700">
              Ajouter un Client
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-4 grid grid-cols-1 md:grid-cols-[1fr,1fr,auto,auto,auto] gap-4 border-b border-gray-200 dark:border-gray-700">
            <input 
              type="text" 
              placeholder="Rechercher (nom, ville, dealer)..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40" 
            />
            <input 
              type="text" 
              placeholder="Filtrer par ville..." 
              value={cityFilter} 
              onChange={e => setCityFilter(e.target.value)} 
              className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40" 
            />
            <select 
              value={selectedType} 
              onChange={e => setSelectedType(e.target.value as any)} 
              className="py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
            >
              <option value="all">Tous les types</option>
              {pvTypes.map(type => (<option key={type} value={type}>{type}</option>))}
            </select>
            <select 
              value={selectedStatus} 
              onChange={e => setSelectedStatus(e.target.value as any)} 
              className="py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
            >
              <option value="all">Tous les statuts</option>
              {pvStatuses.map(status => (<option key={status} value={status}>{status}</option>))}
            </select>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-300">Par page</span>
              <select value={pageSize} onChange={e => onChangePageSize(Number(e.target.value))} className="py-2 px-3 text-sm bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">
                {[50,100,200].map(n => (<option key={n} value={n}>{n}</option>))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th className="px-6 py-3">Nom PV</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Ville</th>
                  <th className="px-6 py-3">Contact</th>
                  <th className="px-6 py-3">Dealer</th>
                  <th className="px-6 py-3">Statut</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="py-10 text-center text-gray-500">Chargement...</td></tr>
                ) : rows.length > 0 ? (
                  rows.map((client) => (
                    <tr key={client.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 align-top">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {client.pvName}
                        </div>
                        {client.pvQuarter && (
                          <div className="text-sm text-gray-500">{client.pvQuarter}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          client.pvType === 'Pharmacie' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                          client.pvType === 'Parapharmacie' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {client.pvType}
                        </span>
                      </td>
                      <td className="px-6 py-4">{client.city || '-'}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 dark:text-white">{client.phone || '-'}</div>
                        {client.buyerName && (
                          <div className="text-xs text-gray-500">{client.buyerName}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 dark:text-white">
                          {client.dealerName || '-'}
                        </div>
                        {client.dealerPhone && (
                          <div className="text-xs text-gray-500">{client.dealerPhone}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          client.pvStatus === 'Actif' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          client.pvStatus === 'Nouveau' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                          client.pvStatus === 'Dormant' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' :
                          client.pvStatus === 'Sans stock' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {client.pvStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center gap-3">
                          <button onClick={() => navigate(`/clients/details/${client.id}`)} className="font-medium text-lime-600 dark:text-lime-500 hover:underline" title="Consulter"><EyeIcon className="h-5 w-5" /></button>
                          <button onClick={() => navigate(`/clients/modifier/${client.id}`)} className="font-medium text-blue-600 dark:text-blue-500 hover:underline" title="Modifier"><PencilSquareIcon className="h-5 w-5" /></button>
                          <button onClick={() => handleDeleteClick(client)} className="font-medium text-red-600 dark:text-red-500 hover:underline" title="Supprimer"><TrashIcon className="h-5 w-5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={7} className="py-10 text-center text-gray-500">Aucun client trouvé.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-600 dark:text-gray-300">Page {currentPage} / {Math.max(1, Math.ceil(total / pageSize))} — {total} client(s)</div>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(1)} disabled={currentPage === 1} className="px-3 py-1 rounded border disabled:opacity-50">«</button>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 rounded border disabled:opacity-50">‹</button>
              <button onClick={() => setPage(p => Math.min(Math.max(1, Math.ceil(total / pageSize)), p + 1))} disabled={currentPage >= Math.ceil(total / pageSize)} className="px-3 py-1 rounded border disabled:opacity-50">›</button>
              <button onClick={() => setPage(Math.max(1, Math.ceil(total / pageSize)))} disabled={currentPage >= Math.ceil(total / pageSize)} className="px-3 py-1 rounded border disabled:opacity-50">»</button>
            </div>
          </div>
        </div>
      </div>
      <ConfirmationModal 
        isOpen={!!clientToDelete} 
        onClose={() => setClientToDelete(null)} 
        onConfirm={confirmDelete} 
        title="Confirmer la suppression" 
        message={`Êtes-vous sûr de vouloir supprimer le client \"${clientToDelete?.pvName}\" ? Cette action est irréversible.`}
      />
    </>
  );
};

export default ClientList;
