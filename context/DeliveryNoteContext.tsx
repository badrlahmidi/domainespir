import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useCallback,
} from 'react';
import type { DeliveryNote, Order } from '@/types';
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

const DeliveryNoteContext = createContext<DeliveryNoteContextType | undefined>(
  undefined
);

/** Ligne delivery_notes depuis Supabase (avec client) */
interface DeliveryNoteDbRow {
  id?: string;
  order_id?: string;
  date?: string;
  subtotal?: number;
  tax_total?: number;
  total?: number;
  status?: string;
  invoice_id?: string;
  client?: Record<string, unknown> & {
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
  };
}

export const DeliveryNoteProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNote[]>([]);
  const { fulfillSale } = useProducts();
  const { linkDeliveryNote, unlinkDeliveryNote, orders } = useOrders();
  const { addAdjustment } = useStock();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  const fetchDeliveryNotes = useCallback(async () => {
    if (!currentUser) return;

    const { data, error } = await supabase
      .from('delivery_notes')
      .select(`*, client:clients(*)`)
      .order('date', { ascending: false });
    if (error) {
      console.error('Erreur de chargement des BL:', error.message);
      showNotification('Erreur de chargement des bons de livraison.', 'error');
    } else if (data) {
      const ordersMap = new Map(orders.map(o => [o.id, o]));
      const formattedData: DeliveryNote[] = data
        .map((dn: DeliveryNoteDbRow) => {
          const c = dn.client;
          if (!c) return null as unknown as DeliveryNote;
          return {
            id: dn.id,
            orderId: dn.order_id,
            date: dn.date,
            // MAPPING COMPLET CLIENT DB -> APP
            client: {
              id: c.id,
              creationDate: c.creation_date,
              updatedAt: c.updated_at || undefined,
              originVisitId: c.origin_visit_id || undefined,

              pvName: c.pv_name,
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
              selectedPack: c.selected_pack || undefined,

              notes: c.notes || undefined,
              latitude: c.latitude || undefined,
              longitude: c.longitude || undefined,
            },
            subtotal: dn.subtotal,
            taxTotal: dn.tax_total,
            total: dn.total,
            status: dn.status,
            invoiceId: dn.invoice_id,
            // Les articles sont récupérés depuis la commande correspondante
            items: ordersMap.get(dn.order_id!)?.items || [],
          };
        })
        .filter((dn): dn is DeliveryNote => dn != null);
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
        reason: `Vente - Commande ${order.id}`,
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

    const { error } = await supabase
      .from('delivery_notes')
      .insert(newDeliveryNoteData);

    if (error) {
      showNotification(
        'Erreur lors de la création du bon de livraison.',
        'error'
      );
      return;
    }

    updateSettings({
      ...settings,
      deliveryNote: {
        ...settings.deliveryNote,
        counter: settings.deliveryNote.counter + 1,
      },
    });
    showNotification(
      `Bon de livraison ${newDeliveryNoteData.id} généré.`,
      'success'
    );
    await linkDeliveryNote(String(order.id), newDeliveryNoteData.id);
  };

  const deleteDeliveryNote = async (deliveryNote: DeliveryNote) => {
    // NOTE: La logique de "unfulfillSale" n'existe pas dans ProductContext, nous allons la commenter
    // await unfulfillSale(deliveryNote.items);
    showNotification(
      "La logique pour réintégrer le stock lors de la suppression d'un BL n'est pas implémentée.",
      'info'
    );

    const { error } = await supabase
      .from('delivery_notes')
      .delete()
      .eq('id', deliveryNote.id);
    if (error) {
      showNotification(
        'Erreur lors de la suppression du bon de livraison.',
        'error'
      );
    } else {
      await unlinkDeliveryNote(String(deliveryNote.orderId));
      showNotification('Bon de livraison supprimé.', 'success');
    }
  };

  const getDeliveryNoteById = (id: string) => {
    const ordersMap = new Map(orders.map(o => [o.id, o]));
    const dn = deliveryNotes.find(dn => dn.id === id);
    if (dn) {
      return {
        ...dn,
        items: ordersMap.get(dn.orderId)?.items || [],
      };
    }
    return undefined;
  };

  return (
    <DeliveryNoteContext.Provider
      value={{
        deliveryNotes,
        addDeliveryNoteFromOrder,
        getDeliveryNoteById,
        deleteDeliveryNote,
      }}
    >
      {children}
    </DeliveryNoteContext.Provider>
  );
};

export const useDeliveryNotes = (): DeliveryNoteContextType => {
  const context = useContext(DeliveryNoteContext);
  if (context === undefined) {
    throw new Error(
      'useDeliveryNotes must be used within a DeliveryNoteProvider'
    );
  }
  return context;
};
