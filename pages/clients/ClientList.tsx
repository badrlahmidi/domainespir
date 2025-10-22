import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import type { Client, ClientType } from '../../types';
import { useClients } from '../../context/ClientContext';
import { useOrders } from '../../context/OrderContext';
import { useNotification } from '../../context/NotificationContext';
import ConfirmationModal from '../../components/ConfirmationModal';
import { UserCircleIcon, PencilSquareIcon, TrashIcon, DocumentArrowDownIcon, EyeIcon } from '../../components/icons/Icons';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const clientTypes: ClientType[] = ['Pharmacie 1', 'Pharmacie 2', 'Pharmacie 3', 'Parapharmacie', 'Grossiste Pharmacie', 'Grossiste Parapharmacie', 'Divers'];

const DEFAULT_PAGE_SIZE = Number(localStorage.getItem('clients_page_size') || 100);

const ClientList: React.FC = () => {
  const { currentUser } = useAuth();
  const { listClients, deleteClient } = useClients();
  const { orders } = useOrders();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ClientType>('all');
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [rows, setRows] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const reload = async () => {
    setLoading(true);
    const { rows, total } = await listClients({ page, pageSize, search: searchTerm, city: cityFilter, type: typeFilter });
    setRows(rows);
    setTotal(total);
    setLoading(false);
  };

  useEffect(() => { reload(); /* eslint-disable-next-line */ }, [page, pageSize]);
  useEffect(() => { setPage(1); reload(); /* eslint-disable-next-line */ }, [searchTerm, cityFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  const exportToPDF = () => {
    setIsExporting(true);
    showNotification("Préparation de l'export PDF...", 'info');
    setTimeout(() => {
      const doc = new jsPDF();
      doc.text("Liste des Clients", 14, 15);
      autoTable(doc, {
        head: [['ID', 'Nom', 'Contact', 'Email', 'Téléphone', 'Adresse', 'Ville', 'Type']],
        body: rows.map(c => [c.id, c.name, c.contactPerson ?? '', c.email, c.phone, c.address, c.city, c.type]),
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
      const worksheet = XLSX.utils.json_to_sheet(rows);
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
      showNotification(`Impossible de supprimer \"${client.name}\". Il est lié à des commandes existantes.`, 'error');
      return;
    }
    setClientToDelete(client);
  };

  const confirmDelete = async () => {
    if (clientToDelete) {
      await deleteClient(clientToDelete.id);
      showNotification(`Client \"${clientToDelete.name}\" supprimé avec succès.`, 'success');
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
          <div className="p-4 grid grid-cols-1 md:grid-cols-[1fr,1fr,1fr,auto] gap-4 border-b border-gray-200 dark:border-gray-700">
            <input type="text" placeholder="Rechercher par nom..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40" />
            <input type="text" placeholder="Filtrer par ville..." value={cityFilter} onChange={e => setCityFilter(e.target.value)} className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40" />
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value as any)} className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40">
              <option value="all">Tous les types</option>
              {clientTypes.map(type => (<option key={type} value={type}>{type}</option>))}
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
                  <th className="px-6 py-3">Client</th>
                  <th className="px-6 py-3">Adresse</th>
                  <th className="px-6 py-3">Contact</th>
                  <th className="px-6 py-3">Ville</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="py-10 text-center text-gray-500">Chargement...</td></tr>
                ) : rows.length > 0 ? (
                  rows.map((client) => (
                    <tr key={client.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 align-top">
                      <th className="px-6 py-4 font-medium text-gray-900 whitespace-normal dark:text-white">
                        <div className="flex items-start">
                          <UserCircleIcon className="h-8 w-8 text-gray-400 mr-3 flex-shrink-0 mt-1" />
                          <div>
                            <div className="font-semibold">{client.name}</div>
                            {client.notes && <div className="text-xs text-gray-500 mt-1 font-normal whitespace-pre-wrap">{client.notes}</div>}
                          </div>
                        </div>
                      </th>
                      <td className="px-6 py-4">{client.address}</td>
                      <td className="px-6 py-4">
                        {client.contactPerson && <div className="font-semibold text-gray-800 dark:text-white">{client.contactPerson}</div>}
                        <div className="text-sm text-gray-600 dark:text-gray-300">{client.email}</div>
                        <div className="text-xs text-gray-500">{client.phone}</div>
                      </td>
                      <td className="px-6 py-4">{client.city}</td>
                      <td className="px-6 py-4">{client.type}</td>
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
                  <tr><td colSpan={6} className="py-10 text-center text-gray-500">Aucun client trouvé.</td></tr>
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
      <ConfirmationModal isOpen={!!clientToDelete} onClose={() => setClientToDelete(null)} onConfirm={confirmDelete} title="Confirmer la suppression" message={`Êtes-vous sûr de vouloir supprimer le client \"${clientToDelete?.name}\" ? Cette action est irréversible.`}/>
    </>
  );
};

export default ClientList;
