import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';
import { useClients } from '../../context/ClientContext';
import { useDeliveryNotes } from '../../context/DeliveryNoteContext';
import { useInvoices } from '../../context/InvoiceContext';
import { useNotification } from '../../context/NotificationContext';
import type { Order, OrderStatus } from '@/types';
import ConfirmationModal from '../../components/ConfirmationModal';
import {
  CheckIcon,
  DocumentTextIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
  TruckIcon,
  ArrowUturnLeftIcon,
} from '../../components/icons/Icons';
import { usePermissions } from '../../hooks/usePermissions';

const OrderList: React.FC = () => {
  const { orders, deleteOrder, devalidateOrder } = useOrders();
  const { currentUser } = useAuth();
  const { clients } = useClients();
  const { can } = usePermissions();
  
  // Permissions CRUD granulaires
  const canViewAllOrders = can('orders.view.all');
  const canViewOwnOrders = can('orders.view.own');
  const canCreateOrder = can('orders.create');
  const canEditOrder = can('orders.edit');
  const canDeleteOrder = can('orders.delete');
  const canCancelOrder = can('orders.cancel');
  const canCreateDeliveryNote = can('deliverynotes.create');
  const canCreateInvoice = can('invoices.create');
  const { addDeliveryNoteFromOrder } = useDeliveryNotes();
  const { addInvoiceFromOrders } = useInvoices();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [salespersonFilter, setSalespersonFilter] = useState<string>('all');
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [orderToDevalidate, setOrderToDevalidate] = useState<Order | null>(
    null
  );
  const [isBatchDevalidateModalOpen, setIsBatchDevalidateModalOpen] =
    useState(false);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [isBatchDeleteModalOpen, setIsBatchDeleteModalOpen] = useState(false);

  const selectAllCheckboxRef = useRef<HTMLInputElement>(null);

  const { users } = useAuth();
  const salespersons = useMemo(
    () => users.filter(u => u.role === 'Commercial'),
    [users]
  );

  const filteredOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders
      .filter(order => {
        if (canViewAllOrders) return true;
        if (canViewOwnOrders) {
          // Comparaison flexible: nom, email ou ID
          const salesperson = order.salesperson?.toLowerCase().trim();
          const userName = currentUser.name?.toLowerCase().trim();
          const userEmail = currentUser.email?.toLowerCase().trim();
          return (
            salesperson === userName ||
            salesperson === userEmail ||
            salesperson === currentUser.id
          );
        }
        return false;
      })
      .filter(order => statusFilter === 'all' || order.status === statusFilter)
      .filter(
        order => clientFilter === 'all' || order.client.pvName === clientFilter
      )
      .filter(
        order =>
          salespersonFilter === 'all' || order.salesperson === salespersonFilter
      )
      .sort((a, b) => {
        const dateComparison =
          new Date(b.date).getTime() - new Date(a.date).getTime();
        if (dateComparison !== 0) return dateComparison;
        const idA = parseInt(String(a.id).split('-')[1] || '0');
        const idB = parseInt(String(b.id).split('-')[1] || '0');
        return idB - idA;
      });
  }, [
    orders,
    currentUser,
    statusFilter,
    clientFilter,
    salespersonFilter,
    canViewAllOrders,
    canViewOwnOrders,
  ]);

  const selectedOrdersDetails = useMemo(
    () => orders.filter(o => selectedOrders.includes(String(o.id))),
    [orders, selectedOrders]
  );

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate =
        selectedOrders.length > 0 &&
        selectedOrders.length < filteredOrders.length;
    }
  }, [selectedOrders, filteredOrders]);

  const canDevalidateSelected =
    selectedOrders.length > 0 &&
    selectedOrdersDetails.every(o => o.status === 'Validée');
  const canGenerateBLSelected =
    selectedOrders.length > 0 &&
    selectedOrdersDetails.every(o => o.status === 'Validée');
  const canDeleteSelected = selectedOrders.length > 0;

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedOrders(filteredOrders.map(o => String(o.id)));
    } else {
      setSelectedOrders([]);
    }
  };

  const handleSelectOne = (
    e: React.ChangeEvent<HTMLInputElement>,
    id: string
  ) => {
    if (e.target.checked) {
      setSelectedOrders(prev => [...prev, id]);
    } else {
      setSelectedOrders(prev => prev.filter(orderId => orderId !== id));
    }
  };

  const confirmDevalidate = () => {
    if (orderToDevalidate) {
      devalidateOrder(String(orderToDevalidate.id));
      setOrderToDevalidate(null);
    }
  };

  const confirmBatchDevalidate = () => {
    if (!canDevalidateSelected) return;
    selectedOrders.forEach(id => devalidateOrder(id));
    setSelectedOrders([]);
    setIsBatchDevalidateModalOpen(false);
  };

  const handleBatchGenerateBL = () => {
    if (!canGenerateBLSelected) return;
    selectedOrdersDetails.forEach(order => addDeliveryNoteFromOrder(order));
    setSelectedOrders([]);
  };

  const confirmBatchDelete = () => {
    const count = selectedOrders.length;
    selectedOrders.forEach(id => deleteOrder(id));
    showNotification(`${count} commande(s) supprimée(s).`, 'success');
    setSelectedOrders([]);
    setIsBatchDeleteModalOpen(false);
  };

  const getStatusClass = (status: OrderStatus) => {
    switch (status) {
      case 'En attente':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'Validée':
        return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200';
      case 'Livré':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'Facturé':
        return 'bg-lime-100 text-lime-800 dark:bg-lime-900 dark:text-lime-200';
      case 'Annulée':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';
    }
  };

  const handleGenerateBL = (order: Order) => {
    addDeliveryNoteFromOrder(order);
  };

  const handleGenerateInvoice = (order: Order) => {
    addInvoiceFromOrders([order]);
  };

  const handleDeleteClick = (order: Order) => {
    setOrderToDelete(order);
  };

  const confirmDelete = () => {
    if (orderToDelete) {
      deleteOrder(String(orderToDelete.id));
      setOrderToDelete(null);
    }
  };

  if (!currentUser) return null;

  return (
    <>
      <div className="container mx-auto space-y-8">
        <div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              Liste des Commandes
            </h1>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              Vue pour :{' '}
              <span className="font-semibold">
                {currentUser.name} ({currentUser.role})
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-gray-200 dark:border-gray-700">
              <select
                value={clientFilter}
                onChange={e => setClientFilter(e.target.value)}
                className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
              >
                <option value="all">Tous les clients</option>
                {clients.map(client => (
                  <option key={client.id} value={client.pvName}>
                    {client.pvName}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={e =>
                  setStatusFilter(e.target.value as OrderStatus | 'all')
                }
                className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
              >
                <option value="all">Tous les statuts</option>
                <option value="En attente">En attente</option>
                <option value="Validée">Validée</option>
                <option value="Livré">Livré</option>
                <option value="Facturé">Facturé</option>
                <option value="Annulée">Annulée</option>
              </select>
              {canViewAllOrders && (
                <select
                  value={salespersonFilter}
                  onChange={e => setSalespersonFilter(e.target.value)}
                  className="w-full py-2 px-4 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 focus:outline-none focus:ring focus:ring-lime-300 focus:ring-opacity-40"
                >
                  <option value="all">Tous les commerciaux</option>
                  {salespersons.map(user => (
                    <option key={user.name} value={user.name}>
                      {user.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {selectedOrders.length > 0 &&
              (canEditOrder || canDeleteOrder) && (
                <div className="p-4 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 flex items-center justify-between gap-4">
                  <div className="font-semibold text-gray-700 dark:text-gray-200">
                    {selectedOrders.length} commande(s) sélectionnée(s)
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsBatchDevalidateModalOpen(true)}
                      disabled={!canDevalidateSelected}
                      className="flex items-center gap-1 bg-yellow-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-yellow-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      <ArrowUturnLeftIcon className="h-4 w-4" /> Dévalider
                    </button>
                    <button
                      onClick={handleBatchGenerateBL}
                      disabled={!canGenerateBLSelected}
                      className="flex items-center gap-1 bg-purple-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-purple-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      <TruckIcon className="h-4 w-4" /> Générer BL
                    </button>
                    <button
                      onClick={() => setIsBatchDeleteModalOpen(true)}
                      disabled={!canDeleteSelected}
                      className="flex items-center gap-1 bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      <TrashIcon className="h-4 w-4" /> Supprimer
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
                        checked={
                          filteredOrders.length > 0 &&
                          selectedOrders.length === filteredOrders.length
                        }
                        disabled={
                          !(canEditOrder || canDeleteOrder)
                        }
                      />
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Commande ID
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Date
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Client
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Commercial
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Total
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Statut
                    </th>
                    <th scope="col" className="px-6 py-3 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(order => (
                    <tr
                      key={String(order.id)}
                      className={`border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 ${selectedOrders.includes(String(order.id)) ? 'bg-lime-50 dark:bg-lime-900/20' : 'bg-white dark:bg-gray-800'}`}
                    >
                      <td className="w-4 p-4">
                        <input
                          type="checkbox"
                          className="w-4 h-4 text-lime-600 bg-gray-100 border-gray-300 rounded focus:ring-lime-500"
                          checked={selectedOrders.includes(String(order.id))}
                          onChange={e => handleSelectOne(e, String(order.id))}
                          disabled={
                            !(canEditOrder || canDeleteOrder)
                          }
                        />
                      </td>
                      <td className="px-6 py-4 font-bold text-lime-600 dark:text-lime-400">
                        {order.id}
                      </td>
                      <td className="px-6 py-4">{order.date}</td>
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                        {order.client.pvName}
                      </td>
                      <td className="px-6 py-4">{order.salesperson}</td>
                      <td className="px-6 py-4 font-semibold">
                        {order.total.toFixed(2)} MAD
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center gap-2 flex-wrap">
                          {canEditOrder &&
                            order.status === 'En attente' && (
                              <button
                                onClick={() =>
                                  navigate(
                                    `/commandes/configurer-rappels?orderIds=${order.id}`
                                  )
                                }
                                className="bg-lime-500 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-lime-600 flex items-center gap-1"
                                title="Valider la commande"
                              >
                                <CheckIcon className="h-4 w-4" /> Valider
                              </button>
                            )}
                          {canCreateDeliveryNote &&
                            order.status === 'Validée' && (
                              <button
                                onClick={() => handleGenerateBL(order)}
                                className="bg-purple-500 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-purple-600 flex items-center gap-1"
                                title="Générer BL et Marquer comme Livrée"
                              >
                                <TruckIcon className="h-4 w-4" /> Livrer
                              </button>
                            )}
                          {canCreateInvoice &&
                            order.status === 'Livré' && (
                              <button
                                onClick={() => handleGenerateInvoice(order)}
                                className="bg-orange-500 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-orange-600 flex items-center gap-1"
                                title="Facturer la commande"
                              >
                                <DocumentTextIcon className="h-4 w-4" />{' '}
                                Facturer
                              </button>
                            )}
                          {canEditOrder &&
                            order.status === 'Validée' && (
                              <button
                                onClick={() => setOrderToDevalidate(order)}
                                className="p-1.5 text-yellow-600 hover:text-yellow-800"
                                title="Dévalider la commande"
                              >
                                <ArrowUturnLeftIcon className="h-5 w-5" />
                              </button>
                            )}
                          <button
                            onClick={() =>
                              navigate(`/commandes/consulter/${order.id}`)
                            }
                            className="p-1.5 text-gray-500 hover:text-blue-600"
                            title="Consulter"
                          >
                            <EyeIcon className="h-5 w-5" />
                          </button>
                          {canEditOrder &&
                            order.status === 'En attente' && (
                              <button
                                onClick={() =>
                                  navigate(`/commandes/details/${order.id}`)
                                }
                                className="p-1.5 text-gray-500 hover:text-blue-600"
                                title="Modifier"
                              >
                                <PencilSquareIcon className="h-5 w-5" />
                              </button>
                            )}
                          {canDeleteOrder && (
                            <button
                              onClick={() => handleDeleteClick(order)}
                              className="p-1.5 text-gray-500 hover:text-red-600"
                              title="Supprimer"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && (
                    <tr className="bg-white dark:bg-gray-800">
                      <td
                        colSpan={8}
                        className="text-center py-10 text-gray-500 dark:text-gray-400"
                      >
                        Aucune commande ne correspond à vos filtres.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!orderToDelete}
        onClose={() => setOrderToDelete(null)}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer la commande "${orderToDelete?.id}" ? Cette action est irréversible.`}
      />
      <ConfirmationModal
        isOpen={isBatchDeleteModalOpen}
        onClose={() => setIsBatchDeleteModalOpen(false)}
        onConfirm={confirmBatchDelete}
        title="Confirmer la suppression en masse"
        message={`Êtes-vous sûr de vouloir supprimer les ${selectedOrders.length} commandes sélectionnées ? Cette action est irréversible.`}
      />
      <ConfirmationModal
        isOpen={!!orderToDevalidate}
        onClose={() => setOrderToDevalidate(null)}
        onConfirm={confirmDevalidate}
        title="Confirmer la dévalidation"
        message={`Êtes-vous sûr de vouloir dévalider la commande "${orderToDevalidate?.id}" ? Le stock réservé sera libéré.`}
        confirmButtonText="Confirmer"
        confirmButtonClass="bg-yellow-500 hover:bg-yellow-600"
      />
      <ConfirmationModal
        isOpen={isBatchDevalidateModalOpen}
        onClose={() => setIsBatchDevalidateModalOpen(false)}
        onConfirm={confirmBatchDevalidate}
        title="Confirmer la dévalidation en masse"
        message={`Êtes-vous sûr de vouloir dévalider les ${selectedOrders.length} commandes sélectionnées ? Le stock réservé sera libéré.`}
        confirmButtonText="Confirmer"
        confirmButtonClass="bg-yellow-500 hover:bg-yellow-600"
      />
    </>
  );
};

export default OrderList;
