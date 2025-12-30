import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeliveryNotes } from '../../context/DeliveryNoteContext';
import { useInvoices } from '../../context/InvoiceContext';
import { useOrders } from '../../context/OrderContext';
import { DocumentTextIcon, TrashIcon } from '../../components/icons/Icons';
import type { Order, DeliveryNote } from '../../types';
import ConfirmationModal from '../../components/ConfirmationModal';

const DeliveryNoteList: React.FC = () => {
    const { deliveryNotes, deleteDeliveryNote } = useDeliveryNotes();
    const { orders } = useOrders();
    const { addInvoiceFromOrders } = useInvoices();
    const navigate = useNavigate();

    const [selectedBlIds, setSelectedBlIds] = useState<string[]>([]);
    const [clientFilter, setClientFilter] = useState('');
    const [blIdFilter, setBlIdFilter] = useState('');
    const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
    const [statusFilter, setStatusFilter] = useState<'all' | 'Livré' | 'Facturé'>('all');
    const selectAllCheckboxRef = useRef<HTMLInputElement>(null);
    const [noteToDelete, setNoteToDelete] = useState<DeliveryNote | null>(null);

    const ordersMap = useMemo(() => new Map(orders.map(o => [o.id, o])), [orders]);
    
    const deliveryNotesWithOrders = useMemo(() => {
        return deliveryNotes.map(dn => ({
            ...dn,
            order: ordersMap.get(dn.orderId)
        })).filter(dn => dn.order);
    }, [deliveryNotes, ordersMap]);

    const filteredDeliveryNotes = useMemo(() => {
        return deliveryNotesWithOrders
            .filter(dn => clientFilter === '' || dn.client.pvName.toLowerCase().includes(clientFilter.toLowerCase()))
            .filter(dn => blIdFilter === '' || dn.id.toLowerCase().includes(blIdFilter.toLowerCase()))
            .filter(dn => dateFilter.start === '' || dn.date >= dateFilter.start)
            .filter(dn => dateFilter.end === '' || dn.date <= dateFilter.end)
            .filter(dn => statusFilter === 'all' || dn.order?.status === statusFilter)
            .sort((a, b) => {
                const dateComparison = new Date(b.date).getTime() - new Date(a.date).getTime();
                if (dateComparison !== 0) return dateComparison;
                const idA = parseInt(a.id.split('-')[1] || '0');
                const idB = parseInt(b.id.split('-')[1] || '0');
                return idB - idA;
            });
    }, [deliveryNotesWithOrders, clientFilter, blIdFilter, dateFilter, statusFilter]);
    
    const selectedBls = useMemo(() =>
        filteredDeliveryNotes.filter(dn => selectedBlIds.includes(dn.id)),
        [filteredDeliveryNotes, selectedBlIds]
    );

    const canMergeSelected = useMemo(() => {
        if (selectedBls.length === 0) return false;
        const firstClient = selectedBls[0].client.id;
        return selectedBls.every(bl => bl.client.id === firstClient && bl.order?.status === 'Livré');
    }, [selectedBls]);
    
    useEffect(() => {
      if (selectAllCheckboxRef.current) {
        const numVisible = filteredDeliveryNotes.length;
        const numSelected = selectedBls.length;
        selectAllCheckboxRef.current.indeterminate = numSelected > 0 && numSelected < numVisible;
        selectAllCheckboxRef.current.checked = numVisible > 0 && numSelected === numVisible;
      }
    }, [selectedBls, filteredDeliveryNotes]);


    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedBlIds(filteredDeliveryNotes.map(dn => dn.id));
        } else {
            setSelectedBlIds([]);
        }
    };

    const handleSelectOne = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
        if (e.target.checked) {
            setSelectedBlIds(prev => [...prev, id]);
        } else {
            setSelectedBlIds(prev => prev.filter(blId => blId !== id));
        }
    };
    
    const handleGenerateInvoice = (order: Order) => {
        addInvoiceFromOrders([order]);
    }
    
    const handleMergeInvoices = () => {
        if(!canMergeSelected) return;
        const ordersToInvoice = selectedBls.map(bl => bl.order as Order);
        addInvoiceFromOrders(ordersToInvoice);
        setSelectedBlIds([]);
    }

    const confirmDelete = () => {
        if (noteToDelete) {
            deleteDeliveryNote(noteToDelete);
            setNoteToDelete(null);
        }
    };

    return (
        <>
            <div className="container mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Liste des Bons de Livraison</h1>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                     <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-b border-gray-200 dark:border-gray-700">
                        <input type="text" placeholder="Filtrer par client..." value={clientFilter} onChange={e => setClientFilter(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                        <input type="text" placeholder="Filtrer par ID de BL..." value={blIdFilter} onChange={e => setBlIdFilter(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                        <select 
                            value={statusFilter} 
                            onChange={e => setStatusFilter(e.target.value as any)}
                            className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="Livré">À Facturer</option>
                            <option value="Facturé">Facturé</option>
                        </select>
                        <div className="md:col-span-2 lg:col-span-3 grid grid-cols-2 gap-4">
                            <input type="date" value={dateFilter.start} onChange={e => setDateFilter(prev => ({ ...prev, start: e.target.value }))} className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 text-gray-500" />
                            <input type="date" value={dateFilter.end} onChange={e => setDateFilter(prev => ({ ...prev, end: e.target.value }))} className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 text-gray-500" />
                        </div>
                    </div>
                     {selectedBlIds.length > 0 && (
                        <div className="p-4 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 flex items-center justify-between gap-4">
                            <div className="font-semibold text-gray-700 dark:text-gray-200">{selectedBlIds.length} BL sélectionné(s)</div>
                            <div className="flex gap-2">
                                <button onClick={handleMergeInvoices} disabled={!canMergeSelected} className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed">
                                    <DocumentTextIcon className="h-4 w-4"/> Facturer la sélection
                                </button>
                            </div>
                        </div>
                      )}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="p-4">
                                         <input
                                          ref={selectAllCheckboxRef}
                                          type="checkbox"
                                          className="w-4 h-4 text-lime-600 bg-gray-100 border-gray-300 rounded focus:ring-lime-500"
                                          onChange={handleSelectAll}
                                        />
                                    </th>
                                    <th scope="col" className="px-6 py-3">BL ID</th>
                                    <th scope="col" className="px-6 py-3">Commande Origine</th>
                                    <th scope="col" className="px-6 py-3">Date</th>
                                    <th scope="col" className="px-6 py-3">Client</th>
                                    <th scope="col" className="px-6 py-3">Statut Commande</th>
                                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDeliveryNotes.map(({order, ...dn}) => (
                                    <tr key={dn.id} className={`border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 ${selectedBlIds.includes(dn.id) ? 'bg-lime-50 dark:bg-lime-900/20' : 'bg-white dark:bg-gray-800'}`}>
                                         <td className="w-4 p-4">
                                            <input type="checkbox" className="w-4 h-4 text-lime-600 bg-gray-100 border-gray-300 rounded focus:ring-lime-500"
                                              checked={selectedBlIds.includes(dn.id)}
                                              onChange={(e) => handleSelectOne(e, dn.id)}
                                            />
                                        </td>
                                        <td className="px-6 py-4 font-bold text-purple-600 dark:text-purple-400">{dn.id}</td>
                                        <td className="px-6 py-4 font-medium text-gray-500 dark:text-gray-400">{dn.orderId}</td>
                                        <td className="px-6 py-4">{dn.date}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{dn.client.pvName}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order?.status === 'Facturé' ? 'bg-lime-100 text-lime-800' : 'bg-blue-100 text-blue-800'}`}>
                                                {order?.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end items-center gap-4">
                                                {order?.status === 'Livré' && (
                                                    <button onClick={() => handleGenerateInvoice(order)} className="font-medium text-orange-600 dark:text-orange-500 hover:underline">
                                                        Facturer
                                                    </button>
                                                )}
                                                <button onClick={() => navigate(`/bl/consulter/${dn.id}`)} className="font-medium text-lime-600 dark:text-lime-500 hover:underline">
                                                    Détails
                                                </button>
                                                <button onClick={() => setNoteToDelete(dn as DeliveryNote)} className="font-medium text-red-600 dark:text-red-500 hover:underline" title="Supprimer">
                                                    <TrashIcon className="h-5 w-5"/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredDeliveryNotes.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="text-center py-10 text-gray-500 dark:text-gray-400">
                                            Aucun bon de livraison.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <ConfirmationModal
                isOpen={!!noteToDelete}
                onClose={() => setNoteToDelete(null)}
                onConfirm={confirmDelete}
                title="Confirmer la suppression"
                message={`Êtes-vous sûr de vouloir supprimer le bon de livraison "${noteToDelete?.id}" ? La commande associée retournera au statut "Validée".`}
            />
        </>
    );
};

export default DeliveryNoteList;