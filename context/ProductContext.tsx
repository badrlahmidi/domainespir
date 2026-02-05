import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import type { Product, CartItem, NewProduct } from '@/types';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';
import {
  mapDbProductToAppProduct,
  mapAppProductToDbProduct,
} from '../utils/mappers';

// Re-export pour compatibilité
export type { NewProduct } from '@/types';

interface ProductContextType {
  products: Product[];
  loading: boolean;
  getProductById: (id: number) => Product | undefined;
  addProduct: (product: NewProduct) => Promise<void>;
  updateProduct: (updatedProduct: Product) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  updateProductsCategory: (
    oldCategory: string,
    newCategory: string
  ) => Promise<void>;
  importProducts: (newProducts: NewProduct[]) => Promise<void>;
  updateProductStock: (
    productId: number,
    quantity: number,
    type: 'Ajout' | 'Retrait'
  ) => Promise<boolean>;
  reserveStock: (items: CartItem[]) => Promise<boolean>;
  releaseStock: (items: CartItem[]) => Promise<void>;
  fulfillSale: (items: CartItem[]) => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('name');
      if (error) {
        console.error('Error fetching products:', error.message);
        showNotification('Erreur de chargement des produits.', 'error');
      } else if (data) {
        setProducts(data.map(mapDbProductToAppProduct));
      }
      setLoading(false);
    };

    if (currentUser) {
      fetchProducts();
    } else {
      // ✅ CORRECTION : Vide l'état lorsque l'utilisateur se déconnecte
      setProducts([]);
      setLoading(false);
    }
  }, [currentUser, showNotification]);

  // ✅ Memoized: getProductById with useCallback
  const getProductById = useCallback(
    (id: number) => {
      return products.find(p => p.id === id);
    },
    [products]
  );

  const addProduct = useCallback(
    async (product: NewProduct) => {
      const newProductData = mapAppProductToDbProduct({
        ...product,
        reservedStock: 0,
      }) as Record<string, unknown>;
      const { data, error } = await supabase
        .from('products')
        .insert(newProductData)
        .select();
      if (error) {
        showNotification("Erreur lors de l'ajout du produit.", 'error');
      } else if (data) {
        setProducts(prev => [...prev, ...data.map(mapDbProductToAppProduct)]);
        showNotification('Produit ajouté.', 'success');
      }
    },
    [showNotification]
  );

  const updateProduct = useCallback(
    async (updatedProduct: Product) => {
      const { id, ...rest } = updatedProduct;
      const dbProduct = mapAppProductToDbProduct(rest) as Record<
        string,
        unknown
      >;
      const { data, error } = await supabase
        .from('products')
        .update(dbProduct)
        .eq('id', id)
        .select();
      if (error) {
        showNotification('Erreur lors de la mise à jour du produit.', 'error');
      } else if (data) {
        setProducts(prev =>
          prev.map(p =>
            p.id === updatedProduct.id
              ? mapDbProductToAppProduct(
                  data[0] as import('../types/product.types').DbProduct
                )
              : p
          )
        );
        showNotification('Produit mis à jour.', 'success');
      }
    },
    [showNotification]
  );

  const deleteProduct = useCallback(
    async (id: number) => {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        showNotification(
          'Erreur: Le produit est peut-être utilisé dans des commandes.',
          'error'
        );
      } else {
        setProducts(prev => prev.filter(p => p.id !== id));
        showNotification('Produit supprimé.', 'success');
      }
    },
    [showNotification]
  );

  const updateProductsCategory = useCallback(
    async (oldCategory: string, newCategory: string) => {
      const { error } = await supabase
        .from('products')
        .update({ category: newCategory })
        .eq('category', oldCategory);

      if (error) {
        showNotification('Erreur lors du renommage de la catégorie.', 'error');
      } else {
        setProducts(prevProducts =>
          prevProducts.map(product =>
            product.category === oldCategory
              ? { ...product, category: newCategory }
              : product
          )
        );
      }
    },
    [showNotification]
  );

  const importProducts = useCallback(
    async (newProducts: NewProduct[]) => {
      const productsToInsert = newProducts.map(
        p =>
          mapAppProductToDbProduct({ ...p, reservedStock: 0 }) as Record<
            string,
            unknown
          >
      );
      const { data, error } = await supabase
        .from('products')
        .insert(productsToInsert)
        .select();
      if (error) {
        showNotification("Erreur lors de l'importation.", 'error');
      } else if (data) {
        showNotification(`${data.length} produits importés.`, 'success');
        const { data: updatedProducts } = await supabase
          .from('products')
          .select('*')
          .order('name');
        if (updatedProducts) {
          setProducts(updatedProducts.map(mapDbProductToAppProduct));
        }
      }
    },
    [showNotification]
  );

  const updateProductStock = useCallback(
    async (
      productId: number,
      quantity: number,
      type: 'Ajout' | 'Retrait'
    ): Promise<boolean> => {
      const product = products.find(p => p.id === productId);
      if (!product) {
        showNotification(`Produit non trouvé.`, 'error');
        return false;
      }

      const newStock =
        type === 'Ajout' ? product.stock + quantity : product.stock - quantity;
      if (newStock < 0) {
        showNotification(
          `Le stock de "${product.name}" ne peut pas être négatif.`,
          'error'
        );
        return false;
      }

      const { data, error } = await supabase
        .from('products')
        .update({ stock: newStock })
        .eq('id', productId)
        .select()
        .single();
      if (error) {
        showNotification(
          `Erreur de mise à jour du stock pour "${product.name}".`,
          'error'
        );
        return false;
      }

      setProducts(prev =>
        prev.map(p =>
          p.id === productId
            ? mapDbProductToAppProduct(
                data as import('../types/product.types').DbProduct
              )
            : p
        )
      );
      return true;
    },
    [products, showNotification]
  );

  const reserveStock = useCallback(
    async (items: CartItem[]) => {
      for (const item of items) {
        const product = products.find(p => p.id === item.id);
        if (!product || product.stock - product.reservedStock < item.quantity) {
          showNotification(
            `Stock insuffisant pour "${item.name}". Disponible: ${product ? product.stock - product.reservedStock : 0}`,
            'error'
          );
          return false;
        }
      }
      for (const item of items) {
        const product = products.find(p => p.id === item.id)!;
        const newReservedStock = product.reservedStock + item.quantity;
        const { error } = await supabase
          .from('products')
          .update({ reserved_stock: newReservedStock })
          .eq('id', item.id);
        if (error) {
          // Complex rollback logic needed here in a real app
          showNotification(
            'Erreur critique lors de la réservation du stock.',
            'error'
          );
          return false;
        }
        setProducts(prev =>
          prev.map(p =>
            p.id === item.id ? { ...p, reservedStock: newReservedStock } : p
          )
        );
      }
      return true;
    },
    [products, showNotification]
  );

  const releaseStock = useCallback(
    async (items: CartItem[]) => {
      for (const item of items) {
        const product = products.find(p => p.id === item.id);
        if (product) {
          const newReservedStock = Math.max(
            0,
            product.reservedStock - item.quantity
          );
          await supabase
            .from('products')
            .update({ reserved_stock: newReservedStock })
            .eq('id', item.id);
          setProducts(prev =>
            prev.map(p =>
              p.id === item.id ? { ...p, reservedStock: newReservedStock } : p
            )
          );
        }
      }
    },
    [products]
  );

  const fulfillSale = useCallback(
    async (items: CartItem[]) => {
      for (const item of items) {
        const product = products.find(p => p.id === item.id);
        if (product) {
          const newStock = product.stock - item.quantity;
          const newReservedStock = Math.max(
            0,
            product.reservedStock - item.quantity
          );
          await supabase
            .from('products')
            .update({ stock: newStock, reserved_stock: newReservedStock })
            .eq('id', item.id);
          setProducts(prev =>
            prev.map(p =>
              p.id === item.id
                ? { ...p, stock: newStock, reservedStock: newReservedStock }
                : p
            )
          );
        }
      }
    },
    [products]
  );

  // ✅ Memoized provider value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      products,
      loading,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      updateProductsCategory,
      importProducts,
      updateProductStock,
      reserveStock,
      releaseStock,
      fulfillSale,
    }),
    [
      products,
      loading,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      updateProductsCategory,
      importProducts,
      updateProductStock,
      reserveStock,
      releaseStock,
      fulfillSale,
    ]
  );

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  );
};

export const useProducts = (): ProductContextType => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
