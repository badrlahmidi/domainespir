import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from 'react';
import { useProducts } from './ProductContext';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

interface CategoryContextType {
  categories: string[];
  addCategory: (category: string) => Promise<void>;
  updateCategory: (oldName: string, newName: string) => Promise<void>;
  deleteCategory: (name: string) => Promise<void>;
  isCategoryInUse: (name: string) => boolean;
}

const CategoryContext = createContext<CategoryContextType | undefined>(
  undefined
);

export const CategoryProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { products, updateProductsCategory } = useProducts();
  const [categories, setCategories] = useState<string[]>([]);
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error } = await supabase.from('categories').select('name');
      if (error) {
        console.error('Error fetching categories:', error.message);
      } else {
        setCategories(data.map(c => c.name));
      }
    };
    if (currentUser) {
      fetchCategories();
    } else {
      // ✅ CORRECTION : Vide l'état lorsque l'utilisateur se déconnecte
      setCategories([]);
    }
  }, [currentUser]);

  const isCategoryInUse = (name: string) => {
    return products.some(p => p.category === name);
  };

  const addCategory = async (category: string) => {
    if (category && !categories.includes(category)) {
      const { error } = await supabase
        .from('categories')
        .insert({ name: category });
      if (error) {
        showNotification(
          'Cette catégorie existe déjà ou est invalide.',
          'error'
        );
      } else {
        setCategories(prev => [...prev, category]);
        showNotification(`Catégorie "${category}" ajoutée.`, 'success');
      }
    } else {
      showNotification('Cette catégorie existe déjà ou est invalide.', 'error');
    }
  };

  const updateCategory = async (oldName: string, newName: string) => {
    if (newName && !categories.includes(newName)) {
      // First, update all products using the old category name
      await updateProductsCategory(oldName, newName);

      // Then, update the category name itself
      const { error } = await supabase
        .from('categories')
        .update({ name: newName })
        .eq('name', oldName);
      if (error) {
        showNotification('Erreur lors du renommage.', 'error');
        // Rollback product category changes if needed (complex)
      } else {
        setCategories(prev => prev.map(c => (c === oldName ? newName : c)));
        showNotification(`Catégorie renommée en "${newName}".`, 'success');
      }
    } else {
      showNotification(
        'Cette catégorie existe déjà ou le nouveau nom est invalide.',
        'error'
      );
    }
  };

  const deleteCategory = async (name: string) => {
    if (isCategoryInUse(name)) {
      showNotification(
        'Impossible de supprimer la catégorie car elle est utilisée par des produits.',
        'error'
      );
      return;
    }
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('name', name);
    if (error) {
      showNotification('Erreur lors de la suppression.', 'error');
    } else {
      setCategories(prev => prev.filter(c => c !== name));
      showNotification('Catégorie supprimée.', 'success');
    }
  };

  return (
    <CategoryContext.Provider
      value={{
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        isCategoryInUse,
      }}
    >
      {children}
    </CategoryContext.Provider>
  );
};

export const useCategories = (): CategoryContextType => {
  const context = useContext(CategoryContext);
  if (context === undefined) {
    throw new Error('useCategories must be used within a CategoryProvider');
  }
  return context;
};
