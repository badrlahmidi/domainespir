import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import type { StockAdjustment } from '@/types';
import { useProducts } from './ProductContext';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';

interface StockContextType {
  adjustments: StockAdjustment[];
  addAdjustment: (
    data: Omit<StockAdjustment, 'id' | 'date' | 'user' | 'productName'>
  ) => Promise<boolean>;
}

const StockContext = createContext<StockContextType | undefined>(undefined);

export const StockProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const { updateProductStock, getProductById } = useProducts();
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  useEffect(() => {
    const fetchAdjustments = async () => {
      const { data, error } = await supabase
        .from('stock_adjustments')
        .select('*')
        .order('date', { ascending: false });
      if (error) {
        console.error(error.message);
      } else if (data) {
        const mappedData: StockAdjustment[] = data.map(adj => ({
          ...adj,
          productId: adj.product_id,
          productName: adj.product_name,
          user: adj.user_name,
        }));
        setAdjustments(mappedData);
      }
    };
    if (currentUser) {
      fetchAdjustments();
    } else {
      // ✅ CORRECTION : Vide l'état lorsque l'utilisateur se déconnecte
      setAdjustments([]);
    }
  }, [currentUser]);

  const addAdjustment = useCallback(
    async (
      data: Omit<StockAdjustment, 'id' | 'date' | 'user' | 'productName'>
    ): Promise<boolean> => {
      const productId = Number(data.productId);
      const stockType =
        data.type === 'Ajout' || data.type === 'Retrait'
          ? data.type
          : data.type === 'Entrée'
            ? 'Ajout'
            : 'Retrait';
      const success = await updateProductStock(
        productId,
        data.quantity || 0,
        stockType
      );

      if (success) {
        const product = getProductById(productId);
        if (!product || !currentUser) return false;

        const newAdjustmentData = {
          product_id: data.productId,
          product_name: product.name,
          quantity: data.quantity,
          type: data.type,
          reason: data.reason,
          user_name: currentUser.name,
        };

        const { data: insertedData, error } = await supabase
          .from('stock_adjustments')
          .insert(newAdjustmentData)
          .select();

        if (error) {
          showNotification(
            "L'ajustement a été fait mais n'a pas pu être enregistré dans l'historique.",
            'error'
          );
          // Note: Le rollback automatique n'est pas implémenté car l'ajustement est appliqué côté Supabase
          return false;
        }

        const mappedData: StockAdjustment[] = insertedData.map(adj => ({
          ...adj,
          productId: adj.product_id,
          productName: adj.product_name,
          user: adj.user_name,
        }));

        setAdjustments(prev => [mappedData[0], ...prev]);
        showNotification(
          'Ajustement de stock enregistré avec succès.',
          'success'
        );
        return true;
      }
      return false;
    },
    [updateProductStock, getProductById, currentUser, showNotification]
  );

  // ✅ Memoized provider value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      adjustments,
      addAdjustment,
    }),
    [adjustments, addAdjustment]
  );

  return (
    <StockContext.Provider value={value}>{children}</StockContext.Provider>
  );
};

export const useStock = (): StockContextType => {
  const context = useContext(StockContext);
  if (context === undefined) {
    throw new Error('useStock must be used within a StockProvider');
  }
  return context;
};
