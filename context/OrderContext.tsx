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
  unlinkDeliveryNote: (orderId: string) => Promise<void>;
  unlinkInvoice: (orderIds: string[]) => Promise<void>;
  unlinkCreditNote: (orderId: string) => Promise<void>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

const mapRawDataToOrder = (o: any): Order | null => {
  if (!o.client || !Array.isArray(o.order_items)) {
    console.error(`Commande ${o.id} a des données incomplètes et ne sera pas chargée.`);
    return null;
  }
  return {
    id: o.id,
    date: o.date,
    client: { ...o.client, contactPerson: o.client.contact_person, creationDate: o.client.creation_date },
    subtotal: o.subtotal,
    taxTotal: o.tax_total,
    total: o.total,
    salesperson: o.salesperson,
    status: o.status,
    globalDiscount: o.global_discount || 0,
    deliveryNoteId: o.delivery_note_id,
    invoiceId: o.invoice_id,
    creditNoteId: o.credit_note_id,
    items: o.order_items.map((oi: any) => ({
      ...oi.product,
      reservedStock: oi.product.reserved_stock,
      imageUrl: oi.product.image_url,
      stockThreshold: oi.product.stock_threshold,
      taxRateId: oi.product.tax_rate_id,
      estimatedDailyConsumption: oi.product.estimated_daily_consumption,
      quantity: oi.quantity,
      discount: oi.discount,
      taxRate: oi.tax_rate_at_order,
      taxName: oi.tax_name_at_order
    })),
  };
};

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { reserveStock, releaseStock } = useProducts();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  const fetchOrders = useCallback(async () => {
    if (!currentUser) return;
    const { data, error } = await supabase
      .from('orders')
      .select(`*, client:clients(*), order_items(*, product:products(*))`);
    if (error) {
      console.error(error);
      showNotification("Erreur de chargement des commandes.", "error");
    } else {
      const mappedOrders = data.map(mapRawDataToOrder).filter((o): o is Order => o !== null);
      setOrders(mappedOrders);
    }
  }, [currentUser, showNotification]);

  useEffect(() => {
    setLoading(true);
    if (currentUser) {
      fetchOrders().finally(() => setLoading(false));
    } else {
      setOrders([]);
      setLoading(false);
    }
  }, [currentUser, fetchOrders]);

  useEffect(() => {
    if (!currentUser) return;

    const reloadOrders = () => {
      fetchOrders();
    };

    const ordersChannel = supabase
      .channel("realtime-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, reloadOrders)
      .subscribe();

    const itemsChannel = supabase
      .channel("realtime-order-items")
      .on("postgres_changes", { event: "*", schema: "public", table: "order_items" }, reloadOrders)
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(itemsChannel);
    };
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
        global_discount: globalDiscount
      })
      .select()
      .single();

    if (orderError) {
      showNotification("Erreur lors de la création de la commande.", 'error');
      return;
    }

    const orderItems = cart.map(item => ({
      order_id: newOrderId,
      product_id: item.id,
      quantity: item.quantity,
      discount: item.discount,
      price_at_order: item.price,
      tax_rate_at_order: item.taxRate,
      tax_name_at_order: item.taxName
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
    if (itemsError) {
      await supabase.from('orders').delete().eq('id', newOrderId);
      showNotification("Erreur lors de l'ajout des articles.", 'error');
      return;
    }

    updateSettings({
      ...settings,
      order: { ...settings.order, counter: settings.order.counter + 1 }
    });

    showNotification(`Commande ${newOrderId} créée avec succès!`, 'success');
  };

  const getOrderById = (id: string) => orders.find(order => order.id === id);
  
  const updateOrderStatus = async (orderId: string, status: OrderStatus, extra: object = {}) => {
    const { error } = await supabase.from('orders').update({ status, ...extra }).eq('id', orderId);
    if (error) {
        console.error(error);
        showNotification(`Erreur lors de la mise à jour du statut de la commande ${orderId}.`, "error");
    } else {
        fetchOrders();
    }
  };

  const deleteOrder = async (id: string) => {
    const orderToDelete = orders.find(o => o.id === id);
    if (orderToDelete) {
      if (orderToDelete.status === 'Validée') {
        await releaseStock(orderToDelete.items);
      }
      await supabase.from('order_items').delete().eq('order_id', id);
      await supabase.from('orders').delete().eq('id', id);
    }
  };

  const validateOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order && order.status === 'En attente') {
      const stockReserved = await reserveStock(order.items);
      if (stockReserved) {
        await updateOrderStatus(orderId, 'Validée');
        showNotification(`Commande ${orderId} validée.`, 'success');
      }
    }
  };

  const devalidateOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order && order.status === 'Validée') {
      await releaseStock(order.items);
      await updateOrderStatus(orderId, 'En attente');
      showNotification(`Commande ${orderId} dévalidée.`, 'info');
    }
  };

  const cancelOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order && (order.status === 'Validée' || order.status === 'En attente')) {
      if (order.status === 'Validée') {
        await releaseStock(order.items);
      }
      await updateOrderStatus(orderId, 'Annulée');
    }
  };

  const linkDeliveryNote = async (orderId: string, deliveryNoteId: string) => {
    await updateOrderStatus(orderId, 'Livré', { delivery_note_id: deliveryNoteId });
  };
  
  const unlinkDeliveryNote = async (orderId: string) => {
    await updateOrderStatus(orderId, 'Validée', { delivery_note_id: null });
  };

  const linkInvoice = async (orderId: string, invoiceId: string) => {
    await updateOrderStatus(orderId, 'Facturé', { invoice_id: invoiceId });
  };
  
  const unlinkInvoice = async (orderIds: string[]) => {
    for (const orderId of orderIds) {
        await updateOrderStatus(orderId, 'Livré', { invoice_id: null });
    }
  };

  const linkCreditNote = async (orderId: string, creditNoteId: string) => {
    await updateOrderStatus(orderId, 'Facturé', { credit_note_id: creditNoteId });
  };
  
  const unlinkCreditNote = async (orderId: string) => {
    await updateOrderStatus(orderId, 'Facturé', { credit_note_id: null });
  };


  const updateOrder = async (updatedOrder: Order) => {
    try {
      // 1) Update header
      const { error: orderErr } = await supabase
        .from('orders')
        .update({
          client_id: updatedOrder.client.id,
          subtotal: updatedOrder.subtotal,
          tax_total: updatedOrder.taxTotal,
          total: updatedOrder.total,
          global_discount: updatedOrder.globalDiscount ?? 0,
        })
        .eq('id', updatedOrder.id);

      if (orderErr) {
        console.error(orderErr);
        showNotification('Erreur mise à jour commande (entête).', 'error');
        return;
      }

      // 2) Load existing items
      const { data: dbItems, error: loadErr } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', updatedOrder.id);

      if (loadErr) {
        console.error(loadErr);
        showNotification('Erreur chargement articles commande.', 'error');
        return;
      }

      const incomingIds = new Set(updatedOrder.items.map(i => i.id));
      const dbIds = new Set((dbItems ?? []).map(oi => oi.product_id));

      const toDelete = [...dbIds].filter(id => !incomingIds.has(id));
      const toUpsert = updatedOrder.items.map(i => ({
        order_id: updatedOrder.id,
        product_id: i.id,
        quantity: i.quantity,
        discount: i.discount,
        price_at_order: i.price,
        tax_rate_at_order: i.taxRate,
        tax_name_at_order: i.taxName,
      }));

      if (toDelete.length > 0) {
        const { error: delErr } = await supabase
          .from('order_items')
          .delete()
          .eq('order_id', updatedOrder.id)
          .in('product_id', toDelete);
        if (delErr) {
          console.error(delErr);
          showNotification('Erreur suppression articles.', 'error');
          return;
        }
      }

      const { error: upsertErr } = await supabase
        .from('order_items')
        .upsert(toUpsert, { onConflict: 'order_id,product_id' });
      if (upsertErr) {
        console.error(upsertErr);
        showNotification('Erreur mise à jour des articles.', 'error');
        return;
      }

      showNotification(`Commande ${updatedOrder.id} mise à jour.`, 'success');
      await fetchOrders();
    } catch (e) {
      console.error(e);
      showNotification('Erreur inattendue lors de la mise à jour.', 'error');
    }
  };

  return (
    <OrderContext.Provider
      value={{
        orders, loading, addOrder, getOrderById, updateOrder, deleteOrder,
        validateOrder, devalidateOrder, cancelOrder, linkDeliveryNote,
        linkInvoice, linkCreditNote, unlinkDeliveryNote, unlinkInvoice, unlinkCreditNote
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = (): OrderContextType => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
