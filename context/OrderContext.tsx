import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import type { Order, CartItem, Client, OrderStatus } from '../types';
import { useProducts } from './ProductContext';
import { useSettings } from './SettingsContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

interface OrderContextType {
  orders: Order[];
  loading: boolean;
  addOrder: (cart: CartItem[], client: Client, subtotal: number, taxTotal: number, total: number, salesperson: string, globalDiscount: number) => Promise<void>;
  getOrderById: (id: string) => Order | undefined;
  updateOrder: (updatedOrder: Order) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  validateOrder: (orderId: string) => Promise<void>;
  devalidateOrder: (orderId: string) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  linkDeliveryNote: (orderId: string, deliveryNoteId: string) => Promise<void>;
  linkInvoice: (orderId: string, invoiceId: string) => Promise<void>;
  linkCreditNote: (orderId: string, creditNoteId: string) => Promise<void>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

// Helper pour mapper les données brutes de Supabase au format Order de l'application
const mapRawDataToOrder = (o: any): Order => ({
    id: o.id, date: o.date,
    client: { ...o.client, contactPerson: o.client.contact_person, creationDate: o.client.creation_date },
    subtotal: o.subtotal, taxTotal: o.tax_total, total: o.total, salesperson: o.salesperson, status: o.status,
    globalDiscount: o.global_discount || 0,
    deliveryNoteId: o.delivery_note_id, invoiceId: o.invoice_id, creditNoteId: o.credit_note_id,
    // ✅ CORRECTION : On s'assure que `order_items` est un tableau avant de le mapper
    items: Array.isArray(o.order_items) ? o.order_items.map((oi: any) => ({
        ...oi.product, reservedStock: oi.product.reserved_stock, imageUrl: oi.product.image_url,
        stockThreshold: oi.product.stock_threshold, taxRateId: oi.product.tax_rate_id,
        estimatedDailyConsumption: oi.product.estimated_daily_consumption,
        quantity: oi.quantity, discount: oi.discount, taxRate: oi.tax_rate_at_order, taxName: oi.tax_name_at_order
    })) : [],
});


export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { reserveStock, releaseStock } = useProducts();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();
  
  // ✅ AJOUT : Création d'une fonction de rechargement unique et stable
  const fetchOrders = useCallback(async () => {
    if (!currentUser) return;
    const { data, error } = await supabase.from('orders').select(`*, client:clients(*), order_items(*, product:products(*))`);
    if (error) { showNotification("Erreur de chargement des commandes.", "error"); }
    else { setOrders(data.map(mapRawDataToOrder)); }
  }, [currentUser, showNotification]);

  // ✅ AJOUT : Le hook qui écoute les changements en temps réel
  useEffect(() => {
    if (!currentUser) return;
    const channel = supabase.channel('public:orders', {
      config: {
        broadcast: {
          self: true, // C'est cette ligne qui résout le problème !
        },
      },
    })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, 
        (payload) => {
            console.log('Changement temps réel détecté, rechargement de la liste...', payload);
            fetchOrders();
        }
      ).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [currentUser, fetchOrders]);
  
  // Le hook pour le chargement initial (utilise maintenant fetchOrders)
  useEffect(() => {
    setLoading(true);
    if (currentUser) {
      fetchOrders().finally(() => setLoading(false));
    } else {
      setOrders([]);
      setLoading(false);
    }
  }, [currentUser, fetchOrders]);

  const addOrder = async (cart: CartItem[], client: Client, subtotal: number, taxTotal: number, total: number, salesperson: string, globalDiscount: number) => {
    const newOrderId = `${settings.order.prefix}${String(settings.order.counter).padStart(4, '0')}`;
    
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        id: newOrderId,
        date: new Date().toISOString().split('T')[0],
        client_id: client.id,
        subtotal,
        tax_total: taxTotal,
        total,
        salesperson,
        status: 'En attente',
        global_discount: globalDiscount, // ✅ AJOUT : Sauvegarde de la remise en base de données
      })
      .select()
      .single();
    if (orderError) { showNotification("Erreur lors de la création de la commande.", 'error'); return; }
    const orderItems = cart.map(item => ({ order_id: newOrderId, product_id: item.id, quantity: item.quantity, discount: item.discount, price_at_order: item.price, tax_rate_at_order: item.taxRate, tax_name_at_order: item.taxName }));
    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
    if (itemsError) {
        await supabase.from('orders').delete().eq('id', newOrderId);
        showNotification("Erreur lors de l'ajout des articles.", 'error'); return;
    }
    // ✅ AJOUT : Mise à jour "optimiste" pour que l'interface du créateur soit mise à jour instantanément
    const newOrder: Order = {
        ...mapRawDataToOrder({ ...orderData, client, order_items: cart.map(item => ({ product: item, ...item })) }),
    };
    setOrders(prevOrders => [newOrder, ...prevOrders]);
    updateSettings({ ...settings, order: { ...settings.order, counter: settings.order.counter + 1 } });
    showNotification(`Commande ${newOrderId} créée avec succès!`, 'success');
  };

  const getOrderById = (id: string) => orders.find(order => order.id === id);
  const updateOrderStatus = async (orderId: string, status: OrderStatus, extra: object = {}) => {
    await supabase.from('orders').update({ status, ...extra }).eq('id', orderId);
  };
  const deleteOrder = async (id: string) => {
    const orderToDelete = orders.find(o => o.id === id);
    if(orderToDelete) {
        if(orderToDelete.status === 'Validée') { await releaseStock(orderToDelete.items); }
        await supabase.from('orders').delete().eq('id', id);
    }
  };
  const validateOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if(order && order.status === 'En attente') {
        const stockReserved = await reserveStock(order.items);
        if(stockReserved) { await updateOrderStatus(orderId, 'Validée'); showNotification(`Commande ${orderId} validée.`, 'success'); }
    }
  };
  const devalidateOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order && order.status === 'Validée') {
        await releaseStock(order.items); await updateOrderStatus(orderId, 'En attente');
        showNotification(`Commande ${orderId} dévalidée.`, 'info');
    }
  };
  const cancelOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if(order && (order.status === 'Validée' || order.status === 'En attente')) {
        if(order.status === 'Validée'){ await releaseStock(order.items); }
        await updateOrderStatus(orderId, 'Annulée');
    }
  };
  const linkDeliveryNote = async (orderId: string, deliveryNoteId: string) => { await updateOrderStatus(orderId, 'Livré', { delivery_note_id: deliveryNoteId }); };
  const linkInvoice = async (orderId: string, invoiceId: string) => { await updateOrderStatus(orderId, 'Facturé', { invoice_id: invoiceId }); };
  const linkCreditNote = async (orderId: string, creditNoteId: string) => { await updateOrderStatus(orderId, 'Facturé', { credit_note_id: creditNoteId }); };
  const updateOrder = async (updatedOrder: Order) => { showNotification(`La mise à jour de commande n'est pas complètement implémentée.`, 'info'); };

  return (
    <OrderContext.Provider value={{ orders, loading, addOrder, getOrderById, updateOrder, deleteOrder, validateOrder, devalidateOrder, cancelOrder, linkDeliveryNote, linkInvoice, linkCreditNote }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = (): OrderContextType => {
  const context = useContext(OrderContext);
  if (context === undefined) { throw new Error('useOrders must be used within an OrderProvider'); }
  return context;
};