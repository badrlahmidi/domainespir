import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import type { TaxRate } from '@/types';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

interface TaxContextType {
  taxRates: TaxRate[];
  addTaxRate: (rate: Omit<TaxRate, 'id'>) => Promise<void>;
  updateTaxRate: (rate: TaxRate) => Promise<void>;
  deleteTaxRate: (id: number) => Promise<void>;
  getTaxRateById: (id: number) => TaxRate | undefined;
  getDefaultTaxRate: () => TaxRate | undefined;
}

const TaxContext = createContext<TaxContextType | undefined>(undefined);

interface DbTaxRateRow {
  id?: number;
  name?: string;
  rate?: number;
  is_default?: boolean;
}

const mapDbRateToAppRate = (dbRate: DbTaxRateRow): TaxRate => ({
  id: dbRate.id,
  name: dbRate.name,
  rate: dbRate.rate,
  isDefault: dbRate.is_default,
});

export const TaxProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [taxRates, setTaxRates] = useState<TaxRate[]>([]);
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchTaxRates = async () => {
      const { data, error } = await supabase.from('tax_rates').select('*');
      if (error) {
        console.error(error.message);
      } else if (data && data.length > 0) {
        setTaxRates(data.map(mapDbRateToAppRate));
      } else {
        // Seed initial data if table is empty
        const defaultRates: Omit<TaxRate, 'id'>[] = [
          { name: 'TVA Normale', rate: 20, isDefault: true },
          { name: 'Exonéré', rate: 0, isDefault: false },
        ];
        const dbRates = defaultRates.map(({ isDefault, ...rest }) => ({
          ...rest,
          is_default: isDefault,
        }));
        await supabase.from('tax_rates').insert(dbRates);
        const { data: newData } = await supabase.from('tax_rates').select('*');
        if (newData) setTaxRates(newData.map(mapDbRateToAppRate));
      }
    };
    if (currentUser) {
      fetchTaxRates();
    } else {
      // ✅ CORRECTION : Vide l'état lorsque l'utilisateur se déconnecte
      setTaxRates([]);
    }
  }, [currentUser]);

  const getTaxRateById = useCallback(
    (id: number) => {
      return taxRates.find(t => t.id === id);
    },
    [taxRates]
  );

  const getDefaultTaxRate = useCallback(() => {
    return taxRates.find(t => t.isDefault);
  }, [taxRates]);

  const addTaxRate = useCallback(
    async (rateData: Omit<TaxRate, 'id'>) => {
      if (rateData.isDefault) {
        await supabase
          .from('tax_rates')
          .update({ is_default: false })
          .eq('is_default', true);
      }

      const { isDefault, ...rest } = rateData;
      const { data, error } = await supabase
        .from('tax_rates')
        .insert({ ...rest, is_default: isDefault })
        .select();

      if (error) {
        showNotification("Erreur lors de l'ajout.", 'error');
      } else if (data) {
        const { data: allRates } = await supabase.from('tax_rates').select('*');
        if (allRates) setTaxRates(allRates.map(mapDbRateToAppRate));
        showNotification(`Taux de taxe "${rateData.name}" ajouté.`, 'success');
      }
    },
    [showNotification]
  );

  const updateTaxRate = useCallback(
    async (updatedRate: TaxRate) => {
      if (updatedRate.isDefault) {
        await supabase
          .from('tax_rates')
          .update({ is_default: false })
          .eq('is_default', true)
          .neq('id', updatedRate.id);
      }

      const { id, isDefault, ...rest } = updatedRate;
      const { data, error } = await supabase
        .from('tax_rates')
        .update({ ...rest, is_default: isDefault })
        .eq('id', id)
        .select();

      if (error) {
        showNotification('Erreur de mise à jour.', 'error');
      } else if (data) {
        const { data: allRates } = await supabase.from('tax_rates').select('*');
        if (allRates) setTaxRates(allRates.map(mapDbRateToAppRate));
        showNotification(
          `Taux de taxe "${updatedRate.name}" mis à jour.`,
          'success'
        );
      }
    },
    [showNotification]
  );

  const deleteTaxRate = useCallback(
    async (id: number) => {
      const rateToDelete = taxRates.find(r => r.id === id);
      if (rateToDelete && rateToDelete.isDefault) {
        showNotification(
          'Impossible de supprimer le taux de taxe par défaut.',
          'error'
        );
        return;
      }

      const { error } = await supabase.from('tax_rates').delete().eq('id', id);
      if (error) {
        showNotification(
          'Erreur: ce taux est peut-être utilisé par des produits.',
          'error'
        );
      } else {
        setTaxRates(prev => prev.filter(r => r.id !== id));
        showNotification('Taux de taxe supprimé.', 'success');
      }
    },
    [taxRates, showNotification]
  );

  // ✅ Memoized provider value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      taxRates,
      addTaxRate,
      updateTaxRate,
      deleteTaxRate,
      getTaxRateById,
      getDefaultTaxRate,
    }),
    [
      taxRates,
      addTaxRate,
      updateTaxRate,
      deleteTaxRate,
      getTaxRateById,
      getDefaultTaxRate,
    ]
  );

  return <TaxContext.Provider value={value}>{children}</TaxContext.Provider>;
};

export const useTax = (): TaxContextType => {
  const context = useContext(TaxContext);
  if (context === undefined) {
    throw new Error('useTax must be used within a TaxProvider');
  }
  return context;
};
