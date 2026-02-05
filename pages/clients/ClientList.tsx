import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useClients } from '../../context/ClientContext';
import { usePermissions } from '../../hooks/usePermissions';
import { useNotification } from '../../context/NotificationContext';
import ConfirmationModal from '../../components/ConfirmationModal';
import { Client } from '@/types';
import {
  DocumentTextIcon,
  MapPinIcon,
  PhoneIcon,
  TrashIcon,
  PencilIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import ExcelJS from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ClientList: React.FC = () => {
  const { listClients, deleteClient } = useClients();
  const { can } = usePermissions();
  const { showNotification } = useNotification();

  const [clients, setClients] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [filterType, setFilterType] = useState<
    'Pharmacie' | 'Parapharmacie' | 'Grossiste Pharmacie' | 'Grossiste Parapharmacie' | 'Divers' | 'all'
  >('all');
  const [filterStatus, setFilterStatus] = useState<
    'Nouveau' | 'Actif' | 'Dormant' | 'Sans stock' | 'all'
  >('all');

  // ✅ Vérifications de permissions CRUD granulaires
  const canViewClients = can('clients.view');
  const canCreateClient = can('clients.create');
  const canEditClient = can('clients.edit');
  const canDeleteClient = can('clients.delete');
  const canExportClients = can('clients.export');

  useEffect(() => {
    loadPage();
  }, [currentPage, pageSize, searchTerm, filterCity, filterType, filterStatus]);

  const loadPage = async () => {
    setLoading(true);
    const result = await listClients({
      page: currentPage,
      pageSize,
      search: searchTerm,
      city: filterCity,
      pvType: filterType,
      pvStatus: filterStatus,
    });
    setClients(result.rows);
    setTotal(result.total);
    setLoading(false);
  };

  const handleDeleteClick = (client: Client) => {
    if (!canDeleteClient) {
      showNotification(
        "Vous n'avez pas la permission de supprimer des clients.",
        'error'
      );
      return;
    }
    setClientToDelete(client);
  };

  const confirmDeleteClient = async () => {
    if (!clientToDelete) return;
    try {
      await deleteClient(clientToDelete.id);
      setClientToDelete(null);
      loadPage();
      showNotification(
        `Client "${clientToDelete.pvName}" supprimé.`,
        'success'
      );
    } catch (error) {
      console.error('Erreur suppression:', error);
      showNotification('Erreur lors de la suppression du client.', 'error');
    }
  };

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Clients');

    sheet.columns = [
      { header: 'Nom PV', key: 'pvName', width: 30 },
      { header: 'Type', key: 'pvType', width: 15 },
      { header: 'Ville', key: 'city', width: 20 },
      { header: 'Contact', key: 'phone', width: 15 },
      { header: 'Dealer', key: 'dealerName', width: 25 },
      { header: 'Statut', key: 'pvStatus', width: 12 },
    ];

    clients.forEach(c => {
      sheet.addRow({
        pvName: c.pvName,
        pvType: c.pvType,
        city: c.city || '',
        phone: c.phone || '',
        dealerName: c.dealerName || '',
        pvStatus: c.pvStatus,
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'clients.xlsx';
    a.click();
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Liste des Clients', 14, 15);

    autoTable(doc, {
      startY: 20,
      head: [['Nom PV', 'Type', 'Ville', 'Contact', 'Dealer', 'Statut']],
      body: clients.map(c => [
        c.pvName,
        c.pvType,
        c.city || '',
        c.phone || '',
        c.dealerName || '',
        c.pvStatus,
      ]),
    });

    doc.save('clients.pdf');
  };

  const totalPages = Math.ceil(total / pageSize);

  if (!canViewClients) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">
            ❌ Vous n'avez pas la permission de voir les clients.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 md:p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Liste des Clients
          </h1>
          <div className="flex gap-2">
            <button
              onClick={exportToExcel}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              <DocumentTextIcon className="h-5 w-5" />
              Excel
            </button>
            <button
              onClick={exportToPDF}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex items-center gap-2"
            >
              <DocumentTextIcon className="h-5 w-5" />
              PDF
            </button>
            {canCreateClient && (
              <Link
                to="/clients/ajouter"
                className="bg-lime-600 text-white px-4 py-2 rounded-lg hover:bg-lime-700 transition"
              >
                Ajouter un Client
              </Link>
            )}
          </div>
        </div>

        {/* Filtres */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Rechercher (nom, ville, dealer)..."
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white"
            />
            <input
              type="text"
              placeholder="Filtrer par ville..."
              value={filterCity}
              onChange={e => {
                setFilterCity(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white"
            />
            <select
              value={filterType}
              onChange={e => {
                setFilterType(e.target.value as any);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
            >
              <option value="all">Tous les types</option>
              <option value="Pharmacie">Pharmacie</option>
              <option value="Parapharmacie">Parapharmacie</option>
              <option value="Grossiste Pharmacie">Grossiste Pharmacie</option>
              <option value="Grossiste Parapharmacie">Grossiste Parapharmacie</option>
              <option value="Divers">Divers</option>
            </select>
            <select
              value={filterStatus}
              onChange={e => {
                setFilterStatus(e.target.value as any);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
            >
              <option value="all">Tous les statuts</option>
              <option value="Nouveau">Nouveau</option>
              <option value="Actif">Actif</option>
              <option value="Dormant">Dormant</option>
              <option value="Sans stock">Sans stock</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-600"></div>
          </div>
        ) : (
          <>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700 border-b dark:border-gray-600">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      NOM PV
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      TYPE
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      VILLE
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      CONTACT
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      DEALER
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      STATUT
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {clients.map(client => (
                    <tr
                      key={client.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {client.pvName}
                        </div>
                        {client.managerName && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Gérant: {client.managerName}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${
                            client.pvType === 'Pharmacie'
                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                              : 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                          }`}
                        >
                          {client.pvType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                        {client.city && (
                          <div className="flex items-center gap-1">
                            <MapPinIcon className="h-4 w-4 text-gray-400" />
                            {client.city}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                        {client.phone && (
                          <div className="flex items-center gap-1">
                            <PhoneIcon className="h-4 w-4 text-gray-400" />
                            {client.phone}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                        {client.dealerName || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${
                            client.pvStatus === 'Actif'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                              : client.pvStatus === 'Nouveau'
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                                : client.pvStatus === 'Dormant'
                                  ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                                  : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                          }`}
                        >
                          {client.pvStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2 justify-center">
                          <Link
                            to={`/clients/details/${client.id}`}
                            className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900 rounded transition"
                            title="Voir"
                          >
                            <EyeIcon className="h-5 w-5" />
                          </Link>
                          {canEditClient && (
                            <Link
                              to={`/clients/modifier/${client.id}`}
                              className="p-1 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900 rounded transition"
                              title="Modifier"
                            >
                              <PencilIcon className="h-5 w-5" />
                            </Link>
                          )}
                          {canDeleteClient && (
                            <button
                              onClick={() => handleDeleteClick(client)}
                              className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded transition"
                              title="Supprimer"
                              aria-label="Supprimer le client"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-6 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Affichage de {(currentPage - 1) * pageSize + 1} à{' '}
                {Math.min(currentPage * pageSize, total)} sur {total} clients
              </div>

              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700 dark:text-gray-300">
                  Par page:
                </label>
                <select
                  value={pageSize}
                  onChange={e => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                >
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={200}>200</option>
                </select>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50"
                >
                  Précédent
                </button>
                <div className="px-4 py-2 bg-lime-600 text-white rounded-lg">
                  Page {currentPage} / {totalPages}
                </div>
                <button
                  onClick={() =>
                    setCurrentPage(p => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50"
                >
                  Suivant
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmationModal
        isOpen={!!clientToDelete}
        onClose={() => setClientToDelete(null)}
        onConfirm={confirmDeleteClient}
        title="Supprimer le client"
        message={
          clientToDelete
            ? `Êtes-vous sûr de vouloir supprimer le client "${clientToDelete.pvName}" ?`
            : ''
        }
      />
    </>
  );
};

export default ClientList;
