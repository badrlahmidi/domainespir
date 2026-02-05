import React, { useState, useEffect } from 'react';
import type { Product } from '@/types';
import { NewProduct } from '../../context/ProductContext';
import { useCategories } from '../../context/CategoryContext';
import { useNotification } from '../../context/NotificationContext';
import { useTax } from '../../context/TaxContext';

interface ProductFormProps {
  onSubmit: (product: NewProduct | Product) => void;
  initialData?: Product;
  isSubmitting?: boolean;
}

const ProductForm: React.FC<ProductFormProps> = ({
  onSubmit,
  initialData,
  isSubmitting,
}) => {
  const { categories } = useCategories();
  const { taxRates, getDefaultTaxRate } = useTax();
  const { showNotification } = useNotification();
  const [product, setProduct] = useState<NewProduct | Product>(
    initialData || {
      name: '',
      price: 0,
      stock: 0,
      category: '',
      imageUrl: '',
      stockThreshold: 10,
      taxRateId: getDefaultTaxRate()?.id,
    }
  );
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialData?.imageUrl || null
  );

  useEffect(() => {
    if (initialData) {
      setProduct(initialData);
      setImagePreview(initialData.imageUrl);
    } else {
      const defaultTax = getDefaultTaxRate();
      const defaultCategory = categories.length > 0 ? categories[0] : '';
      setProduct(prev => ({
        ...prev,
        category: defaultCategory,
        taxRateId: defaultTax?.id,
      }));
    }
  }, [initialData, categories, getDefaultTaxRate]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const processedValue =
      type === 'number' ? (value === '' ? undefined : Number(value)) : value;
    setProduct(prev => ({
      ...prev,
      [name]: processedValue,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Handle file upload
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setProduct(prev => ({ ...prev, imageUrl: base64String }));
        setImagePreview(base64String);
      };
      reader.readAsDataURL(file);
    }
    // Handle URL input
    else if (e.target.name === 'imageUrl') {
      setProduct(prev => ({ ...prev, imageUrl: e.target.value }));
      setImagePreview(e.target.value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product.category && categories.length > 0) {
      showNotification('Veuillez sélectionner une catégorie.', 'error');
      return;
    }
    if (!product.taxRateId && taxRates.length > 0) {
      showNotification('Veuillez sélectionner un taux de taxe.', 'error');
      return;
    }
    onSubmit(product);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Nom du Produit
          </label>
          <input
            type="text"
            name="name"
            id="name"
            value={product.name}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          />
        </div>
        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Catégorie
          </label>
          <select
            name="category"
            id="category"
            value={product.category}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            {categories.length === 0 && (
              <option value="" disabled>
                Veuillez d'abord ajouter une catégorie
              </option>
            )}
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="price"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Prix HT (MAD)
          </label>
          <input
            type="number"
            name="price"
            id="price"
            value={product.price}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          />
        </div>
        <div>
          <label
            htmlFor="stock"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Stock
          </label>
          <input
            type="number"
            name="stock"
            id="stock"
            value={product.stock}
            onChange={handleChange}
            required
            min="0"
            step="1"
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          />
        </div>
        <div>
          <label
            htmlFor="stockThreshold"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Seuil de stock
          </label>
          <input
            type="number"
            name="stockThreshold"
            id="stockThreshold"
            value={product.stockThreshold ?? ''}
            onChange={handleChange}
            placeholder="Ex: 10"
            min="0"
            step="1"
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          />
        </div>
        <div>
          <label
            htmlFor="taxRateId"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Taux de TVA
          </label>
          <select
            name="taxRateId"
            id="taxRateId"
            value={product.taxRateId ?? ''}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            {taxRates.length === 0 && (
              <option value="" disabled>
                Veuillez configurer les taxes
              </option>
            )}
            {taxRates.map(tax => (
              <option key={tax.id} value={tax.id}>
                {tax.name} ({tax.rate}%)
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Image du Produit
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
              Collez une URL ou chargez un fichier.
            </p>
            <input
              type="text"
              name="imageUrl"
              id="imageUrl"
              value={product.imageUrl}
              onChange={handleImageChange}
              placeholder="https://example.com/image.png"
              className="block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 mb-2"
            />
            <input
              type="file"
              name="imageFile"
              id="imageFile"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100 dark:file:bg-gray-700 dark:file:text-green-300 dark:hover:file:bg-gray-600"
            />
          </div>
          {imagePreview && (
            <div className="flex flex-col items-center">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Aperçu
              </label>
              <img
                src={imagePreview}
                alt="Aperçu du produit"
                className="w-40 h-40 object-cover rounded-lg shadow-md bg-gray-200 dark:bg-gray-700"
              />
            </div>
          )}
        </div>
      </div>
      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300 ease-in-out disabled:bg-gray-400"
        >
          {isSubmitting
            ? 'Enregistrement...'
            : initialData
              ? 'Mettre à jour'
              : 'Ajouter le Produit'}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
