import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInvoices } from '../../context/InvoiceContext';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import type { Invoice, InvoiceStatus } from '../../types';
import ConfirmationModal from '../../components/ConfirmationModal';
import { TrashIcon } from '../../components/icons/Icons';

const InvoiceList: React.FC = () => {
    const { invoices, deleteInvoice } = useInvoices();
    const { orders } = useOrders();
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');
    const [clientFilter, setClientFilter] = useState('');
    const [idFilter, setIdFilter] = useState('');
    const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
    const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null);
    
    const ordersMap = useMemo(() => new Map(orders.map(o => [o.id, o])), [orders]);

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
    
    const getStatusClass = (status: InvoiceStatus) => {
        switch (status) {
            case 'Impayée': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            case 'Payée partiellement': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case 'Payée': return 'bg-lime-100 text-lime-800 dark:bg-lime-900 dark:text-lime-200';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';
        }
    };

    const confirmDelete = () => {
        if (invoiceToDelete) {
            deleteInvoice(invoiceToDelete);
            setInvoiceToDelete(null);
        }
    };

    return (
        <>
            <div className="container mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Liste des Factures</h1>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-b border-gray-200 dark:border-gray-700">
                     <input 
                      type="text" 
                      placeholder="Filtrer par nom de client..." 
                      value={clientFilter}
                      onChange={e => setClientFilter(e.target.value)}
                      className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
                    />
                    <input 
                      type="text" 
                      placeholder="Filtrer par ID Facture..." 
                      value={idFilter}
                      onChange={e => setIdFilter(e.target.value)}
                      className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
                    />
                    <select 
                      value={statusFilter} 
                      onChange={e => setStatusFilter(e.target.value as InvoiceStatus | 'all')}
                      className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
                    >
                      <option value="all">Tous les statuts</option>
                      <option value="Impayée">Impayée</option>
                      <option value="Payée partiellement">Payée partiellement</option>
                      <option value="Payée">Payée</option>
                    </select>
                    <div className="lg:col-span-3 grid grid-cols-2 gap-4">
                      <input type="date" placeholder="Date début" value={dateFilter.start} onChange={e => setDateFilter(prev => ({ ...prev, start: e.target.value }))} className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600" />
                      <input type="date" placeholder="Date fin" value={dateFilter.end} onChange={e => setDateFilter(prev => ({ ...prev, end: e.target.value }))} className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600" />
                    </div>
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
                          const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
                          const balance = invoice.total - totalPaid;
                          const hasPayments = invoice.payments.length > 0;
                          return (
                          <tr key={invoice.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                            <td className="px-6 py-4 font-bold text-orange-600 dark:text-orange-400">{invoice.id}</td>
                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{invoice.client.pvName}</td>
                            <td className="px-6 py-4">{invoice.date}</td>
                            <td className="px-6 py-4">{invoice.dueDate}</td>
                            <td className="px-6 py-4 font-semibold">{invoice.total.toFixed(2)} MAD</td>
                            <td className="px-6 py-4 text-lime-600">{totalPaid.toFixed(2)} MAD</td>
                            <td className="px-6 py-4 font-bold text-red-600">{balance.toFixed(2)} MAD</td>
                            <td className="px-6 py-4">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(invoice.status)}`}>
                                {invoice.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex justify-end items-center gap-3">
                                    <button onClick={() => navigate(`/factures/consulter/${invoice.id}`)} className="font-medium text-lime-600 dark:text-lime-500 hover:underline">
                                        Consulter
                                    </button>
                                    <button 
                                        onClick={() => setInvoiceToDelete(invoice)} 
                                        className="font-medium text-red-600 dark:text-red-500 hover:underline disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:no-underline" 
                                        title={hasPayments ? "Impossible de supprimer une facture avec des paiements" : "Supprimer"}
                                        disabled={hasPayments}
                                    >
                                        <TrashIcon className="h-5 w-5"/>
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
                message={`Êtes-vous sûr de vouloir supprimer la facture "${invoiceToDelete?.id}" ? Les commandes associées retourneront au statut "Livré".`}
            />
        </>
    );
};

export default InvoiceList;