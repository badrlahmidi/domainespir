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
}

const CreditNoteContext = createContext<CreditNoteContextType | undefined>(undefined);

export const CreditNoteProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [creditNotes, setCreditNotes] = useState<CreditNote[]>([]);
  const { linkCreditNote } = useOrders();
  const { addAdjustment } = useStock();
  const { settings, updateSettings } = useSettings();
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    // La logique de fetch pourrait être ajoutée ici si nécessaire
    // Par exemple : fetchCreditNotes();
    if (!currentUser) {
        // ✅ CORRECTION : Vide l'état lorsque l'utilisateur se déconnecte
        setCreditNotes([]);
    }
  }, [currentUser]);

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
      status: 'Ouvert' as const,
    };

    const { data, error } = await supabase.from('credit_notes').insert(newCreditNoteData).select().single();

    if (error) {
      showNotification("Erreur lors de la création de l'avoir.", 'error');
      // TODO: Rollback stock adjustments if restock was true
      return;
    }
    
    const fullCreditNote: CreditNote = { 
        id: data.id,
        orderId: data.order_id,
        date: data.date,
        client: order.client, 
        items: itemsToReturn,
        subtotal: data.subtotal,
        taxTotal: data.tax_total,
        total: data.total,
        reason: data.reason,
        status: data.status as "Ouvert" | "Utilisé" | "Remboursé",
    };
    setCreditNotes(prev => [fullCreditNote, ...prev]);

    updateSettings({
      ...settings,
      creditNote: { ...settings.creditNote, counter: settings.creditNote.counter + 1 },
    });

    showNotification(`Avoir ${newCreditNoteId} créé.`, 'success');
    await linkCreditNote(order.id, newCreditNoteId);
  };

  return (
    <CreditNoteContext.Provider value={{ creditNotes, addCreditNote, getCreditNoteById }}>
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