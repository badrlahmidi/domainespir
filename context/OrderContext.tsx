import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import type { Order, CartItem, Client, OrderStatus, OrderNote } from '@/types';
import { useProducts } from './ProductContext';
import { useSettings } from './SettingsContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

interface OrderContextType {
  orders: Order[];
  loading: boolean;
  addOrder: (
    cart: CartItem[],
    client: Client,
    subtotal: number,
    taxTotal: number,
    total: number,
    salesperson: string,
    globalDiscount: number,
    orderNote?: OrderNote
  ) => Promise<void>;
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

/** Client DB (snake_case) pour mapping dans commandes/BL/factures */
interface ClientDbRow {
  id?: number;
  creation_date?: string;
  updated_at?: string;
  origin_visit_id?: string;
  pv_name?: string;
  pv_type?: string;
  pv_status?: string;
  pv_address?: string;
  pv_quarter?: string;
  city?: string;
  phone?: string;
  manager_name?: string;
  manager_phone?: string;
  buyer_name?: string;
  buyer_function?: string;
  buyer_availability?: string;
  buyer_present?: boolean;
  dealer_name?: string;
  dealer_phone?: string;
  dealer_influence?: string;
  dealer_motivation?: string;
  dealer_has_contract?: boolean;
  dealer_schedule?: string[];
  current_stock?: string;
  photo_taken?: boolean;
  activation_type?: string;
  wholesaler_name?: string;
  selected_pack?: unknown;
  notes?: string;
  latitude?: number;
  longitude?: number;
}

/** Ligne commande depuis Supabase (avec relations client, order_items) */
interface OrderRawRow {
  id?: string;
  date?: string;
  order_note?: string | Record<string, unknown>;
  subtotal?: number;
  tax_total?: number;
  total?: number;
  salesperson?: string;
  status?: string;
  global_discount?: number;
  delivery_note_id?: string;
  invoice_id?: string;
  credit_note_id?: string;
  client?: ClientDbRow;
  order_items?: Array<
    Record<string, unknown> & {
      product?: Record<string, unknown>;
      quantity?: number;
      discount?: number;
      tax_rate_at_order?: number;
      tax_name_at_order?: string;
    }
  >;
}

const mapRawDataToOrder = (o: OrderRawRow): Order | null => {
  if (!o.client || !Array.isArray(o.order_items)) {
    console.error(
      `Commande ${o.id} a des données incomplètes et ne sera pas chargée.`
    );
    return null;
  }
  const c = o.client;

  // Parse order note if it exists
  let orderNote: OrderNote | undefined;
  if (o.order_note) {
    try {
      orderNote =
        typeof o.order_note === 'string'
          ? JSON.parse(o.order_note)
          : (o.order_note as OrderNote);
    } catch (error) {
      console.error(
        `Erreur lors du parsing de la note de commande pour ${o.id}:`,
        error
      );
      orderNote = undefined;
    }
  }

  return {
    id: o.id!,
    date: o.date!,
    // MAPPING COMPLET CLIENT DB -> APP
    client: {
      id: c.id!,
      creationDate: c.creation_date,
      updatedAt: c.updated_at || undefined,
      originVisitId: c.origin_visit_id || undefined,

      pvName: c.pv_name ?? '',
      pvType: c.pv_type,
      pvStatus: c.pv_status,
      pvAddress: c.pv_address || undefined,
      pvQuarter: c.pv_quarter || undefined,
      city: c.city || undefined,
      phone: c.phone || undefined,

      managerName: c.manager_name || undefined,
      managerPhone: c.manager_phone || undefined,

      buyerName: c.buyer_name || undefined,
      buyerFunction: c.buyer_function || undefined,
      buyerAvailability: c.buyer_availability || undefined,
      buyerPresent: c.buyer_present || false,

      dealerName: c.dealer_name || undefined,
      dealerPhone: c.dealer_phone || undefined,
      dealerInfluence: c.dealer_influence || undefined,
      dealerMotivation: c.dealer_motivation || undefined,
      dealerHasContract: c.dealer_has_contract || false,
      dealerSchedule: c.dealer_schedule || [],

      currentStock: c.current_stock,
      photoTaken: c.photo_taken || false,
      activationType: c.activation_type || undefined,
      wholesalerName: c.wholesaler_name || undefined,
      selectedPack:
        (c.selected_pack as string | object | undefined) ?? undefined,

      notes: c.notes || undefined,
      latitude: c.latitude || undefined,
      longitude: c.longitude || undefined,
    },
    subtotal: o.subtotal,
    taxTotal: o.tax_total,
    total: o.total,
    salesperson: o.salesperson,
    status: o.status as OrderStatus,
    globalDiscount: o.global_discount || 0,
    deliveryNoteId: o.delivery_note_id,
    invoiceId: o.invoice_id,
    creditNoteId: o.credit_note_id,
    orderNote,
    items: o.order_items.map((oi): CartItem => {
      const p = (oi.product || {}) as Record<string, unknown>;
      return {
        id: (p.id as number) ?? 0,
        name: (p.name as string) ?? '',
        stock: Number(p.stock ?? 0),
        reservedStock: p.reserved_stock as number | undefined,
        imageUrl: p.image_url as string | undefined,
        stockThreshold: p.stock_threshold as number | undefined,
        taxRateId: p.tax_rate_id as string | number | undefined,
        estimatedDailyConsumption: p.estimated_daily_consumption as
          | number
          | undefined,
        quantity: oi.quantity ?? 0,
        discount: oi.discount ?? 0,
        taxRate: oi.tax_rate_at_order,
        taxName: oi.tax_name_at_order,
        ...(p as Partial<CartItem>),
      } as CartItem;
    }),
  };
};

export const OrderProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { reserveStock, releaseStock } = useProducts();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  const fetchOrders = useCallback(async () => {
    if (!currentUser) return;
    // Filtrer les commandes pour Commercial (seulement ses propres commandes)
    let query = supabase
      .from('orders')
      .select(`*, client:clients(*), order_items(*, product:products(*))`);

    if (currentUser.role === 'Commercial') {
      query = query.eq('salesperson', currentUser.username);
    }

    const { data, error } = await query;

    if (error) {
      showNotification('Erreur de chargement des commandes.', 'error');
    } else {
      const mappedOrders = data
        .map(mapRawDataToOrder)
        .filter((o): o is Order => o !== null);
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
      .channel('realtime-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        reloadOrders
      )
      .subscribe();

    const itemsChannel = supabase
      .channel('realtime-order-items')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'order_items' },
        reloadOrders
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(itemsChannel);
    };
  }, [currentUser, fetchOrders]);

  const addOrder = useCallback(
    async (
      cart: CartItem[],
      client: Client,
      subtotal: number,
      taxTotal: number,
      total: number,
      salesperson: string,
      globalDiscount: number,
      orderNote?: OrderNote
    ) => {
      const newOrderId = `${settings.order.prefix}${String(settings.order.counter).padStart(4, '0')}`;

      // Prepare order note for database (serialize to JSON)
      const orderNoteJson = orderNote ? JSON.stringify(orderNote) : null;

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
          order_note: orderNoteJson,
        })
        .select()
        .single();

      if (orderError) {
        showNotification('Erreur lors de la création de la commande.', 'error');
        return;
      }

      const orderItems = cart.map(item => ({
        order_id: newOrderId,
        product_id: item.id,
        quantity: item.quantity,
        discount: item.discount,
        price_at_order: item.price,
        tax_rate_at_order: item.taxRate,
        tax_name_at_order: item.taxName || 'TVA',
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);
      if (itemsError) {
        await supabase.from('orders').delete().eq('id', newOrderId);
        showNotification("Erreur lors de l'ajout des articles.", 'error');
        return;
      }

      updateSettings({
        ...settings,
        order: { ...settings.order, counter: settings.order.counter + 1 },
      });

      showNotification(`Commande ${newOrderId} créée avec succès!`, 'success');
    },
    [settings, updateSettings, showNotification]
  );

  const getOrderById = useCallback(
    (id: string) => orders.find(order => order.id === id),
    [orders]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus, extra: object = {}) => {
      const { error } = await supabase
        .from('orders')
        .update({ status, ...extra })
        .eq('id', orderId);
      if (error) {
        console.error(error);
        showNotification(
          `Erreur lors de la mise à jour du statut de la commande ${orderId}.`,
          'error'
        );
      } else {
        fetchOrders();
      }
    },
    [fetchOrders, showNotification]
  );

  const deleteOrder = useCallback(
    async (id: string) => {
      const orderToDelete = orders.find(o => o.id === id);
      if (orderToDelete) {
        if (orderToDelete.status === 'Validée') {
          await releaseStock(orderToDelete.items);
        }
        await supabase.from('order_items').delete().eq('order_id', id);
        await supabase.from('orders').delete().eq('id', id);
      }
    },
    [orders, releaseStock]
  );

  const validateOrder = useCallback(
    async (orderId: string) => {
      const order = orders.find(o => o.id === orderId);
      if (order && order.status === 'En attente') {
        const stockReserved = await reserveStock(order.items);
        if (stockReserved) {
          await updateOrderStatus(orderId, 'Validée');
          showNotification(`Commande ${orderId} validée.`, 'success');
        }
      }
    },
    [orders, reserveStock, updateOrderStatus, showNotification]
  );

  const devalidateOrder = useCallback(
    async (orderId: string) => {
      const order = orders.find(o => o.id === orderId);
      if (order && order.status === 'Validée') {
        await releaseStock(order.items);
        await updateOrderStatus(orderId, 'En attente');
        showNotification(`Commande ${orderId} dévalidée.`, 'info');
      }
    },
    [orders, releaseStock, updateOrderStatus, showNotification]
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      const order = orders.find(o => o.id === orderId);
      if (
        order &&
        (order.status === 'Validée' || order.status === 'En attente')
      ) {
        if (order.status === 'Validée') {
          await releaseStock(order.items);
        }
        await updateOrderStatus(orderId, 'Annulée');
      }
    },
    [orders, releaseStock, updateOrderStatus]
  );

  const linkDeliveryNote = useCallback(
    async (orderId: string, deliveryNoteId: string) => {
      await updateOrderStatus(orderId, 'Livré', {
        delivery_note_id: deliveryNoteId,
      });
    },
    [updateOrderStatus]
  );

  const unlinkDeliveryNote = useCallback(
    async (orderId: string) => {
      await updateOrderStatus(orderId, 'Validée', { delivery_note_id: null });
    },
    [updateOrderStatus]
  );

  const linkInvoice = useCallback(
    async (orderId: string, invoiceId: string) => {
      await updateOrderStatus(orderId, 'Facturé', { invoice_id: invoiceId });
    },
    [updateOrderStatus]
  );

  const unlinkInvoice = useCallback(
    async (orderIds: string[]) => {
      for (const orderId of orderIds) {
        await updateOrderStatus(orderId, 'Livré', { invoice_id: null });
      }
    },
    [updateOrderStatus]
  );

  const linkCreditNote = useCallback(
    async (orderId: string, creditNoteId: string) => {
      await updateOrderStatus(orderId, 'Facturé', {
        credit_note_id: creditNoteId,
      });
    },
    [updateOrderStatus]
  );

  const unlinkCreditNote = useCallback(
    async (orderId: string) => {
      await updateOrderStatus(orderId, 'Facturé', { credit_note_id: null });
    },
    [updateOrderStatus]
  );

  // Fallback robuste: delete-all + insert-all pour éviter les conflits d'upsert
  const updateOrder = useCallback(
    async (updatedOrder: Order) => {
      try {
        // Prepare order note for database
        const orderNoteJson = updatedOrder.orderNote
          ? JSON.stringify(updatedOrder.orderNote)
          : null;

        const { error: orderErr } = await supabase
          .from('orders')
          .update({
            client_id: updatedOrder.client.id,
            subtotal: updatedOrder.subtotal,
            tax_total: updatedOrder.taxTotal,
            total: updatedOrder.total,
            global_discount: updatedOrder.globalDiscount ?? 0,
            order_note: orderNoteJson,
          })
          .eq('id', updatedOrder.id);

        if (orderErr) {
          console.error('Order update error:', orderErr);
          showNotification('Erreur mise à jour commande (entête).', 'error');
          return;
        }

        const { error: deleteErr } = await supabase
          .from('order_items')
          .delete()
          .eq('order_id', updatedOrder.id);

        if (deleteErr) {
          console.error('Items delete error:', deleteErr);
          showNotification('Erreur suppression articles existants.', 'error');
          return;
        }

        const itemsToInsert = updatedOrder.items.map(i => ({
          order_id: updatedOrder.id,
          product_id: i.id,
          quantity: i.quantity,
          discount: i.discount || 0,
          price_at_order: i.price,
          tax_rate_at_order: i.taxRate,
          tax_name_at_order: i.taxName || 'TVA',
        }));

        if (itemsToInsert.length > 0) {
          const { error: insertErr } = await supabase
            .from('order_items')
            .insert(itemsToInsert);
          if (insertErr) {
            console.error('Items insert error:', insertErr);
            showNotification('Erreur insertion nouveaux articles.', 'error');
            return;
          }
        }

        showNotification(`Commande ${updatedOrder.id} mise à jour.`, 'success');
        await fetchOrders();
      } catch (e) {
        console.error('Unexpected error:', e);
        showNotification('Erreur inattendue lors de la mise à jour.', 'error');
      }
    },
    [fetchOrders, showNotification]
  );

  // ✅ Memoized provider value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      orders,
      loading,
      addOrder,
      getOrderById,
      updateOrder,
      deleteOrder,
      validateOrder,
      devalidateOrder,
      cancelOrder,
      linkDeliveryNote,
      linkInvoice,
      linkCreditNote,
      unlinkDeliveryNote,
      unlinkInvoice,
      unlinkCreditNote,
    }),
    [
      orders,
      loading,
      addOrder,
      getOrderById,
      updateOrder,
      deleteOrder,
      validateOrder,
      devalidateOrder,
      cancelOrder,
      linkDeliveryNote,
      linkInvoice,
      linkCreditNote,
      unlinkDeliveryNote,
      unlinkInvoice,
      unlinkCreditNote,
    ]
  );

  return (
    <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
  );
};

export const useOrders = (): OrderContextType => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
