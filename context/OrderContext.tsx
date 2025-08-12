import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { Order, CartItem, Client, OrderStatus } from '../types';
import { useProducts } from './ProductContext';
import { useSettings } from './SettingsContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

interface OrderContextType {
  orders: Order[];
  loading: boolean;
  addOrder: (cart: CartItem[], client: Client, subtotal: number, taxTotal: number, total: number, salesperson: string) => Promise<void>;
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

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { reserveStock, releaseStock } = useProducts();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  // Helper pour mapper les données de la DB au format de l'application
  const mapPayloadToOrder = async (payload: any): Promise<Order | null> => {
      const { data: clientData, error: clientError } = await supabase.from('clients').select('*').eq('id', payload.client_id).single();
      const { data: itemsData, error: itemsError } = await supabase.from('order_items').select('*, product:products(*)').eq('order_id', payload.id);

      if (clientError || itemsError) {
          console.error("Erreur lors de la récupération des détails pour la commande temps réel:", clientError || itemsError);
          return null;
      }

      return {
          id: payload.id,
          date: payload.date,
          client: {
              ...clientData,
              contactPerson: clientData.contact_person,
              creationDate: clientData.creation_date,
          },
          subtotal: payload.subtotal,
          taxTotal: payload.tax_total,
          total: payload.total,
          salesperson: payload.salesperson,
          status: payload.status,
          deliveryNoteId: payload.delivery_note_id,
          invoiceId: payload.invoice_id,
          creditNoteId: payload.credit_note_id,
          items: itemsData.map((oi: any) => ({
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
  }

  // Écoute des changements en temps réel
  useEffect(() => {
    if (!currentUser) return;

    const channel = supabase.channel('public:orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, async (payload) => {
        console.log('Changement détecté sur les commandes!', payload);

        if (payload.eventType === 'INSERT') {
            const newOrder = await mapPayloadToOrder(payload.new);
            if (newOrder) {
                // ✅ CORRECTION : Vérifie si la commande n'existe pas déjà avant de l'ajouter
                // pour éviter les doublons si l'utilisateur qui l'a créée est sur la page.
                setOrders(currentOrders => {
                    if (currentOrders.some(o => o.id === newOrder.id)) {
                        return currentOrders;
                    }
                    return [newOrder, ...currentOrders];
                });
            }
        } else if (payload.eventType === 'UPDATE') {
            const updatedOrder = await mapPayloadToOrder(payload.new);
             if (updatedOrder) {
                setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
            }
        } else if (payload.eventType === 'DELETE') {
             setOrders(prev => prev.filter(order => order.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser]);

  // Fetch initial des commandes
  useEffect(() => {
    const fetchOrders = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('orders')
            .select(`*, client:clients(*), order_items(*, product:products(*))`);

        if (error) {
            console.error("Error fetching orders:", error.message);
            showNotification("Erreur de chargement des commandes.", 'error');
        } else {
            const mappedOrders: Order[] = await Promise.all(data.map(o => mapPayloadToOrder(o)));
            setOrders(mappedOrders.filter((o): o is Order => o !== null));
        }
        setLoading(false);
    };
    if (currentUser) {
      fetchOrders();
    } else {
      setOrders([]);
      setLoading(false);
    }
  }, [currentUser, showNotification]);

  const addOrder = async (cart: CartItem[], client: Client, subtotal: number, taxTotal: number, total: number, salesperson: string) => {
    const newOrderId = `${settings.order.prefix}${String(settings.order.counter).padStart(4, '0')}`;
    
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({ id: newOrderId, date: new Date().toISOString().split('T')[0], client_id: client.id, subtotal, tax_total: taxTotal, total, salesperson, status: 'En attente' })
      .select().single();

    if (orderError) {
      showNotification("Erreur lors de la création de la commande.", 'error');
      console.error(orderError.message);
      return;
    }
    
    const orderItems = cart.map(item => ({ order_id: newOrderId, product_id: item.id, quantity: item.quantity, discount: item.discount, price_at_order: item.price, tax_rate_at_order: item.taxRate, tax_name_at_order: item.taxName }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);

    if (itemsError) {
        showNotification("Erreur lors de l'ajout des articles.", 'error');
        console.error(itemsError.message);
        await supabase.from('orders').delete().eq('id', newOrderId);
        return;
    }
    
    // ✅ CORRECTION : Mise à jour locale "optimiste" pour le créateur de la commande
    const newOrder: Order = {
        id: orderData.id, date: orderData.date, client: client, subtotal: orderData.subtotal, taxTotal: orderData.tax_total, total: orderData.total,
        salesperson: orderData.salesperson, status: orderData.status as OrderStatus, items: cart,
    };
    setOrders(prevOrders => [newOrder, ...prevOrders]);
    
    updateSettings({ ...settings, order: { ...settings.order, counter: settings.order.counter + 1 } });
    showNotification(`Commande ${newOrderId} créée avec succès!`, 'success');
  };

  const getOrderById = (id: string) => {
    return orders.find(order => order.id === id);
  };
  
  const updateOrderStatus = async (orderId: string, status: OrderStatus, extra: object = {}) => {
    const { error } = await supabase.from('orders').update({ status, ...extra }).eq('id', orderId);
    if (error) {
        showNotification(`Erreur lors de la mise à jour du statut.`, 'error');
    }
  };

  const deleteOrder = async (id: string) => {
    const orderToDelete = orders.find(o => o.id === id);
    if(orderToDelete) {
        if(orderToDelete.status === 'Validée') {
            await releaseStock(orderToDelete.items);
        }
        const { error } = await supabase.from('orders').delete().eq('id', id);
        if (error) {
            showNotification("Erreur: La commande ne peut pas être supprimée.", 'error');
        } else {
            showNotification(`Commande "${id}" supprimée.`, 'success');
        }
    }
  };
  
  const validateOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if(order && order.status === 'En attente') {
        const stockReserved = await reserveStock(order.items);
        if(stockReserved) {
            await updateOrderStatus(orderId, 'Validée');
            showNotification(`Commande ${orderId} validée. Stock réservé.`, 'success');
        }
    }
  };

  const devalidateOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order && order.status === 'Validée') {
        await releaseStock(order.items);
        await updateOrderStatus(orderId, 'En attente');
        showNotification(`Commande ${orderId} dévalidée. Stock libéré.`, 'info');
    } else {
        showNotification(`Impossible de dévalider la commande ${orderId}.`, 'error');
    }
  };

  const cancelOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if(order && (order.status === 'Validée' || order.status === 'En attente')) {
        if(order.status === 'Validée'){
            await releaseStock(order.items);
        }
        await updateOrderStatus(orderId, 'Annulée');
        showNotification(`Commande ${orderId} annulée.`, 'info');
    }
  };
  
  const linkDeliveryNote = async (orderId: string, deliveryNoteId: string) => {
    await updateOrderStatus(orderId, 'Livré', { delivery_note_id: deliveryNoteId });
  };
  
  const linkInvoice = async (orderId: string, invoiceId: string) => {
     await updateOrderStatus(orderId, 'Facturé', { invoice_id: invoiceId });
  }

  const linkCreditNote = async (orderId: string, creditNoteId: string) => {
    await updateOrderStatus(orderId, 'Facturé', { credit_note_id: creditNoteId });
  }
  
  const updateOrder = async (updatedOrder: Order) => {
    showNotification(`La mise à jour de commande n'est pas complètement implémentée avec la base de données.`, 'info');
  };

  return (
    <OrderContext.Provider value={{ orders, loading, addOrder, getOrderById, updateOrder, deleteOrder, validateOrder, devalidateOrder, cancelOrder, linkDeliveryNote, linkInvoice, linkCreditNote }}>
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