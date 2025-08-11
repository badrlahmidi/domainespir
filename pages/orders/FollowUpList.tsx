import React, { useMemo, useState } from 'react';
import { useFollowUp } from '../../context/FollowUpContext';
import { useAuth } from '../../context/AuthContext';
import { CheckIcon, XMarkIcon, BoltIcon } from '../../components/icons/Icons';
import type { FollowUp } from '../../types';

const FollowUpList: React.FC = () => {
    const { followUps, updateFollowUp } = useFollowUp();
    const { currentUser } = useAuth();
    
    const [statusFilter, setStatusFilter] = useState<'all' | FollowUp['status']>('En attente');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredFollowUps = useMemo(() => {
        return followUps
            .filter(f => {
                if (!currentUser) return false;
                if (currentUser.role === 'Commercial') {
                    return f.salesperson === currentUser.name;
                }
                return true; // Gérant, Admin see all
            })
            .filter(f => statusFilter === 'all' || f.status === statusFilter)
            .filter(f => searchTerm === '' || f.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || f.productName.toLowerCase().includes(searchTerm.toLowerCase()))
            .sort((a,b) => new Date(a.reminderDate).getTime() - new Date(b.reminderDate).getTime());
    }, [followUps, currentUser, statusFilter, searchTerm]);

    const getStatusClass = (status: FollowUp['status']) => {
        switch (status) {
            case 'En attente': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case 'Contacté': return 'bg-lime-100 text-lime-800 dark:bg-lime-900 dark:text-lime-200';
            case 'Injoignable': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
            case 'Annulé': return 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';
        }
    };
    
    if (currentUser?.role === 'Reception') return null;

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
                    <BoltIcon className="h-6 w-6 text-yellow-500" />
                    Rappels de Suivi
                </h2>
            </div>
             <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                 <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-gray-200 dark:border-gray-700">
                    <input
                        type="text"
                        placeholder="Rechercher client ou produit..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
                    />
                     <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value as any)}
                        className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
                    >
                        <option value="En attente">En attente</option>
                        <option value="all">Tous</option>
                        <option value="Contacté">Contacté</option>
                        <option value="Injoignable">Injoignable</option>
                        <option value="Annulé">Annulé</option>
                    </select>
                </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-3">Client</th>
                                <th className="px-6 py-3">Produit</th>
                                <th className="px-6 py-3">Commercial</th>
                                <th className="px-6 py-3">Date de Rappel</th>
                                <th className="px-6 py-3">Statut</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredFollowUps.map(f => (
                                <tr key={f.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{f.clientName}</td>
                                    <td className="px-6 py-4">{f.productName}</td>
                                    <td className="px-6 py-4">{f.salesperson}</td>
                                    <td className="px-6 py-4 font-medium">{new Date(f.reminderDate).toLocaleDateString('fr-FR')}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(f.status)}`}>
                                            {f.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {f.status === 'En attente' && (
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => updateFollowUp(f.id, { status: 'Contacté' })} className="text-lime-500 hover:text-lime-700" title="Marquer comme contacté">
                                                    <CheckIcon className="h-5 w-5"/>
                                                </button>
                                                <button onClick={() => updateFollowUp(f.id, { status: 'Annulé' })} className="text-red-500 hover:text-red-700" title="Ignorer le rappel">
                                                    <XMarkIcon className="h-5 w-5"/>
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {filteredFollowUps.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-center py-10 text-gray-500">
                                        Aucun rappel trouvé pour les filtres sélectionnés.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                 </div>
            </div>
        </div>
    );
}

export default FollowUpList;