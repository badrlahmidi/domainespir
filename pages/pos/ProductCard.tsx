import React from 'react';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onProductSelect: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onProductSelect,
}) => {
  const availableStock = product.stock - product.reservedStock;

  return (
    <button
      onClick={() => onProductSelect(product)}
      disabled={availableStock <= 0}
      className="bg-gray-50 dark:bg-gray-700 rounded-lg shadow-md overflow-hidden flex flex-col text-left transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-lime-500 focus:ring-opacity-75 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <img
        src={product.imageUrl}
        alt={product.name}
        className="w-full h-40 object-cover"
      />
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-md font-semibold text-gray-800 dark:text-white flex-grow">
          {product.name}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Dispo: <span className="font-bold">{availableStock}</span> / Stock:{' '}
          {product.stock}
        </p>
        <div className="flex justify-between items-center mt-4">
          <p className="text-lg font-bold text-lime-600 dark:text-lime-400">
            {product.price.toFixed(2)} MAD
          </p>
          {availableStock <= 0 && (
            <span className="text-sm font-semibold text-red-500">Rupture</span>
          )}
        </div>
      </div>
    </button>
  );
};

export default ProductCard;
