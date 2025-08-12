import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import type { FollowUp } from '../types';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';
import { Database } from '../database.types';

type FollowUpCreationData = Omit<FollowUp, 'id' | 'status'>;

interface FollowUpContextType {
  followUps: FollowUp[];
  createFollowUps: (followUpData: FollowUpCreationData[]) => Promise<void>;
  updateFollowUp: (id: string, updates: Partial<Pick<FollowUp, 'status' | 'reminderDate'>>) => Promise<void>;
}

const FollowUpContext = createContext<FollowUpContextType | undefined>(undefined);

const mapDbFollowUpToAppFollowUp = (dbFollowUp: any): FollowUp => ({
    id: dbFollowUp.id,
    clientId: dbFollowUp.client_id,
    clientName: dbFollowUp.client_name,
    productId: dbFollowUp.product_id,
    productName: dbFollowUp.product_name,
    salesperson: dbFollowUp.salesperson,
    lastOrderId: dbFollowUp.last_order_id,
    lastOrderDate: dbFollowUp.last_order_date,
    lastOrderQuantity: dbFollowUp.last_order_quantity,
    reminderDate: dbFollowUp.reminder_date,
    status: dbFollowUp.status,
});

export const FollowUpProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchFollowUps = async () => {
        const { data, error } = await supabase.from('follow_ups').select('*').order('reminder_date');
        if (error) console.error(error.message);
        else if (data) setFollowUps(data.map(mapDbFollowUpToAppFollowUp));
    };

    if (currentUser) {
      fetchFollowUps();
    } else {
      // ✅ CORRECTION : Vide l'état lorsque l'utilisateur se déconnecte
      setFollowUps([]);
    }
  }, [currentUser]);

  const updateFollowUp = async (id: string, updates: Partial<Pick<FollowUp, 'status' | 'reminderDate'>>) => {
    const dbUpdates: Partial<Database['public']['Tables']['follow_ups']['Update']> = {};
    if (updates.reminderDate) dbUpdates.reminder_date = updates.reminderDate;
    if (updates.status) dbUpdates.status = updates.status;

    const { data, error } = await supabase.from('follow_ups').update(dbUpdates).eq('id', id).select().single();
    if(error) {
        showNotification("Erreur de mise à jour.", 'error');
    } else {
        setFollowUps(prev => prev.map(f => f.id === id ? mapDbFollowUpToAppFollowUp(data) : f));
        showNotification(`Suivi mis à jour.`, 'info');
    }
  };

  const createFollowUps = useCallback(async (followUpData: FollowUpCreationData[]) => {
    if (followUpData.length === 0) return;

    const newFollowUps = followUpData.map(data => ({
      ...data,
      id: `${data.lastOrderId}-${data.productId}-${Date.now()}`,
      status: 'En attente' as const,
    }));

    const followUpsToInsert = newFollowUps.map(f => ({
        id: f.id,
        client_id: f.clientId,
        client_name: f.clientName,
        product_id: f.productId,
        product_name: f.productName,
        salesperson: f.salesperson,
        last_order_id: f.lastOrderId,
        last_order_date: f.lastOrderDate,
        last_order_quantity: f.lastOrderQuantity,
        reminder_date: f.reminderDate,
        status: f.status,
    }));
    
    const { error } = await supabase.from('follow_ups').insert(followUpsToInsert);
    if(error){
        showNotification("Erreur lors de la création des rappels.", 'error');
    } else {
        setFollowUps(prev => [...prev, ...newFollowUps]);
        showNotification(`${newFollowUps.length} rappel(s) de suivi créé(s).`, 'success');
    }

  }, [showNotification]);


  return (
    <FollowUpContext.Provider value={{ followUps, createFollowUps, updateFollowUp }}>
      {children}
    </FollowUpContext.Provider>
  );
};

export const useFollowUp = (): FollowUpContextType => {
  const context = useContext(FollowUpContext);
  if (context === undefined) {
    throw new Error('useFollowUp must be used within a FollowUpProvider');
  }
  return context;
};