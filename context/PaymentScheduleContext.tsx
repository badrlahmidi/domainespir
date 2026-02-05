import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { supabase } from '../supabaseClient';
import { PaymentSchedule, PaymentScheduleStatus } from '@/types';
import { useAuth } from './AuthContext';

/** Ligne payment_schedules depuis Supabase (snake_case) */
interface DbPaymentScheduleRow {
  id?: string | number;
  invoice_id?: string | number;
  due_date?: string;
  amount?: number;
  method?: string;
  status?: string;
  check_number?: string;
  bank_name?: string;
  account_number?: string;
  notes?: string;
  encashment_date?: string;
  rejection_reason?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
}

interface PaymentScheduleContextType {
  schedules: PaymentSchedule[];
  loading: boolean;
  error: string | null;

  // CRUD operations
  fetchSchedulesByInvoice: (invoiceId: string) => Promise<PaymentSchedule[]>;
  fetchAllSchedules: () => Promise<void>;
  createSchedule: (
    schedule: Omit<PaymentSchedule, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<PaymentSchedule | null>;
  updateSchedule: (
    id: string,
    updates: Partial<PaymentSchedule>
  ) => Promise<boolean>;
  deleteSchedule: (id: string) => Promise<boolean>;

  // Actions spécifiques
  markAsEncashed: (id: string, encashmentDate: string) => Promise<boolean>;
  markAsRejected: (id: string, rejectionReason: string) => Promise<boolean>;

  // Statistiques et filtres
  getOverdueSchedules: () => PaymentSchedule[];
  getUpcomingSchedules: (days: number) => PaymentSchedule[];
  getTotalPendingAmount: (invoiceId?: string) => number;

  // Calculs unifiés (Nouveau)
  getTotalPaidByInvoice: (invoiceId: string) => number;
  getRemainingAmount: (invoiceId: string, totalInvoiceAmount: number) => number;
}

const PaymentScheduleContext = createContext<
  PaymentScheduleContextType | undefined
>(undefined);

export const usePaymentSchedule = () => {
  const context = useContext(PaymentScheduleContext);
  if (!context) {
    throw new Error(
      'usePaymentSchedule must be used within PaymentScheduleProvider'
    );
  }
  return context;
};

interface PaymentScheduleProviderProps {
  children: ReactNode;
}

export const PaymentScheduleProvider: React.FC<
  PaymentScheduleProviderProps
> = ({ children }) => {
  const [schedules, setSchedules] = useState<PaymentSchedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth(); // FIX: Changer user en currentUser

  // Mapper les données de la base vers le modèle TypeScript
  const mapDBToSchedule = (
    dbSchedule: DbPaymentScheduleRow
  ): PaymentSchedule => ({
    id: dbSchedule.id,
    invoiceId: dbSchedule.invoice_id,
    dueDate: dbSchedule.due_date ?? '',
    amount: Number(dbSchedule.amount ?? 0),
    method: dbSchedule.method,
    status: (dbSchedule.status as PaymentScheduleStatus) ?? 'pending',
    checkNumber: dbSchedule.check_number,
    bankName: dbSchedule.bank_name,
    accountNumber: dbSchedule.account_number,
    notes: dbSchedule.notes,
    encashmentDate: dbSchedule.encashment_date,
    rejectionReason: dbSchedule.rejection_reason,
    createdAt: dbSchedule.created_at,
    updatedAt: dbSchedule.updated_at,
    createdBy: dbSchedule.created_by,
  });

  // Mapper les données du modèle vers la base
  const mapScheduleToDB = (schedule: Partial<PaymentSchedule>) => ({
    invoice_id: schedule.invoiceId,
    due_date: schedule.dueDate,
    amount: schedule.amount,
    method: schedule.method,
    status: schedule.status,
    check_number: schedule.checkNumber,
    bank_name: schedule.bankName,
    account_number: schedule.accountNumber,
    notes: schedule.notes,
    encashment_date: schedule.encashmentDate,
    rejection_reason: schedule.rejectionReason,
    created_by: currentUser?.id, // FIX: Utiliser currentUser
  });

  // Récupérer toutes les échéances
  const fetchAllSchedules = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('payment_schedules')
        .select('*')
        .order('due_date', { ascending: true });

      if (fetchError) throw fetchError;

      setSchedules(data?.map(mapDBToSchedule) || []);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors du chargement'
      );
      console.error('Error fetching payment schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  // Récupérer les échéances par facture
  const fetchSchedulesByInvoice = async (
    invoiceId: string
  ): Promise<PaymentSchedule[]> => {
    try {
      const { data, error: fetchError } = await supabase
        .from('payment_schedules')
        .select('*')
        .eq('invoice_id', invoiceId)
        .order('due_date', { ascending: true });

      if (fetchError) throw fetchError;

      return data?.map(mapDBToSchedule) || [];
    } catch (err: unknown) {
      console.error('Error fetching schedules by invoice:', err);
      return [];
    }
  };

  // Créer une nouvelle échéance
  const createSchedule = async (
    schedule: Omit<PaymentSchedule, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<PaymentSchedule | null> => {
    try {
      const dbSchedule = mapScheduleToDB(schedule);

      const { data, error: insertError } = await supabase
        .from('payment_schedules')
        .insert([dbSchedule])
        .select()
        .single();

      if (insertError) throw insertError;

      const newSchedule = mapDBToSchedule(data);
      setSchedules(prev =>
        [...prev, newSchedule].sort(
          (a, b) =>
            new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        )
      );

      return newSchedule;
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de la création'
      );
      console.error('Error creating payment schedule:', err);
      return null;
    }
  };

  // Mettre à jour une échéance
  const updateSchedule = async (
    id: string,
    updates: Partial<PaymentSchedule>
  ): Promise<boolean> => {
    try {
      const dbUpdates = mapScheduleToDB(updates);

      const { error: updateError } = await supabase
        .from('payment_schedules')
        .update(dbUpdates)
        .eq('id', id);

      if (updateError) throw updateError;

      setSchedules(prev =>
        prev.map(schedule =>
          schedule.id === id
            ? { ...schedule, ...updates, updatedAt: new Date().toISOString() }
            : schedule
        )
      );

      return true;
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de la mise à jour'
      );
      console.error('Error updating payment schedule:', err);
      return false;
    }
  };

  // Supprimer une échéance
  const deleteSchedule = async (id: string): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase
        .from('payment_schedules')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      setSchedules(prev => prev.filter(schedule => schedule.id !== id));
      return true;
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de la suppression'
      );
      console.error('Error deleting payment schedule:', err);
      return false;
    }
  };

  // Marquer comme encaissé
  const markAsEncashed = async (
    id: string,
    encashmentDate: string
  ): Promise<boolean> => {
    return await updateSchedule(id, {
      status: 'Encaissé' as PaymentScheduleStatus,
      encashmentDate,
    });
  };

  // Marquer comme rejeté
  const markAsRejected = async (
    id: string,
    rejectionReason: string
  ): Promise<boolean> => {
    return await updateSchedule(id, {
      status: 'Rejeté' as PaymentScheduleStatus,
      rejectionReason,
    });
  };

  // Obtenir les échéances en retard
  const getOverdueSchedules = (): PaymentSchedule[] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return schedules.filter(
      schedule =>
        schedule.status === 'En attente' && new Date(schedule.dueDate) < today
    );
  };

  // Obtenir les échéances à venir dans les X jours
  const getUpcomingSchedules = (days: number): PaymentSchedule[] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const futureDate = new Date(today);
    futureDate.setDate(futureDate.getDate() + days);

    return schedules.filter(
      schedule =>
        schedule.status === 'En attente' &&
        new Date(schedule.dueDate) >= today &&
        new Date(schedule.dueDate) <= futureDate
    );
  };

  // Obtenir le montant total en attente
  const getTotalPendingAmount = (invoiceId?: string): number => {
    const filtered = invoiceId
      ? schedules.filter(
          s => s.invoiceId === invoiceId && s.status === 'En attente'
        )
      : schedules.filter(s => s.status === 'En attente');

    return filtered.reduce((sum, schedule) => sum + schedule.amount, 0);
  };

  // NOUVEAU: Obtenir le montant total ENCAISSÉ (Payé) pour une facture
  const getTotalPaidByInvoice = (invoiceId: string): number => {
    return schedules
      .filter(s => s.invoiceId === invoiceId && s.status === 'Encaissé')
      .reduce((sum, s) => sum + s.amount, 0);
  };

  // NOUVEAU: Obtenir le montant RESTANT (Solde)
  const getRemainingAmount = (
    invoiceId: string,
    totalInvoiceAmount: number
  ): number => {
    const totalPaid = getTotalPaidByInvoice(invoiceId);
    return totalInvoiceAmount - totalPaid;
  };

  // Charger les échéances au montage
  useEffect(() => {
    if (currentUser) {
      // FIX: Utiliser currentUser
      fetchAllSchedules();
    }
  }, [currentUser]); // FIX: Dépendance sur currentUser

  const value: PaymentScheduleContextType = {
    schedules,
    loading,
    error,
    fetchSchedulesByInvoice,
    fetchAllSchedules,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    markAsEncashed,
    markAsRejected,
    getOverdueSchedules,
    getUpcomingSchedules,
    getTotalPendingAmount,
    getTotalPaidByInvoice, // Exporté
    getRemainingAmount, // Exporté
  };

  return (
    <PaymentScheduleContext.Provider value={value}>
      {children}
    </PaymentScheduleContext.Provider>
  );
};
