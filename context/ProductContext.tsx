import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { Product, CartItem } from '../types';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

export type NewProduct = Omit<Product, 'id' | 'reservedStock'>;

interface ProductContextType {
  products: Product[];
  loading: boolean;
  getProductById: (id: number) => Product | undefined;
  addProduct: (product: NewProduct) => Promise<void>;
  updateProduct: (updatedProduct: Product) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  updateProductsCategory: (oldCategory: string, newCategory: string) => Promise<void>;
  importProducts: (newProducts: NewProduct[]) => Promise<void>;
  updateProductStock: (productId: number, quantity: number, type: 'Ajout' | 'Retrait') => Promise<boolean>;
  reserveStock: (items: CartItem[]) => Promise<boolean>;
  releaseStock: (items: CartItem[]) => Promise<void>;
  fulfillSale: (items: CartItem[]) => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

const mapDbProductToAppProduct = (dbProduct: any): Product => ({
    ...dbProduct,
    reservedStock: dbProduct.reserved_stock,
    imageUrl: dbProduct.image_url,
    stockThreshold: dbProduct.stock_threshold,
    taxRateId: dbProduct.tax_rate_id,
    estimatedDailyConsumption: dbProduct.estimated_daily_consumption,
});

const mapAppProductToDbProduct = (appProduct: Partial<Product> | NewProduct) => {
    const { reservedStock, imageUrl, stockThreshold, taxRateId, estimatedDailyConsumption, ...rest } = appProduct as Product;
    return {
        ...rest,
        reserved_stock: reservedStock,
        image_url: imageUrl,
        stock_threshold: stockThreshold,
        tax_rate_id: taxRateId,
        estimated_daily_consumption: estimatedDailyConsumption
    };
}


export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchProducts = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('products').select('*').order('name');
        if (error) {
            console.error("Error fetching products:", error.message);
            showNotification("Erreur de chargement des produits.", "error");
        } else if (data) {
            setProducts(data.map(mapDbProductToAppProduct));
        }
        setLoading(false);
    };

    if (currentUser) {
        fetchProducts();
    } else {
        setProducts([]);
        setLoading(false);
    }
  }, [showNotification, currentUser]);


  const getProductById = (id: number) => {
    return products.find(p => p.id === id);
  };

  const addProduct = async (product: NewProduct) => {
    const newProductData = mapAppProductToDbProduct({ ...product, reservedStock: 0 });
    const { data, error } = await supabase.from('products').insert(newProductData).select();
    if (error) {
        showNotification("Erreur lors de l'ajout du produit.", "error");
    } else if (data) {
        setProducts(prev => [...prev, ...data.map(mapDbProductToAppProduct)]);
        showNotification("Produit ajouté.", "success");
    }
  };

  const updateProduct = async (updatedProduct: Product) => {
    const { id, ...rest } = updatedProduct;
    const dbProduct = mapAppProductToDbProduct(rest);
    const { data, error } = await supabase.from('products').update(dbProduct).eq('id', id).select();
     if (error) {
        showNotification("Erreur lors de la mise à jour du produit.", "error");
    } else if (data) {
        setProducts(prev => prev.map(p => (p.id === updatedProduct.id ? mapDbProductToAppProduct(data[0]) : p)));
        showNotification("Produit mis à jour.", "success");
    }
  };

  const deleteProduct = async (id: number) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
        showNotification("Erreur: Le produit est peut-être utilisé dans des commandes.", 'error');
    } else {
        setProducts(prev => prev.filter(p => p.id !== id));
        showNotification("Produit supprimé.", 'success');
    }
  };
  
  const updateProductsCategory = async (oldCategory: string, newCategory: string) => {
    const { error } = await supabase
        .from('products')
        .update({ category: newCategory })
        .eq('category', oldCategory);
    
    if (error) {
        showNotification("Erreur lors du renommage de la catégorie.", 'error');
    } else {
        setProducts(prevProducts =>
            prevProducts.map(product =>
                product.category === oldCategory ? { ...product, category: newCategory } : product
            )
        );
    }
  };

  const importProducts = async (newProducts: NewProduct[]) => {
    const productsToInsert = newProducts.map(p => mapAppProductToDbProduct({ ...p, reservedStock: 0 }));
    const { data, error } = await supabase.from('products').insert(productsToInsert).select();
    if (error) {
        showNotification("Erreur lors de l'importation.", 'error');
    } else if (data) {
        showNotification(`${data.length} produits importés.`, 'success');
        // Recharger la liste complète des produits pour refléter les ajouts
        const { data: updatedProducts } = await supabase.from('products').select('*').order('name');
        if (updatedProducts) {
          setProducts(updatedProducts.map(mapDbProductToAppProduct));
        }
    }
  };

  const updateProductStock = async (productId: number, quantity: number, type: 'Ajout' | 'Retrait'): Promise<boolean> => {
    const product = products.find(p => p.id === productId);
    if (!product) {
      showNotification(`Produit non trouvé.`, 'error');
      return false;
    }

    const newStock = type === 'Ajout' ? product.stock + quantity : product.stock - quantity;
    if (newStock < 0) {
        showNotification(`Le stock de "${product.name}" ne peut pas être négatif.`, 'error');
        return false;
    }
    
    const { data, error } = await supabase.from('products').update({ stock: newStock }).eq('id', productId).select().single();
    if (error) {
        showNotification(`Erreur de mise à jour du stock pour "${product.name}".`, 'error');
        return false;
    }

    setProducts(prev => prev.map(p => p.id === productId ? mapDbProductToAppProduct(data) : p));
    return true;
  };

  const reserveStock = async (items: CartItem[]): Promise<boolean> => {
    for(const item of items) {
        const product = products.find(p => p.id === item.id);
        if(!product || (product.stock - product.reservedStock) < item.quantity) {
            showNotification(`Stock insuffisant pour ${item.name}. Disponible: ${product ? product.stock - product.reservedStock : 0}`, 'error');
            return false;
        }
    }
    
    for(const item of items) {
        const product = products.find(p => p.id === item.id)!;
        const newReservedStock = product.reservedStock + item.quantity;
        const { data, error } = await supabase.from('products').update({ reserved_stock: newReservedStock }).eq('id', item.id).select().single();
        if (error) {
             showNotification(`Erreur de réservation du stock pour ${item.name}.`, 'error');
             // TODO: Rollback previous reservations in this transaction
             return false;
        }
        setProducts(prev => prev.map(p => p.id === item.id ? mapDbProductToAppProduct(data) : p));
    }
    return true;
  };

  const releaseStock = async (items: CartItem[]) => {
    for(const item of items) {
        const product = products.find(p => p.id === item.id)!;
        const newReservedStock = Math.max(0, product.reservedStock - item.quantity);
        const { data, error } = await supabase.from('products').update({ reserved_stock: newReservedStock }).eq('id', item.id).select().single();
        if (error) {
             showNotification(`Erreur de libération du stock pour ${item.name}.`, 'error');
        } else {
             setProducts(prev => prev.map(p => p.id === item.id ? mapDbProductToAppProduct(data) : p));
        }
    }
  };

  const fulfillSale = async (items: CartItem[]) => {
    for(const item of items) {
        const product = products.find(p => p.id === item.id)!;
        const newStock = product.stock - item.quantity;
        const newReservedStock = product.reservedStock - item.quantity;
        
        const { data, error } = await supabase.from('products').update({ stock: newStock, reserved_stock: newReservedStock }).eq('id', item.id).select().single();
        if (error) {
             showNotification(`Erreur de finalisation de la vente pour ${item.name}.`, 'error');
        } else {
             setProducts(prev => prev.map(p => p.id === item.id ? mapDbProductToAppProduct(data) : p));
        }
    }
  }


  return (
    <ProductContext.Provider value={{ products, loading, getProductById, addProduct, updateProduct, deleteProduct, updateProductsCategory, importProducts, updateProductStock, reserveStock, releaseStock, fulfillSale }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = (): ProductContextType => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};