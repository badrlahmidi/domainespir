import React, { useState, useEffect } from 'react';
import { usePaymentSchedule } from '../../context/PaymentScheduleContext';
import { useInvoices } from '../../context/InvoiceContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { createAndDownloadExcel } from '@/utils/excel';

const PaymentSchedulesPage: React.FC = () => {
  const { schedules, updateSchedule, fetchAllSchedules, loading } =
    usePaymentSchedule();
  const { invoices } = useInvoices();
  const [filter, setFilter] = useState('all'); // all, pending, paid, overdue
  const [searchTerm, setSearchTerm] = useState('');

  // Charger les données au montage du composant
  useEffect(() => {
    fetchAllSchedules();
  }, []);

  // Créer une map pour un accès rapide aux clients par ID de facture
  const invoiceClientMap = React.useMemo(() => {
    const map = new Map<string, string>();
    invoices.forEach(inv => {
      map.set(String(inv.id), inv.client.pvName);
    });
    return map;
  }, [invoices]);

  const filteredSchedules = schedules.filter(schedule => {
    const status = schedule.status || 'En attente';
    const clientName = invoiceClientMap.get(String(schedule.invoiceId)) || '';

    const matchesFilter =
      filter === 'all'
        ? true
        : filter === 'overdue'
          ? new Date(schedule.dueDate) < new Date() &&
            status !== 'Encaissé' &&
            status !== 'Payé'
          : filter === 'pending'
            ? status === 'En attente'
            : filter === 'paid'
              ? status === 'Encaissé' || status === 'Payé'
              : true;

    const matchesSearch =
      (schedule.invoiceId &&
        String(schedule.invoiceId)
          .toLowerCase()
          .includes(searchTerm.toLowerCase())) ||
      (schedule.amount && schedule.amount.toString().includes(searchTerm)) ||
      clientName.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const exportToExcel = () => {
    const data = filteredSchedules.map(s => ({
      'Facture ID': s.invoiceId,
      Client: invoiceClientMap.get(String(s.invoiceId)) || 'Inconnu',
      "Date d'échéance": format(new Date(s.dueDate), 'dd/MM/yyyy'),
      Montant: s.amount,
      Méthode: s.method,
      Statut: s.status,
    }));
    createAndDownloadExcel('Échéances', 'echeances_paiement.xlsx', data);
  };

  const getStatusBadge = (status: string, dueDate: string) => {
    const isPaid = status === 'Encaissé' || status === 'Payé';
    const isOverdue = new Date(dueDate) < new Date() && !isPaid;

    if (isPaid) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircleIcon className="w-4 h-4 mr-1" />
          Payé
        </span>
      );
    }

    if (isOverdue) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <ExclamationCircleIcon className="w-4 h-4 mr-1" />
          En retard
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
        <ClockIcon className="w-4 h-4 mr-1" />
        En attente
      </span>
    );
  };

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Échéances de paiement
        </h1>
        <button
          onClick={exportToExcel}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
          Exporter Excel
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-4 justify-between bg-gray-50">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par Client, ID facture ou montant..."
              className="pl-10 w-full rounded-lg border-gray-300 focus:ring-lime-500 focus:border-lime-500"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center space-x-2">
            <FunnelIcon className="h-5 w-5 text-gray-500" />
            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              className="rounded-lg border-gray-300 focus:ring-lime-500 focus:border-lime-500"
            >
              <option value="all">Tous les statuts</option>
              <option value="pending">En attente</option>
              <option value="paid">Payé</option>
              <option value="overdue">En retard</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Facture (ID)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date d'échéance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Méthode
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSchedules.length > 0 ? (
                filteredSchedules.map(schedule => (
                  <tr
                    key={schedule.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <span title={String(schedule.invoiceId)}>
                        {schedule.invoiceId}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">
                      {invoiceClientMap.get(String(schedule.invoiceId)) || (
                        <span className="text-gray-400 italic">Inconnu</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {schedule.dueDate
                        ? format(new Date(schedule.dueDate), 'dd MMMM yyyy', {
                            locale: fr,
                          })
                        : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {schedule.amount?.toLocaleString('fr-MA', {
                        style: 'currency',
                        currency: 'MAD',
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {schedule.method}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(schedule.status, schedule.dueDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {schedule.status !== 'Encaissé' &&
                        schedule.status !== 'Payé' && (
                          <button
                            onClick={() =>
                              updateSchedule(String(schedule.id), {
                                status: 'Encaissé' as any,
                                encashmentDate: new Date().toISOString(),
                              })
                            }
                            className="text-lime-600 hover:text-lime-900 font-semibold"
                          >
                            Encaisser
                          </button>
                        )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    {loading
                      ? 'Chargement des données...'
                      : 'Aucune échéance trouvée pour les filtres sélectionnés.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PaymentSchedulesPage;
