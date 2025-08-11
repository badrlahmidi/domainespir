import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreditNotes } from '../../context/CreditNoteContext';
import type { CreditNoteStatus } from '../../types';

const CreditNoteList: React.FC = () => {
    const { creditNotes } = useCreditNotes();
    const navigate = useNavigate();

    const getStatusClass = (status: CreditNoteStatus) => {
        switch (status) {
            case 'Ouvert': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
            case 'Utilisé': return 'bg-lime-100 text-lime-800 dark:bg-lime-900 dark:text-lime-200';
            case 'Remboursé': return 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';
        }
    };

    return (
        <div className="container mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Liste des Avoirs</h1>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Avoir ID</th>
                                <th scope="col" className="px-6 py-3">Commande Origine</th>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Client</th>
                                <th scope="col" className="px-6 py-3">Total</th>
                                <th scope="col" className="px-6 py-3">Statut</th>
                                <th scope="col" className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {creditNotes.map(cn => (
                                <tr key={cn.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4 font-bold text-yellow-600 dark:text-yellow-400">{cn.id}</td>
                                    <td className="px-6 py-4 font-medium text-gray-500 dark:text-gray-400">{cn.orderId}</td>
                                    <td className="px-6 py-4">{cn.date}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{cn.client.name}</td>
                                    <td className="px-6 py-4 font-semibold">{cn.total.toFixed(2)} MAD</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(cn.status)}`}>
                                            {cn.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => navigate(`/avoirs/consulter/${cn.id}`)} className="font-medium text-lime-600 dark:text-lime-500 hover:underline">
                                            Détails
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {creditNotes.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-center py-10 text-gray-500 dark:text-gray-400">
                                        Aucun avoir créé.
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

export default CreditNoteList;