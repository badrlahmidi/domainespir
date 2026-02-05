import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import ProductForm from './ProductForm';
import type { Product } from '@/types';

const EditProduct: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { getProductById, updateProduct } = useProducts();

  const productToEdit = getProductById(Number(id));

  const handleSubmit = (productData: Product) => {
    updateProduct(productData);
    navigate('/articles/liste');
  };

  if (!productToEdit) {
    return (
      <div className="container mx-auto text-center py-10">
        <h1 className="text-2xl font-bold text-red-500">Produit non trouvé</h1>
        <button
          onClick={() => navigate('/articles/liste')}
          className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg"
        >
          Retour à la liste
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
        Modifier le produit : {productToEdit.name}
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <ProductForm
          onSubmit={handleSubmit as (product: Product) => void}
          initialData={productToEdit}
        />
      </div>
    </div>
  );
};

export default EditProduct;
