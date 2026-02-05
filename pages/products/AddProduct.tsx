import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts, NewProduct } from '../../context/ProductContext';
import ProductForm from './ProductForm';
import type { Product } from '@/types';

const AddProduct: React.FC = () => {
  const navigate = useNavigate();
  const { addProduct } = useProducts();

  const handleSubmit = (productData: NewProduct | Product) => {
    addProduct(productData as NewProduct);
    navigate('/articles/liste');
  };

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
        Ajouter un nouveau produit
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <ProductForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
};

export default AddProduct;
