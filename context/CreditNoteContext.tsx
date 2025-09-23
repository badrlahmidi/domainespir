import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { CreditNote, Order, CartItem } from '../types';
import { useOrders } from './OrderContext';
import { useStock } from './StockContext';
import { useSettings } from './SettingsContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

interface CreditNoteContextType {
  creditNotes: CreditNote[];
  addCreditNote: (order: Order, itemsToReturn: CartItem[], reason: string, restock: boolean) => Promise<void>;
  getCreditNoteById: (id: string) => CreditNote | undefined;
  deleteCreditNote: (id: string, orderId: string) => Promise<void>;
}

const CreditNoteContext = createContext<CreditNoteContextType | undefined>(undefined);

const mapDbCreditNoteToApp = (cn: any): CreditNote => ({
    id: cn.id,
    orderId: cn.order_id,
    date: cn.date,
    client: { ...cn.client, contactPerson: cn.client.contact_person, creationDate: cn.client.creation_date },
    items: (cn.items || []) as CartItem[],
    subtotal: cn.subtotal,
    taxTotal: cn.tax_total,
    total: cn.total,
    reason: cn.reason,
    status: cn.status,
});

export const CreditNoteProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [creditNotes, setCreditNotes] = useState<CreditNote[]>([]);
  const { linkCreditNote, unlinkCreditNote } = useOrders();
  const { addAdjustment } = useStock();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchCreditNotes = async () => {
        const { data, error } = await supabase.from('credit_notes').select(`*, client:clients(*)`).order('date', { ascending: false });
        if(error){
            console.error("Error fetching credit notes:", error.message);
            showNotification("Erreur lors du chargement des avoirs.", "error");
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

  const addCreditNote = async (order: Order, itemsToReturn: CartItem[], reason: string, restock: boolean) => {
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

    const { subtotal, taxTotal, total } = itemsToReturn.reduce((acc, item) => {
        const itemSubtotal = item.price * item.quantity * (1 - item.discount / 100);
        const itemTax = itemSubtotal * (item.taxRate / 100);
        acc.subtotal += itemSubtotal;
        acc.taxTotal += itemTax;
        acc.total += itemSubtotal + itemTax;
        return acc;
    }, { subtotal: 0, taxTotal: 0, total: 0 });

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
      items: itemsToReturn as any,
      status: 'Ouvert' as const,
    };

    const { data, error } = await supabase.from('credit_notes').insert(newCreditNoteData).select(`*, client:clients(*)`).single();

    if (error) {
      showNotification("Erreur lors de la création de l'avoir.", 'error');
      console.error(error);
      return;
    }
    
    const fullCreditNote = mapDbCreditNoteToApp(data);
    setCreditNotes(prev => [fullCreditNote, ...prev]);

    updateSettings({
      ...settings,
      creditNote: { ...settings.creditNote, counter: settings.creditNote.counter + 1 },
    });

    showNotification(`Avoir ${newCreditNoteId} créé.`, 'success');
    await linkCreditNote(order.id, newCreditNoteId);
  };

  const deleteCreditNote = async (id: string, orderId: string) => {
    const { error } = await supabase.from('credit_notes').delete().eq('id', id);
    if (error) {
        showNotification("Erreur lors de la suppression de l'avoir.", "error");
    } else {
        setCreditNotes(prev => prev.filter(cn => cn.id !== id));
        await unlinkCreditNote(orderId);
        showNotification("Avoir supprimé avec succès.", "success");
    }
  };

  return (
    <CreditNoteContext.Provider value={{ creditNotes, addCreditNote, getCreditNoteById, deleteCreditNote }}>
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