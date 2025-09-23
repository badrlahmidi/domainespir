import React, { createContext, useState, useContext, ReactNode, useEffect, useMemo } from 'react';
import type { Invoice, Order, Payment, InvoiceStatus, CartItem } from '../types';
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
  addPaymentToInvoice: (invoiceId: string, payment: Omit<Payment, 'id' | 'date'>) => Promise<void>;
}

const InvoiceContext = createContext<InvoiceContextType | undefined>(undefined);

export const InvoiceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const { orders, linkInvoice, getOrderById } = useOrders();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  const ordersMap = useMemo(() => new Map(orders.map(o => [o.id, o])), [orders]);

  useEffect(() => {
    const fetchInvoices = async () => {
        const { data: invoicesData, error } = await supabase.from('invoices').select(`*, client:clients(*)`);
        if(error){
            console.error(error.message);
            return;
        }

        const { data: linksData, error: linksError } = await supabase.from('invoice_orders').select('invoice_id, order_id');
        if (linksError) {
            console.error(linksError.message);
            return;
        }
        
        const linksByInvoiceId = linksData.reduce<Record<string, string[]>>((acc, link) => {
            if (!acc[link.invoice_id]) acc[link.invoice_id] = [];
            acc[link.invoice_id].push(link.order_id);
            return acc;
        }, {});

        const formattedInvoices: Invoice[] = invoicesData.map((inv: any) => {
            const linkedOrderIds = linksByInvoiceId[inv.id] || [];
            const linkedOrders = linkedOrderIds.map(oid => ordersMap.get(oid)).filter((o): o is Order => !!o);
            
            const itemMap = new Map<number, CartItem>();
            linkedOrders.forEach(order => {
                order.items.forEach(item => {
                    const existing = itemMap.get(item.id);
                    if (existing) {
                        existing.quantity += item.quantity;
                    } else {
                        itemMap.set(item.id, { ...item });
                    }
                });
            });

            return {
                id: inv.id,
                orderIds: linkedOrderIds,
                deliveryNoteId: linkedOrders[0]?.deliveryNoteId,
                date: inv.date,
                dueDate: inv.due_date,
                client: {
                    ...inv.client,
                    contactPerson: inv.client.contact_person,
                    creationDate: inv.client.creation_date,
                },
                items: Array.from(itemMap.values()),
                subtotal: inv.subtotal,
                taxTotal: inv.tax_total,
                total: inv.total,
                status: inv.status,
                payments: (inv.payments || []) as Payment[],
            };
        });
        setInvoices(formattedInvoices);
    };

    if(currentUser && orders.length > 0) {
        fetchInvoices();
    } else if (!currentUser) {
        setInvoices([]);
    }
  }, [currentUser, orders, ordersMap]);

  const getInvoiceById = (id: string) => {
    return invoices.find(inv => inv.id === id);
  };

  const addInvoiceFromOrder = async (order: Order) => {
    await addInvoiceFromOrders([order]);
  };
  
  const addInvoiceFromOrders = async (ordersToInvoice: Order[]) => {
    if (ordersToInvoice.length === 0) return;

    const firstClient = ordersToInvoice[0].client;
    if (ordersToInvoice.some(o => o.client.id !== firstClient.id)) {
        showNotification("Toutes les commandes doivent appartenir au même client pour être fusionnées.", "error");
        return;
    }
    if (ordersToInvoice.some(o => o.status === 'Facturé')) {
        showNotification("Une ou plusieurs commandes sont déjà facturées.", "error");
        return;
    }

    const itemMap = new Map<number, CartItem>();
    let firstDeliveryNoteId: string | undefined = undefined;
    ordersToInvoice.forEach(order => {
        if (!firstDeliveryNoteId && order.deliveryNoteId) {
            firstDeliveryNoteId = order.deliveryNoteId;
        }
        order.items.forEach(item => {
            if (itemMap.has(item.id)) {
                const existingItem = itemMap.get(item.id)!;
                existingItem.quantity += item.quantity;
            } else {
                itemMap.set(item.id, { ...item });
            }
        });
    });
    const aggregatedItems = Array.from(itemMap.values());
    
    const { subtotal, taxTotal, total } = ordersToInvoice.reduce((acc, order) => {
        acc.subtotal += order.subtotal;
        acc.taxTotal += order.taxTotal;
        acc.total += order.total;
        return acc;
    }, { subtotal: 0, taxTotal: 0, total: 0 });
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    
    const newInvoiceId = `${settings.invoice.prefix}${String(settings.invoice.counter).padStart(4, '0')}`;
    const newInvoiceData = {
      id: newInvoiceId,
      date: new Date().toISOString().split('T')[0],
      due_date: dueDate.toISOString().split('T')[0],
      client_id: firstClient.id,
      subtotal,
      tax_total: taxTotal,
      total,
      status: 'Impayée' as InvoiceStatus,
      payments: [] as Payment[],
    };
    
    const { data: insertedInvoice, error } = await supabase.from('invoices').insert(newInvoiceData).select().single();

    if (error) {
        showNotification("Erreur lors de la création de la facture.", 'error');
        return;
    }
    
    const invoiceOrdersLinks = ordersToInvoice.map(o => ({ invoice_id: newInvoiceId, order_id: o.id }));
    const { error: linkError } = await supabase.from('invoice_orders').insert(invoiceOrdersLinks);

    if (linkError) {
        showNotification("Facture créée, mais erreur de liaison avec les commandes.", 'error');
    }

    const fullInvoice: Invoice = {
        id: newInvoiceData.id,
        date: newInvoiceData.date,
        dueDate: newInvoiceData.due_date,
        orderIds: ordersToInvoice.map(o => o.id),
        deliveryNoteId: firstDeliveryNoteId,
        client: firstClient,
        items: aggregatedItems,
        subtotal: newInvoiceData.subtotal,
        taxTotal: newInvoiceData.tax_total,
        total: newInvoiceData.total,
        status: newInvoiceData.status,
        payments: newInvoiceData.payments,
    };
    
    setInvoices(prev => [fullInvoice, ...prev]);
    updateSettings({
        ...settings,
        invoice: { ...settings.invoice, counter: settings.invoice.counter + 1 },
    });
    
    for (const order of ordersToInvoice) {
        await linkInvoice(order.id, newInvoiceId);
    }
    showNotification(`Facture ${newInvoiceId} créée avec succès.`, 'success');
  }

  const addPaymentToInvoice = async (invoiceId: string, paymentData: Omit<Payment, 'id' | 'date'>) => {
    const invoice = invoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;

    const newPayment: Payment = {
        id: Date.now(),
        date: new Date().toLocaleString('fr-FR'),
        ...paymentData
    };
    
    const updatedPayments = [...invoice.payments, newPayment];
    const totalPaid = updatedPayments.reduce((acc, p) => acc + p.amount, 0);

    let newStatus: InvoiceStatus = 'Impayée';
    if (totalPaid >= invoice.total) newStatus = 'Payée';
    else if (totalPaid > 0) newStatus = 'Payée partiellement';
    
    const { error } = await supabase.from('invoices').update({ payments: updatedPayments as any, status: newStatus }).eq('id', invoiceId);
    
    if(error){
        showNotification("Erreur lors de l'enregistrement du paiement.", 'error');
    } else {
        setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, payments: updatedPayments, status: newStatus } : inv));
        showNotification(`Paiement de ${paymentData.amount.toFixed(2)} MAD enregistré.`, 'success');
    }
  };

  return (
    <InvoiceContext.Provider value={{ invoices, getInvoiceById, addInvoiceFromOrder, addInvoiceFromOrders, addPaymentToInvoice }}>
      {children}
    </InvoiceContext.Provider>
  );
};

export const useInvoices = (): InvoiceContextType => {
  const context = useContext(InvoiceContext);
  if (context === undefined) {
    throw new Error('useInvoices must be used within an InvoiceProvider');
  }
  return context;
};