import React, { useState, useMemo } from 'react';
import { useInvoices } from '../../context/InvoiceContext';
import { useNavigate } from 'react-router-dom';

const PaymentsReport: React.FC = () => {
    const { invoices } = useInvoices();
    const navigate = useNavigate();

    const [statusFilter, setStatusFilter] = useState<'all' | 'Impayée' | 'Payée partiellement' | 'En retard'>('all');
    
    const today = new Date();

    const reportData = useMemo(() => {
        return invoices
            .map(invoice => {
                const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
                const balance = invoice.total - totalPaid;
                const dueDate = new Date(invoice.dueDate);
                const isOverdue = balance > 0 && dueDate < today;
                return { ...invoice, totalPaid, balance, isOverdue };
            })
            .filter(invoice => {
                if (statusFilter === 'all') return invoice.balance > 0;
                if (statusFilter === 'En retard') return invoice.isOverdue;
                return invoice.status === statusFilter;
            })
            .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    }, [invoices, statusFilter]);
    
     const getStatusClass = (status: string, isOverdue: boolean) => {
        if(isOverdue) return 'bg-red-200 text-red-900';
        switch (status) {
            case 'Impayée': return 'bg-yellow-100 text-yellow-800';
            case 'Payée partiellement': return 'bg-blue-100 text-blue-800';
            case 'Payée': return 'bg-lime-100 text-lime-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="container mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Rapport des Paiements et Échéances</h1>

            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Filtrer par statut</label>
                 <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="mt-1 w-full md:w-1/3 p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600">
                    <option value="all">Toutes les factures non soldées</option>
                    <option value="Impayée">Impayées</option>
                    <option value="Payée partiellement">Payées partiellement</option>
                    <option value="En retard">En retard</option>
                </select>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-3">Facture ID</th>
                                <th className="px-6 py-3">Client</th>
                                <th className="px-6 py-3">Date d'échéance</th>
                                <th className="px-6 py-3">Total</th>
                                <th className="px-6 py-3">Payé</th>
                                <th className="px-6 py-3">Solde Dû</th>
                                <th className="px-6 py-3">Statut</th>
                                <th className="px-6 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.map(invoice => (
                                <tr key={invoice.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4 font-bold text-orange-600">{invoice.id}</td>
                                    <td className="px-6 py-4">{invoice.client.pvName}</td>
                                    <td className="px-6 py-4 font-medium">{invoice.dueDate}</td>
                                    <td className="px-6 py-4">{invoice.total.toFixed(2)} MAD</td>
                                    <td className="px-6 py-4 text-lime-600">{invoice.totalPaid.toFixed(2)} MAD</td>
                                    <td className="px-6 py-4 font-bold text-red-600">{invoice.balance.toFixed(2)} MAD</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(invoice.status, invoice.isOverdue)}`}>
                                            {invoice.isOverdue ? 'En retard' : invoice.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => navigate(`/factures/consulter/${invoice.id}`)} className="font-medium text-lime-600 hover:underline">
                                            Consulter
                                        </button>
                                    </td>
                                </tr>
                            ))}
                             {reportData.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="text-center py-10 text-gray-500">
                                        Aucune facture ne correspond à ce filtre.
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

export default PaymentsReport;