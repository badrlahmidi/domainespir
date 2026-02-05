import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from 'react';
import type { CreditNote, Order, CartItem } from '@/types';
import { useOrders } from './OrderContext';
import { useStock } from './StockContext';
import { useSettings } from './SettingsContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

interface CreditNoteContextType {
  creditNotes: CreditNote[];
  addCreditNote: (
    order: Order,
    itemsToReturn: CartItem[],
    reason: string,
    restock: boolean
  ) => Promise<void>;
  getCreditNoteById: (id: string) => CreditNote | undefined;
  deleteCreditNote: (id: string, orderId: string) => Promise<void>;
  updateCreditNote: (id: string, updates: Partial<CreditNote>) => Promise<void>;
}

const CreditNoteContext = createContext<CreditNoteContextType | undefined>(
  undefined
);

/** Ligne credit_notes depuis Supabase (avec client) */
interface CreditNoteClientRow {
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

interface CreditNoteDbRow {
  id?: string;
  order_id?: string;
  date?: string;
  subtotal?: number;
  tax_total?: number;
  total?: number;
  reason?: string;
  status?: string;
  items?: unknown[];
  client?: CreditNoteClientRow;
}

const mapDbCreditNoteToApp = (cn: CreditNoteDbRow): CreditNote => {
  const c = cn.client;
  if (!c) throw new Error('Credit note sans client');
  return {
    id: cn.id!,
    orderId: cn.order_id,
    date: cn.date!,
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
    items: (cn.items || []) as CreditNote['items'],
    subtotal: cn.subtotal ?? 0,
    taxTotal: cn.tax_total ?? 0,
    total: cn.total ?? 0,
    reason: cn.reason,
    status: cn.status as CreditNote['status'],
  };
};

export const CreditNoteProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [creditNotes, setCreditNotes] = useState<CreditNote[]>([]);
  const { linkCreditNote, unlinkCreditNote } = useOrders();
  const { addAdjustment } = useStock();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchCreditNotes = async () => {
      const { data, error } = await supabase
        .from('credit_notes')
        .select(`*, client:clients(*)`)
        .order('date', { ascending: false });
      if (error) {
        console.error('Error fetching credit notes:', error.message);
        showNotification('Erreur lors du chargement des avoirs.', 'error');
      } else if (data) {
        setCreditNotes(data.map(mapDbCreditNoteToApp));
      }
    };
    if (currentUser) {
      fetchCreditNotes();
    } else {
      setCreditNotes([]);
    }
  }, [currentUser, showNotification]);

  const getCreditNoteById = (id: string) => {
    return creditNotes.find(cn => cn.id === id);
  };

  const addCreditNote = async (
    order: Order,
    itemsToReturn: CartItem[],
    reason: string,
    restock: boolean
  ) => {
    if (restock) {
      for (const item of itemsToReturn) {
        await addAdjustment({
          productId: item.id,
          quantity: item.quantity,
          type: 'Ajout',
          reason: `Retour Avoir - Commande ${order.id}`,
        });
      }
    }

    const { subtotal, taxTotal, total } = itemsToReturn.reduce(
      (acc, item) => {
        const itemSubtotal =
          item.price * item.quantity * (1 - item.discount / 100);
        const itemTax = itemSubtotal * (item.taxRate / 100);
        acc.subtotal += itemSubtotal;
        acc.taxTotal += itemTax;
        acc.total += itemSubtotal + itemTax;
        return acc;
      },
      { subtotal: 0, taxTotal: 0, total: 0 }
    );

    const newCreditNoteId = `${settings.creditNote.prefix}${String(settings.creditNote.counter).padStart(4, '0')}`;
    const newCreditNoteData = {
      id: newCreditNoteId,
      order_id: order.id,
      date: new Date().toISOString().split('T')[0],
      client_id: order.client.id,
      subtotal,
      tax_total: taxTotal,
      total,
      reason,
      items: itemsToReturn as unknown,
      status: 'Ouvert' as const,
    };

    const { data, error } = await supabase
      .from('credit_notes')
      .insert(newCreditNoteData)
      .select(`*, client:clients(*)`)
      .single();

    if (error) {
      showNotification("Erreur lors de la création de l'avoir.", 'error');
      console.error(error);
      return;
    }

    const fullCreditNote = mapDbCreditNoteToApp(data);
    setCreditNotes(prev => [fullCreditNote, ...prev]);

    updateSettings({
      ...settings,
      creditNote: {
        ...settings.creditNote,
        counter: settings.creditNote.counter + 1,
      },
    });

    showNotification(`Avoir ${newCreditNoteId} créé.`, 'success');
    await linkCreditNote(String(order.id), newCreditNoteId);
  };

  const deleteCreditNote = async (id: string, orderId: string) => {
    const { error } = await supabase.from('credit_notes').delete().eq('id', id);
    if (error) {
      showNotification("Erreur lors de la suppression de l'avoir.", 'error');
    } else {
      setCreditNotes(prev => prev.filter(cn => cn.id !== id));
      await unlinkCreditNote(orderId);
      showNotification('Avoir supprimé avec succès.', 'success');
    }
  };

  const updateCreditNote = async (id: string, updates: Partial<CreditNote>) => {
    const dbPayload: Record<string, unknown> = {
      numero_avoir:
        updates.numero_avoir ??
        (updates.id != null ? String(updates.id) : undefined),
      date_emission: updates.date_emission ?? updates.date,
      client_id: updates.client_id,
      client_name: updates.client_name ?? updates.client?.pvName,
      motif: updates.motif ?? updates.reason,
      montant_total: updates.montant_total ?? updates.total,
      statut: updates.statut ?? updates.status,
    };
    const cleanPayload = Object.fromEntries(
      Object.entries(dbPayload).filter(([, v]) => v !== undefined)
    );
    const { error } = await supabase
      .from('credit_notes')
      .update(cleanPayload)
      .eq('id', id);

    if (error) {
      showNotification("Erreur lors de la mise à jour de l'avoir.", 'error');
      throw error;
    } else {
      // Update local state
      setCreditNotes(prev =>
        prev.map(cn => (cn.id === id ? { ...cn, ...updates } : cn))
      );
      showNotification('Avoir mis à jour avec succès.', 'success');
    }
  };

  return (
    <CreditNoteContext.Provider
      value={{
        creditNotes,
        addCreditNote,
        getCreditNoteById,
        deleteCreditNote,
        updateCreditNote,
      }}
    >
      {children}
    </CreditNoteContext.Provider>
  );
};

export const useCreditNotes = (): CreditNoteContextType => {
  const context = useContext(CreditNoteContext);
  if (context === undefined) {
    throw new Error('useCreditNotes must be used within a CreditNoteProvider');
  }
  return context;
};

// Alias for singular naming convention
export const useCreditNote = useCreditNotes;
