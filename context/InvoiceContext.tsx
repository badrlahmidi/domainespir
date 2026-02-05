import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import type {
  Invoice,
  Order,
  Payment,
  InvoiceStatus,
  CartItem,
  CreditNote,
} from '@/types';
import { useOrders } from './OrderContext';
import { useSettings } from './SettingsContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

interface InvoiceContextType {
  invoices: Invoice[];
  getInvoiceById: (id: string) => Invoice | undefined;
  addInvoiceFromOrder: (order: Order) => Promise<void>;
  addInvoiceFromOrders: (orders: Order[]) => Promise<void>;
  addPaymentToInvoice: (
    invoiceId: string,
    payment: Omit<Payment, 'id' | 'date'>
  ) => Promise<void>;
  deleteInvoice: (invoice: Invoice) => Promise<void>;
  deletePaymentFromInvoice: (
    invoiceId: string,
    paymentId: number
  ) => Promise<void>;
}

const InvoiceContext = createContext<InvoiceContextType | undefined>(undefined);

/** Ligne invoices depuis Supabase (avec client) */
interface InvoiceDbRow {
  id?: string;
  date?: string;
  due_date?: string;
  subtotal?: number;
  tax_total?: number;
  total?: number;
  status?: string;
  payments?: Payment[];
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

const mapDbInvoiceToApp = (
  inv: InvoiceDbRow,
  linkedOrders: Order[],
  firstDeliveryNoteId?: string
): Invoice => {
  if (!inv.client) throw new Error('Invoice sans client');
  const c = inv.client;
  const itemMap = new Map<string, CartItem>();
  linkedOrders.forEach(order => {
    order.items.forEach(item => {
      const itemKey = String(item.id);
      const existing = itemMap.get(itemKey);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        itemMap.set(itemKey, { ...item });
      }
    });
  });

  return {
    id: inv.id!,
    orderIds: linkedOrders.map(o => o.id),
    deliveryNoteId: firstDeliveryNoteId || linkedOrders[0]?.deliveryNoteId,
    date: inv.date!,
    dueDate: inv.due_date,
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
    items: Array.from(itemMap.values()),
    subtotal: inv.subtotal,
    taxTotal: inv.tax_total,
    total: inv.total,
    status: inv.status as Invoice['status'],
    payments: (inv.payments || []) as Payment[],
  };
};

export const InvoiceProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const { orders, linkInvoice, unlinkInvoice } = useOrders();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  const ordersMap = useMemo(
    () => new Map(orders.map(o => [o.id, o])),
    [orders]
  );

  const fetchInvoices = useCallback(async () => {
    const { data: invoicesData, error } = await supabase
      .from('invoices')
      .select(`*, client:clients(*)`)
      .order('date', { ascending: false });
    if (error) {
      console.error(error.message);
      return;
    }

    const { data: linksData, error: linksError } = await supabase
      .from('invoice_orders')
      .select('invoice_id, order_id');
    if (linksError) {
      console.error(linksError.message);
      return;
    }

    const linksByInvoiceId = linksData.reduce<Record<string, string[]>>(
      (acc, link) => {
        if (!acc[link.invoice_id]) acc[link.invoice_id] = [];
        acc[link.invoice_id].push(link.order_id);
        return acc;
      },
      {}
    );

    const formattedInvoices: Invoice[] = invoicesData.map(
      (inv: InvoiceDbRow) => {
        const linkedOrderIds = linksByInvoiceId[inv.id] || [];
        const linkedOrders = linkedOrderIds
          .map(oid => ordersMap.get(oid))
          .filter((o): o is Order => !!o);
        return mapDbInvoiceToApp(inv, linkedOrders);
      }
    );
    setInvoices(formattedInvoices);
  }, [ordersMap]);

  // FIX: useEffect toujours exécuté, logique conditionnelle DANS l'effect
  useEffect(() => {
    if (currentUser && orders.length > 0) {
      fetchInvoices();
    } else if (!currentUser) {
      setInvoices([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, orders.length]); // Dépendances minimales

  const getInvoiceById = useCallback(
    (id: string) => {
      return invoices.find(inv => inv.id === id);
    },
    [invoices]
  );

  const addInvoiceFromOrders = useCallback(
    async (ordersToInvoice: Order[]) => {
      if (ordersToInvoice.length === 0) return;

      const firstClient = ordersToInvoice[0].client;
      if (ordersToInvoice.some(o => o.client.id !== firstClient.id)) {
        showNotification(
          'Toutes les commandes doivent appartenir au même client pour être fusionnées.',
          'error'
        );
        return;
      }
      if (ordersToInvoice.some(o => o.status === 'Facturé')) {
        showNotification(
          'Une ou plusieurs commandes sont déjà facturées.',
          'error'
        );
        return;
      }

      // 1. Récupérer tous les avoirs liés aux commandes à facturer
      const orderIds = ordersToInvoice.map(o => o.id);
      const { data: creditNotesData } = await supabase
        .from('credit_notes')
        .select('items, subtotal, tax_total, total')
        .in('order_id', orderIds);

      // 2. Calculer le total des avoirs
      const creditNoteTotals = (creditNotesData || []).reduce(
        (acc, cn) => {
          acc.subtotal += cn.subtotal || 0;
          acc.taxTotal += cn.tax_total || 0;
          acc.total += cn.total || 0;
          return acc;
        },
        { subtotal: 0, taxTotal: 0, total: 0 }
      );

      // 3. Calculer les totaux de la commande originale
      const orderTotals = ordersToInvoice.reduce(
        (acc, order) => {
          acc.subtotal += order.subtotal;
          acc.taxTotal += order.taxTotal;
          acc.total += order.total;
          return acc;
        },
        { subtotal: 0, taxTotal: 0, total: 0 }
      );

      // 4. Calculer les totaux finaux pour la facture en soustrayant les avoirs
      const finalSubtotal = orderTotals.subtotal - creditNoteTotals.subtotal;
      const finalTaxTotal = orderTotals.taxTotal - creditNoteTotals.taxTotal;
      const finalTotal = orderTotals.total - creditNoteTotals.total;

      let firstDeliveryNoteId: string | undefined = undefined;
      ordersToInvoice.forEach(order => {
        if (!firstDeliveryNoteId && order.deliveryNoteId) {
          firstDeliveryNoteId = order.deliveryNoteId;
        }
      });

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30);

      const newInvoiceId = `${settings.invoice.prefix}${String(settings.invoice.counter).padStart(4, '0')}`;
      const newInvoiceData = {
        id: newInvoiceId,
        date: new Date().toISOString().split('T')[0],
        due_date: dueDate.toISOString().split('T')[0],
        client_id: firstClient.id,
        subtotal: finalSubtotal,
        tax_total: finalTaxTotal,
        total: finalTotal,
        status: 'Impayée' as InvoiceStatus,
        payments: [] as Payment[],
      };

      const { data: insertedInvoice, error } = await supabase
        .from('invoices')
        .insert(newInvoiceData)
        .select(`*, client:clients(*)`)
        .single();

      if (error) {
        showNotification('Erreur lors de la création de la facture.', 'error');
        return;
      }

      const invoiceOrdersLinks = ordersToInvoice.map(o => ({
        invoice_id: newInvoiceId,
        order_id: o.id,
      }));
      const { error: linkError } = await supabase
        .from('invoice_orders')
        .insert(invoiceOrdersLinks);

      if (linkError) {
        showNotification(
          'Facture créée, mais erreur de liaison avec les commandes.',
          'error'
        );
      }

      const fullInvoice = mapDbInvoiceToApp(
        insertedInvoice,
        ordersToInvoice,
        firstDeliveryNoteId
      );

      setInvoices(prev => [fullInvoice, ...prev]);
      updateSettings({
        ...settings,
        invoice: { ...settings.invoice, counter: settings.invoice.counter + 1 },
      });

      for (const order of ordersToInvoice) {
        await linkInvoice(String(order.id), newInvoiceId);
      }
      showNotification(`Facture ${newInvoiceId} créée avec succès.`, 'success');
    },
    [settings, updateSettings, linkInvoice, showNotification]
  );

  const addInvoiceFromOrder = useCallback(
    async (order: Order) => {
      await addInvoiceFromOrders([order]);
    },
    [addInvoiceFromOrders]
  );

  const addPaymentToInvoice = useCallback(
    async (invoiceId: string, paymentData: Omit<Payment, 'id' | 'date'>) => {
      const invoice = invoices.find(inv => inv.id === invoiceId);
      if (!invoice) return;

      const newPayment: Payment = {
        id: Date.now(),
        date: new Date().toLocaleString('fr-FR'),
        ...paymentData,
      };

      const updatedPayments = [...invoice.payments, newPayment];
      const totalPaid = updatedPayments.reduce((acc, p) => acc + p.amount, 0);

      let newStatus: InvoiceStatus = 'Impayée';
      if (totalPaid >= invoice.total) newStatus = 'Payée';
      else if (totalPaid > 0) newStatus = 'Payée partiellement';

      const { error } = await supabase
        .from('invoices')
        .update({ payments: updatedPayments as Payment[], status: newStatus })
        .eq('id', invoiceId);

      if (error) {
        showNotification(
          "Erreur lors de l'enregistrement du paiement.",
          'error'
        );
      } else {
        setInvoices(prev =>
          prev.map(inv =>
            inv.id === invoiceId
              ? { ...inv, payments: updatedPayments, status: newStatus }
              : inv
          )
        );
        showNotification(
          `Paiement de ${paymentData.amount.toFixed(2)} MAD enregistré.`,
          'success'
        );
      }
    },
    [invoices, showNotification]
  );

  const deleteInvoice = useCallback(
    async (invoice: Invoice) => {
      if (invoice.payments && invoice.payments.length > 0) {
        showNotification(
          'Impossible de supprimer une facture avec des paiements enregistrés.',
          'error'
        );
        return;
      }

      const { error } = await supabase
        .from('invoices')
        .delete()
        .eq('id', invoice.id);
      if (error) {
        showNotification(
          'Erreur lors de la suppression de la facture.',
          'error'
        );
      } else {
        await unlinkInvoice(invoice.orderIds.map(String));
        showNotification('Facture supprimée.', 'success');
        fetchInvoices();
      }
    },
    [unlinkInvoice, fetchInvoices, showNotification]
  );

  const deletePaymentFromInvoice = useCallback(
    async (invoiceId: string, paymentId: number) => {
      const invoice = invoices.find(inv => inv.id === invoiceId);
      if (!invoice) return;

      const updatedPayments = invoice.payments.filter(p => p.id !== paymentId);
      const totalPaid = updatedPayments.reduce((acc, p) => acc + p.amount, 0);

      let newStatus: InvoiceStatus = 'Impayée';
      if (totalPaid >= invoice.total) newStatus = 'Payée';
      else if (totalPaid > 0) newStatus = 'Payée partiellement';

      const { error } = await supabase
        .from('invoices')
        .update({ payments: updatedPayments as Payment[], status: newStatus })
        .eq('id', invoiceId);

      if (error) {
        showNotification('Erreur lors de la suppression du paiement.', 'error');
      } else {
        setInvoices(prev =>
          prev.map(inv =>
            inv.id === invoiceId
              ? { ...inv, payments: updatedPayments, status: newStatus }
              : inv
          )
        );
        showNotification(`Paiement supprimé avec succès.`, 'success');
      }
    },
    [invoices, showNotification]
  );

  // ✅ Memoized provider value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      invoices,
      getInvoiceById,
      addInvoiceFromOrder,
      addInvoiceFromOrders,
      addPaymentToInvoice,
      deleteInvoice,
      deletePaymentFromInvoice,
    }),
    [
      invoices,
      getInvoiceById,
      addInvoiceFromOrder,
      addInvoiceFromOrders,
      addPaymentToInvoice,
      deleteInvoice,
      deletePaymentFromInvoice,
    ]
  );

  return (
    <InvoiceContext.Provider value={value}>{children}</InvoiceContext.Provider>
  );
};

export const useInvoices = (): InvoiceContextType => {
  const context = useContext(InvoiceContext);
  if (context === undefined) {
    throw new Error('useInvoices must be used within an InvoiceProvider');
  }
  return context;
};
