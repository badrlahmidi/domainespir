import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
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
  deleteDeliveryNote: (deliveryNote: DeliveryNote) => Promise<void>;
}

const DeliveryNoteContext = createContext<DeliveryNoteContextType | undefined>(undefined);

export const DeliveryNoteProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNote[]>([]);
  const { fulfillSale } = useProducts();
  const { linkDeliveryNote, unlinkDeliveryNote, orders } = useOrders();
  const { addAdjustment } = useStock();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  const fetchDeliveryNotes = useCallback(async () => {
    if (!currentUser) return;
    
    const { data, error } = await supabase.from('delivery_notes').select(`*, client:clients(*)`).order('date', { ascending: false });
    if (error) {
        console.error("Erreur de chargement des BL:", error.message);
        showNotification("Erreur de chargement des bons de livraison.", "error");
    } else if (data) {
        const ordersMap = new Map(orders.map(o => [o.id, o]));
        const formattedData: DeliveryNote[] = data.map((dn: any) => ({
            id: dn.id,
            orderId: dn.order_id,
            date: dn.date,
            // MAPPING COMPLET CLIENT DB -> APP
            client: {
                id: dn.client.id,
                creationDate: dn.client.creation_date,
                updatedAt: dn.client.updated_at || undefined,
                originVisitId: dn.client.origin_visit_id || undefined,

                pvName: dn.client.pv_name,
                pvType: dn.client.pv_type,
                pvStatus: dn.client.pv_status,
                pvAddress: dn.client.pv_address || undefined,
                pvQuarter: dn.client.pv_quarter || undefined,
                city: dn.client.city || undefined,
                phone: dn.client.phone || undefined,

                managerName: dn.client.manager_name || undefined,
                managerPhone: dn.client.manager_phone || undefined,

                buyerName: dn.client.buyer_name || undefined,
                buyerFunction: dn.client.buyer_function || undefined,
                buyerAvailability: dn.client.buyer_availability || undefined,
                buyerPresent: dn.client.buyer_present || false,

                dealerName: dn.client.dealer_name || undefined,
                dealerPhone: dn.client.dealer_phone || undefined,
                dealerInfluence: dn.client.dealer_influence || undefined,
                dealerMotivation: dn.client.dealer_motivation || undefined,
                dealerHasContract: dn.client.dealer_has_contract || false,
                dealerSchedule: dn.client.dealer_schedule || [],

                currentStock: dn.client.current_stock,
                photoTaken: dn.client.photo_taken || false,
                activationType: dn.client.activation_type || undefined,
                wholesalerName: dn.client.wholesaler_name || undefined,
                selectedPack: dn.client.selected_pack || undefined,

                notes: dn.client.notes || undefined,
                latitude: dn.client.latitude || undefined,
                longitude: dn.client.longitude || undefined,
            },
            subtotal: dn.subtotal,
            taxTotal: dn.tax_total,
            total: dn.total,
            status: dn.status,
            invoiceId: dn.invoice_id,
            // Les articles sont récupérés depuis la commande correspondante
            items: ordersMap.get(dn.order_id)?.items || []
        }));
        setDeliveryNotes(formattedData);
    }
  }, [currentUser, showNotification, orders]);

  useEffect(() => {
    if (currentUser) {
        fetchDeliveryNotes();
    } else {
        setDeliveryNotes([]);
    }
  }, [currentUser, orders, fetchDeliveryNotes]);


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

  const deleteDeliveryNote = async (deliveryNote: DeliveryNote) => {
      // NOTE: La logique de "unfulfillSale" n'existe pas dans ProductContext, nous allons la commenter
      // await unfulfillSale(deliveryNote.items);
      showNotification("La logique pour réintégrer le stock lors de la suppression d'un BL n'est pas implémentée.", "info");

      const { error } = await supabase.from('delivery_notes').delete().eq('id', deliveryNote.id);
      if (error) {
          showNotification("Erreur lors de la suppression du bon de livraison.", "error");
      } else {
          await unlinkDeliveryNote(deliveryNote.orderId);
          showNotification("Bon de livraison supprimé.", "success");
      }
  };

  const getDeliveryNoteById = (id: string) => {
    const ordersMap = new Map(orders.map(o => [o.id, o]));
    const dn = deliveryNotes.find(dn => dn.id === id);
    if (dn) {
        return {
            ...dn,
            items: ordersMap.get(dn.orderId)?.items || []
        };
    }
    return undefined;
  }

  return (
    <DeliveryNoteContext.Provider value={{ deliveryNotes, addDeliveryNoteFromOrder, getDeliveryNoteById, deleteDeliveryNote }}>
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