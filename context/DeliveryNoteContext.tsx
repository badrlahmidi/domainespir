import React, { createContext, useState, useContext, ReactNode, useEffect, useMemo } from 'react';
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

 useEffect(() => {
    const fetchDeliveryNotes = async () => {
        const { data, error } = await supabase.from('delivery_notes').select(`*, client:clients(*)`).order('date', {ascending: false});
        if(error){
            console.error(error.message);
        } else {
            const formattedData: DeliveryNote[] = data.map((dn: any) => ({
                id: dn.id,
                orderId: dn.order_id,
                date: dn.date,
                client: {
                    ...dn.client,
                    contactPerson: dn.client.contact_person,
                    creationDate: dn.client.creation_date,
                },
                subtotal: dn.subtotal,
                taxTotal: dn.tax_total,
                total: dn.total,
                status: dn.status,
                invoiceId: dn.invoice_id,
                items: ordersMap.get(dn.order_id)?.items || []
            }))
            setDeliveryNotes(formattedData);
        }
    }
    if (currentUser && orders.length > 0) {
        fetchDeliveryNotes();
    } else if (!currentUser) {
        // ✅ CORRECTION : Vide l'état lorsque l'utilisateur se déconnecte
        setDeliveryNotes([]);
    }
 }, [currentUser, orders, ordersMap]);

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

    const { error } = await supabase.from('delivery_notes').insert(newDeliveryNoteData).select().single();
    
    if (error) {
        showNotification("Erreur lors de la création du bon de livraison.", 'error');
        // TODO: Rollback stock changes
        return;
    }

    const fullNote: DeliveryNote = { 
        id: newDeliveryNoteData.id,
        orderId: newDeliveryNoteData.order_id,
        date: newDeliveryNoteData.date,
        subtotal: newDeliveryNoteData.subtotal,
        taxTotal: newDeliveryNoteData.tax_total,
        total: newDeliveryNoteData.total,
        status: newDeliveryNoteData.status,
        items: order.items, 
        client: order.client 
    };
    setDeliveryNotes(prev => [fullNote, ...prev]);

    updateSettings({
      ...settings,
      deliveryNote: { ...settings.deliveryNote, counter: settings.deliveryNote.counter + 1 },
    });
    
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