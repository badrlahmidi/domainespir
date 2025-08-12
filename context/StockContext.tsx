import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { StockAdjustment } from '../types';
import { useProducts } from './ProductContext';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';

interface StockContextType {
  adjustments: StockAdjustment[];
  addAdjustment: (data: Omit<StockAdjustment, 'id' | 'date' | 'user' | 'productName'>) => Promise<boolean>;
}

const StockContext = createContext<StockContextType | undefined>(undefined);

export const StockProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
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
                user: adj.user_name
            }));
            setAdjustments(mappedData);
        }
    };
    if(currentUser){
        fetchAdjustments();
    } else {
      // ✅ CORRECTION : Vide l'état lorsque l'utilisateur se déconnecte
      setAdjustments([]);
    }
  }, [currentUser]);

  const addAdjustment = async (data: Omit<StockAdjustment, 'id' | 'date' | 'user' | 'productName'>): Promise<boolean> => {
    const success = await updateProductStock(data.productId, data.quantity, data.type);

    if (success) {
      const product = getProductById(data.productId);
      if (!product || !currentUser) return false; 

      const newAdjustmentData = {
        product_id: data.productId,
        product_name: product.name,
        quantity: data.quantity,
        type: data.type,
        reason: data.reason,
        user_name: currentUser.name,
      };

      const { data: insertedData, error } = await supabase.from('stock_adjustments').insert(newAdjustmentData).select();

      if (error) {
        showNotification("L'ajustement a été fait mais n'a pas pu être enregistré dans l'historique.", 'error');
        // TODO: Rollback stock change
        return false;
      }

       const mappedData: StockAdjustment[] = insertedData.map(adj => ({
            ...adj,
            productId: adj.product_id,
            productName: adj.product_name,
            user: adj.user_name
        }));

      setAdjustments(prev => [mappedData[0], ...prev]);
      showNotification('Ajustement de stock enregistré avec succès.', 'success');
      return true;
    }
    return false;
  };

  return (
    <StockContext.Provider value={{ adjustments, addAdjustment }}>
      {children}
    </StockContext.Provider>
  );
};

export const useStock = (): StockContextType => {
  const context = useContext(StockContext);
  if (context === undefined) {
    throw new Error('useStock must be used within a StockProvider');
  }
  return context;
};