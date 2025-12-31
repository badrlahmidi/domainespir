import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInvoices } from '../../context/InvoiceContext';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { usePaymentSchedule } from '../../context/PaymentScheduleContext'; // Import du contexte de paiement
import type { Invoice, InvoiceStatus } from '../../types';
import ConfirmationModal from '../../components/ConfirmationModal';
import { TrashIcon, EyeIcon } from '@heroicons/react/24/outline'; // Utilisation des icônes Heroicons standard

const InvoiceList: React.FC = () => {
    const { invoices, deleteInvoice } = useInvoices();
    const { orders } = useOrders();
    const { currentUser } = useAuth();
    const { schedules, fetchAllSchedules } = usePaymentSchedule(); // Récupérer les schedules
    const navigate = useNavigate();

    const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');
    const [clientFilter, setClientFilter] = useState('');
    const [idFilter, setIdFilter] = useState('');
    const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
    const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null);
    
    const ordersMap = useMemo(() => new Map(orders.map(o => [o.id, o])), [orders]);

    // Charger les schedules au montage pour avoir les statuts à jour
    useEffect(() => {
        fetchAllSchedules();
    }, []);

    // Créer une map des montants payés par facture
    const paymentsMap = useMemo(() => {
        const map = new Map<string, number>();
        schedules.forEach(s => {
            if (s.status === 'Encaissé') {
                const current = map.get(s.invoiceId) || 0;
                map.set(s.invoiceId, current + s.amount);
            }
        });
        return map;
    }, [schedules]);

    const filteredInvoices = useMemo(() => {
        return invoices
          .filter(invoice => {
              if (!currentUser) return false;
              if (currentUser.role !== 'Commercial') return true;
              
              return invoice.orderIds.some(orderId => {
                  const order = ordersMap.get(orderId);
                  return order?.salesperson === currentUser.name;
              });
          })
          .filter(invoice => statusFilter === 'all' || invoice.status === statusFilter)
          .filter(invoice => clientFilter === '' || invoice.client.pvName.toLowerCase().includes(clientFilter.toLowerCase()))
          .filter(invoice => idFilter === '' || invoice.id.toLowerCase().includes(idFilter.toLowerCase()))
          .filter(invoice => dateFilter.start === '' || invoice.date >= dateFilter.start)
          .filter(invoice => dateFilter.end === '' || invoice.date <= dateFilter.end)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [invoices, currentUser, statusFilter, clientFilter, idFilter, dateFilter, ordersMap]);

    const confirmDelete = () => {
        if (invoiceToDelete) {
            deleteInvoice(invoiceToDelete);
            setInvoiceToDelete(null);
        }
    };

    // Fonction helper pour déterminer le statut d'affichage et le solde
    const getInvoiceStatusAndBalance = (invoice: Invoice) => {
        const paidAmount = paymentsMap.get(invoice.id) || 0;
        const balance = Math.max(0, invoice.total - paidAmount);
        
        let displayStatus = invoice.status;
        
        // Recalculer le statut dynamiquement pour l'affichage
        if (balance <= 0.01) { // Tolérance pour les arrondis
            displayStatus = 'Payée';
        } else if (paidAmount > 0) {
            displayStatus = 'Payée partiellement';
        } else {
            displayStatus = 'Impayée';
        }

        return { displayStatus, paidAmount, balance };
    };

    return (
        <>
            <div className="container mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Liste des Factures</h1>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-b border-gray-200 dark:border-gray-700">
                        <input type="text" placeholder="Filtrer par nom de client..." value={clientFilter} onChange={e => setClientFilter(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                        <input type="text" placeholder="Filtrer par ID Facture..." value={idFilter} onChange={e => setIdFilter(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                        
                        <div className="grid grid-cols-2 gap-2">
                             <input type="date" value={dateFilter.start} onChange={e => setDateFilter(prev => ({ ...prev, start: e.target.value }))} className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 text-gray-500" placeholder="jj/mm/aaaa"/>
                             <input type="date" value={dateFilter.end} onChange={e => setDateFilter(prev => ({ ...prev, end: e.target.value }))} className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 text-gray-500" placeholder="jj/mm/aaaa"/>
                        </div>
                         <select 
                            value={statusFilter} 
                            onChange={e => setStatusFilter(e.target.value as any)}
                            className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="Payée">Payée</option>
                            <option value="Impayée">Impayée</option>
                            <option value="Payée partiellement">Payée partiellement</option>
                        </select>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Facture ID</th>
                                    <th scope="col" className="px-6 py-3">Client</th>
                                    <th scope="col" className="px-6 py-3">Date</th>
                                    <th scope="col" className="px-6 py-3">Échéance</th>
                                    <th scope="col" className="px-6 py-3">Total</th>
                                    <th scope="col" className="px-6 py-3">Payé</th>
                                    <th scope="col" className="px-6 py-3">Solde</th>
                                    <th scope="col" className="px-6 py-3">Statut</th>
                                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredInvoices.map((invoice) => {
                                    const { displayStatus, paidAmount, balance } = getInvoiceStatusAndBalance(invoice);
                                    
                                    return (
                                    <tr key={invoice.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <td className="px-6 py-4 font-bold text-orange-600 dark:text-orange-500">
                                            {invoice.id}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            {invoice.client.pvName}
                                        </td>
                                        <td className="px-6 py-4">
                                            {invoice.date}
                                        </td>
                                        <td className="px-6 py-4">
                                            {invoice.dueDate}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            {invoice.total.toFixed(2)} MAD
                                        </td>
                                        <td className="px-6 py-4 text-green-600">
                                            {paidAmount.toFixed(2)} MAD
                                        </td>
                                        <td className="px-6 py-4 font-bold text-red-600">
                                            {balance.toFixed(2)} MAD
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                ${displayStatus === 'Payée' ? 'bg-green-100 text-green-800' : 
                                                  displayStatus === 'Impayée' ? 'bg-red-100 text-red-800' : 
                                                  'bg-yellow-100 text-yellow-800'}`}>
                                                {displayStatus}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end items-center gap-2">
                                                <button onClick={() => navigate(`/factures/consulter/${invoice.id}`)} className="font-medium text-lime-600 dark:text-lime-500 hover:underline flex items-center gap-1">
                                                    Consulter
                                                </button>
                                                <button onClick={() => setInvoiceToDelete(invoice)} className="text-gray-400 hover:text-red-600 transition-colors">
                                                    <TrashIcon className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )})}
                                {filteredInvoices.length === 0 && (
                                    <tr>
                                        <td colSpan={9} className="text-center py-10 text-gray-500 dark:text-gray-400">
                                            Aucune facture trouvée.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <ConfirmationModal
                isOpen={!!invoiceToDelete}
                onClose={() => setInvoiceToDelete(null)}
                onConfirm={confirmDelete}
                title="Confirmer la suppression"
                message={`Êtes-vous sûr de vouloir supprimer la facture ${invoiceToDelete?.id} ?`}
            />
        </>
    );
};

export default InvoiceList;