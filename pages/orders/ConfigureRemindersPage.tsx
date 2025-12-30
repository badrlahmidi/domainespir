import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useOrders } from '../../context/OrderContext';
import { useFollowUp } from '../../context/FollowUpContext';
import { useNotification } from '../../context/NotificationContext';
import type { Order, FollowUp, CartItem } from '../../types';
import { BoltIcon } from '../../components/icons/Icons';

type FollowUpCreationData = Omit<FollowUp, 'id' | 'status'>;

interface ReminderSetup {
    key: string;
    reminderDate: string;
    enabled: boolean;
}

const ConfigureRemindersPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { getOrderById, validateOrder } = useOrders();
    const { createFollowUps } = useFollowUp();
    const { showNotification } = useNotification();

    const [orders, setOrders] = useState<Order[]>([]);
    const [reminders, setReminders] = useState<Map<string, ReminderSetup>>(new Map());

    const orderIds = useMemo(() => {
        const params = new URLSearchParams(location.search);
        return params.get('orderIds')?.split(',') || [];
    }, [location.search]);

    useEffect(() => {
        const fetchedOrders = orderIds.map(id => getOrderById(id)).filter((o): o is Order => !!o);
        if (fetchedOrders.length !== orderIds.length) {
            showNotification("Une ou plusieurs commandes n'ont pas été trouvées.", 'error');
            navigate('/commandes/liste');
            return;
        }
        if (fetchedOrders.some(o => o.status !== 'En attente')) {
            showNotification("Seules les commandes 'En attente' peuvent être validées.", 'error');
            navigate('/commandes/liste');
            return;
        }
        setOrders(fetchedOrders);
        
        const initialReminders = new Map<string, ReminderSetup>();
        fetchedOrders.forEach(order => {
            order.items.forEach(item => {
                const key = `${order.id}-${item.id}`;
                const reminderDate = new Date();
                reminderDate.setDate(reminderDate.getDate() + 15);
                initialReminders.set(key, {
                    key,
                    reminderDate: reminderDate.toISOString().split('T')[0],
                    enabled: true,
                });
            });
        });
        setReminders(initialReminders);
    }, [orderIds, getOrderById, navigate, showNotification]);
    
    const handleDateChange = (key: string, newDate: string) => {
        setReminders(prev => new Map(prev).set(key, { ...prev.get(key)!, reminderDate: newDate }));
    };

    const handleToggleEnable = (key: string) => {
        setReminders(prev => new Map(prev).set(key, { ...prev.get(key)!, enabled: !prev.get(key)!.enabled }));
    };

    const handleSubmit = (withReminders: boolean) => {
        if (withReminders) {
            const followUpData: FollowUpCreationData[] = [];
            orders.forEach(order => {
                order.items.forEach(item => {
                    const key = `${order.id}-${item.id}`;
                    const reminderState = reminders.get(key);
                    if (reminderState?.enabled) {
                        followUpData.push({
                            clientId: order.client.id,
                            clientName: order.client.pvName,
                            productId: item.id,
                            productName: item.name,
                            salesperson: order.salesperson,
                            lastOrderId: order.id,
                            lastOrderDate: order.date,
                            lastOrderQuantity: item.quantity,
                            reminderDate: reminderState.reminderDate,
                        });
                    }
                });
            });
            if (followUpData.length > 0) {
                createFollowUps(followUpData);
            }
        }
        
        orders.forEach(order => validateOrder(order.id));
        showNotification(`${orders.length} commande(s) validée(s).`, 'success');
        navigate('/commandes/liste');
    };
    
    const ItemRow: React.FC<{ order: Order, item: CartItem }> = ({ order, item }) => {
        const key = `${order.id}-${item.id}`;
        const reminderState = reminders.get(key);
        if (!reminderState) return null;

        return (
            <div className={`p-4 rounded-lg transition-all duration-300 grid grid-cols-1 md:grid-cols-3 gap-4 items-center ${reminderState.enabled ? 'bg-gray-50 dark:bg-gray-700' : 'bg-gray-200 dark:bg-gray-700/50 opacity-60'}`}>
                <div className="md:col-span-1">
                    <p className="font-semibold text-gray-800 dark:text-white">{item.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Quantité: {item.quantity}</p>
                </div>
                <div className="md:col-span-1">
                     <label htmlFor={`date-${key}`} className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Date de rappel</label>
                     <input
                        type="date"
                        id={`date-${key}`}
                        value={reminderState.reminderDate}
                        onChange={(e) => handleDateChange(key, e.target.value)}
                        disabled={!reminderState.enabled}
                        className="p-2 w-full border border-gray-300 rounded-lg dark:bg-gray-600 dark:border-gray-500 disabled:opacity-50"
                    />
                </div>
                <div className="md:col-span-1 flex items-center justify-end gap-2">
                    <label htmlFor={`enable-${key}`} className="text-sm text-gray-600 dark:text-gray-300">Activer Rappel</label>
                    <input
                        type="checkbox"
                        id={`enable-${key}`}
                        checked={reminderState.enabled}
                        onChange={() => handleToggleEnable(key)}
                        className="h-5 w-5 text-lime-600 rounded focus:ring-lime-500 cursor-pointer"
                    />
                </div>
            </div>
        )
    };

    return (
        <div className="container mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
                    <BoltIcon className="h-8 w-8 text-yellow-500" />
                    Configurer les Rappels et Valider
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Définissez des dates de rappel pour les produits avant de valider la ou les commande(s).
                </p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
                <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                    {orders.map(order => (
                        <div key={order.id}>
                            <h2 className="text-lg font-bold text-lime-600 dark:text-lime-400 mb-2 pb-2 border-b-2 border-lime-200 dark:border-lime-700">
                                Commande {order.id} - {order.client.pvName}
                            </h2>
                            <div className="space-y-3">
                                {order.items.map(item => (
                                    <ItemRow key={`${order.id}-${item.id}`} order={order} item={item} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-end gap-3 bg-gray-50 dark:bg-gray-900/50">
                    <button type="button" onClick={() => navigate('/commandes/liste')} className="py-2 px-4 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">
                        Annuler
                    </button>
                    <button type="button" onClick={() => handleSubmit(false)} className="py-2 px-4 rounded-lg font-semibold bg-blue-500 text-white hover:bg-blue-600">
                        Valider sans Rappels
                    </button>
                    <button type="button" onClick={() => handleSubmit(true)} className="py-2 px-4 rounded-lg font-semibold bg-lime-600 text-white hover:bg-lime-700">
                        Confirmer et Valider
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfigureRemindersPage;