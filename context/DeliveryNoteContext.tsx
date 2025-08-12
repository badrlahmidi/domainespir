import React, { createContext, useState, useContext, ReactNode, useEffect, useMemo, useCallback } from 'react';
import type { DeliveryNote, Order } from '../types';
import { useProducts } from './ProductContext';
import { useOrders } from './OrderContext';
import { useStock } from './StockContext';
import { useSettings } from './SettingsContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

interface DeliveryNoteContextType {
  deliveryNotes: DeliveryNote[];
  addDeliveryNoteFromOrder: (order: Order) => Promise<void>;
  getDeliveryNoteById: (id: string) => DeliveryNote | undefined;
}

const DeliveryNoteContext = createContext<DeliveryNoteContextType | undefined>(undefined);

export const DeliveryNoteProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNote[]>([]);
  const { fulfillSale } = useProducts();
  const { orders, linkDeliveryNote } = useOrders();
  const { addAdjustment } = useStock();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();
  
  const ordersMap = useMemo(() => new Map(orders.map(o => [o.id, o])), [orders]);

  // ✅ CORRECTION : Une fonction unique pour charger les BL, triés par date décroissante
  const fetchDeliveryNotes = useCallback(async () => {
    if (!currentUser || orders.length === 0) return;
    
    const { data, error } = await supabase.from('delivery_notes').select(`*, client:clients(*)`).order('date', { ascending: false });
    if (error) {
        console.error(error.message);
    } else {
        const formattedData: DeliveryNote[] = data.map((dn: any) => ({
            id: dn.id,
            orderId: dn.order_id,
            date: dn.date,
            client: { ...dn.client, contactPerson: dn.client.contact_person, creationDate: dn.client.creation_date },
            subtotal: dn.subtotal,
            taxTotal: dn.tax_total,
            total: dn.total,
            status: dn.status,
            invoiceId: dn.invoice_id,
            items: ordersMap.get(dn.order_id)?.items || []
        }));
        setDeliveryNotes(formattedData);
    }
  }, [currentUser, ordersMap, orders.length]);


  // ✅ CORRECTION : Le hook qui écoute les changements en temps réel sur les BL
  useEffect(() => {
    if (!currentUser) return;
    const channel = supabase.channel('public:delivery_notes', { config: { broadcast: { self: true } } })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'delivery_notes' }, 
        (payload) => {
            console.log('Changement temps réel détecté sur les BL, rechargement...', payload);
            fetchDeliveryNotes();
        }
      ).subscribe();
      
    return () => { supabase.removeChannel(channel); };
  }, [currentUser, fetchDeliveryNotes]);


  // Le hook pour le chargement initial
  useEffect(() => {
    if (currentUser && orders.length > 0) {
        fetchDeliveryNotes();
    } else if (!currentUser) {
        setDeliveryNotes([]);
    }
  }, [currentUser, orders.length, fetchDeliveryNotes]);


  const addDeliveryNoteFromOrder = async (order: Order) => {
    await fulfillSale(order.items);
    
    order.items.forEach(item => {
        addAdjustment({
            productId: item.id,
            quantity: item.quantity,
            type: 'Retrait',
            reason: `Vente - Commande ${order.id}`
        });
    });

    const newDeliveryNoteId = `${settings.deliveryNote.prefix}${String(settings.deliveryNote.counter).padStart(4, '0')}`;
    const newDeliveryNoteData = {
      id: newDeliveryNoteId,
      order_id: order.id,
      date: new Date().toISOString().split('T')[0],
      client_id: order.client.id,
      subtotal: order.subtotal,
      tax_total: order.taxTotal,
      total: order.total,
      status: 'En préparation' as const,
    };

    const { error } = await supabase.from('delivery_notes').insert(newDeliveryNoteData);
    
    if (error) {
        showNotification("Erreur lors de la création du bon de livraison.", 'error');
        return;
    }
    
    updateSettings({ ...settings, deliveryNote: { ...settings.deliveryNote, counter: settings.deliveryNote.counter + 1 } });
    showNotification(`Bon de livraison ${newDeliveryNoteData.id} généré.`, 'success');
    await linkDeliveryNote(order.id, newDeliveryNoteData.id);
  };

  const getDeliveryNoteById = (id: string) => {
    return deliveryNotes.find(dn => dn.id === id);
  }

  return (
    <DeliveryNoteContext.Provider value={{ deliveryNotes, addDeliveryNoteFromOrder, getDeliveryNoteById }}>
      {children}
    </DeliveryNoteContext.Provider>
  );
};

export const useDeliveryNotes = (): DeliveryNoteContextType => {
  const context = useContext(DeliveryNoteContext);
  if (context === undefined) {
    throw new Error('useDeliveryNotes must be used within a DeliveryNoteProvider');
  }
  return context;
};