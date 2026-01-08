import React, { useState, useEffect, useMemo } from 'react';
import type { Product, CartItem, TaxRate, Client } from '../../types';
import { XMarkIcon } from '../../components/icons/Icons';
import { useSettings } from '../../context/SettingsContext';

interface QuantityModalProps {
  product: Product | null;
  tax: TaxRate | null;
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
  existingItem?: CartItem | null;
}

const QuantityModal: React.FC<QuantityModalProps> = ({ product, tax, client, isOpen, onClose, onAddToCart, existingItem }) => {
  const { settings } = useSettings();
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState(0);

  const maxDiscount = useMemo(() => {
    if (!client || !settings.maxDiscountsByCategory) return 100;
    
    const clientCategory = client.type;
    const tiers = settings.maxDiscountsByCategory[clientCategory] || [];
    
    if (tiers.length === 0) return 100;

    const sortedTiers = [...tiers].sort((a, b) => a.quantity - b.quantity);
    
    const applicableTier = sortedTiers.find(tier => quantity <= tier.quantity);
    
    return applicableTier ? applicableTier.discount : 100;
  }, [client, settings.maxDiscountsByCategory, quantity]);

  useEffect(() => {
    if (isOpen && product) {
        if(existingItem){
            setQuantity(existingItem.quantity);
            setDiscount(existingItem.discount);
        } else {
            setQuantity(1);
            setDiscount(0);
        }
    }
  }, [isOpen, product, existingItem]);
  
  useEffect(() => {
    if (discount > maxDiscount) {
      setDiscount(maxDiscount);
    }
  }, [quantity, maxDiscount, discount]);

  if (!isOpen || !product || !tax) return null;

  const handleAddToCartClick = () => {
    if (quantity > 0) {
      onAddToCart({
        ...product,
        quantity,
        discount,
        taxRate: tax.rate,
        taxName: tax.name,
      });
      onClose();
    }
  };
  
  const availableStock = product.stock - product.reservedStock;
  const maxQuantity = existingItem ? availableStock + existingItem.quantity : availableStock;

  const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = Number(e.target.value);
      setDiscount(Math.max(0, Math.min(maxDiscount, value)));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm m-4 p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{product.name}</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Fermer">
                <XMarkIcon className="h-6 w-6" />
            </button>
        </div>
        
        <div className="space-y-4">
            <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Quantité</label>
                <input
                    type="number"
                    id="quantity"
                    value={quantity}
              onChange={(e) => {
                                const val = e.target.value;
                                if (val === '' || val === '-') {
                                                    setQuantity(val as any); // Permet la saisie vide temporaire
                                                  } else {
                                                    const num = parseInt(val, 10);
                                                    if (!isNaN(num)) {
                                                                          setQuantity(Math.max(1, Math.min(maxQuantity, num)));
                                                                        }
                                                  }
                              }}min="1"
                    max={maxQuantity}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <p className="text-xs text-gray-500 mt-1">Stock disponible: {availableStock}</p>
            </div>
            <div>
                <label htmlFor="discount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Remise (%)</label>
                <input
                    type="number"
                    id="discount"
                    value={discount}
              onChange={(e) => {
                                const val = e.target.value;
                                if (val === '') {
                                                    setDiscount(val as any); // Permet la saisie vide temporaire
                                                  } else {
                                                    const num = parseFloat(val);
                                                    if (!isNaN(num)) {
                                                                          setDiscount(Math.max(0, Math.min(maxDiscount, num)));
                                                                        }
                                                  }
                              }}min="0"
                    max={maxDiscount}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                 <p className="text-xs text-gray-500 mt-1">Remise max. pour cette quantité: {maxDiscount}%</p>
            </div>
        </div>

        <div className="mt-6 flex gap-4">
            <button
                type="button"
                onClick={onClose}
                className="w-full py-2 px-4 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
            >
                Annuler
            </button>
            <button
                type="button"
                onClick={handleAddToCartClick}
                className="w-full py-2 px-4 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700"
            >
                {existingItem ? 'Mettre à jour' : 'Ajouter au Panier'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default QuantityModal;
