import React, { useMemo } from 'react';
import type { CartItem, Client } from '../../types';
import { XMarkIcon, PencilSquareIcon } from '../../components/icons/Icons';

interface OrderSummaryProps {
  cart: CartItem[];
  selectedClient: Client | null;
  globalDiscount: number;
  setGlobalDiscount: (discount: number) => void;
  onClientChangeClick: () => void;
  onEditItem: (item: CartItem) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
  onValidateOrder: (subtotal: number, taxTotal: number, total: number, globalDiscount: number) => void;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
  cart,
  selectedClient,
  globalDiscount,
  setGlobalDiscount,
  onClientChangeClick,
  onEditItem,
  onRemoveItem,
  onClearCart,
  onValidateOrder
}) => {
  const safeGlobal = Number.isFinite(globalDiscount) ? globalDiscount : 0;

  const { subtotal, subtotalAfterDiscounts, taxTotal, total } = useMemo(() => {
    const subtotalHT = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const subtotalAfterItemDiscounts = cart.reduce((acc, item) => {
        return acc + (item.price * item.quantity * (1 - item.discount / 100));
    }, 0);
    const globalDiscountAmount = subtotalAfterItemDiscounts * (safeGlobal / 100);
    const subtotalAfterGlobalDiscount = subtotalAfterItemDiscounts - globalDiscountAmount;

    const taxTotal = cart.reduce((acc, item) => {
        const itemTotalAfterItemDiscount = item.price * item.quantity * (1 - item.discount / 100);
        const itemTotalAfterAllDiscounts = itemTotalAfterItemDiscount * (1 - safeGlobal / 100);
        return acc + (itemTotalAfterAllDiscounts * (item.taxRate / 100));
    }, 0);

    const finalTotal = subtotalAfterGlobalDiscount + taxTotal;

    return { subtotal: subtotalHT, subtotalAfterDiscounts: subtotalAfterGlobalDiscount, taxTotal, total: finalTotal };
  }, [cart, safeGlobal]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col h-full">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Commande</h2>

      {/* Client Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Client</label>
        <div className="mt-1 p-3 border border-gray-300 dark:border-gray-600 rounded-lg flex justify-between items-center">
            <div className="truncate">
                {selectedClient ? (
                <>
                    <p className="font-bold text-gray-900 dark:text-white truncate">{selectedClient.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{selectedClient.city}</p>
                </>
                ) : (
                <p className="text-gray-500">Aucun client</p>
                )}
            </div>
            <button
                onClick={onClientChangeClick}
                className="ml-2 flex-shrink-0 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500 font-semibold py-1 px-3 rounded-lg text-sm"
            >
                Changer
            </button>
        </div>
      </div>

      {/* Cart Items */}
      <div className="flex-grow overflow-y-auto -mr-4 pr-4">
        {cart.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-10">Le panier est vide.</p>
        ) : (
          <div className="w-full text-sm">
            <div className="flex bg-gray-100 dark:bg-gray-700 p-2 rounded-t-md font-bold text-gray-600 dark:text-gray-300 items-center text-xs">
                <div className="flex-auto">Article</div>
                <div className="w-8 text-center">Qté</div>
                <div className="w-14 text-right">Prix HT</div>
                <div className="w-12 text-right">Remise</div>
                <div className="w-16 text-right">Total HT</div>
                <div className="w-10 text-right"></div>
            </div>
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {cart.map(item => {
                    const lineTotal = item.price * item.quantity * (1 - item.discount / 100);
                    return (
                        <li key={item.id} className="py-2 flex items-center">
                             <div className="flex-auto mr-1 truncate">
                                <p className="font-medium text-gray-800 dark:text-white truncate" title={item.name}>{item.name}</p>
                             </div>
                             <div className="w-8 text-center text-gray-800 dark:text-white">{item.quantity}</div>
                             <div className="w-14 text-right text-gray-5 00 dark:text-gray-400">{item.price.toFixed(2)}</div>
                             <div className="w-12 text-right text-red-500">{item.discount > 0 ? `${item.discount}%` : '-'}</div>
                             <div className="w-16 text-right font-semibold text-gray-800 dark:text-white">{lineTotal.toFixed(2)}</div>
                             <div className="w-10 text-right flex">
                                 <button onClick={() => onEditItem(item)} className="text-blue-500 hover:text-blue-700" aria-label="Modifier l'article">
                                    <PencilSquareIcon className="h-5 w-5" />
                                 </button>
                                 <button onClick={() => onRemoveItem(item.id)} className="ml-1 text-red-500 hover:text-red-700" aria-label="Supprimer l'article">
                                    <XMarkIcon className="h-5 w-5" />
                                 </button>
                             </div>
                        </li>
                    )
                })}
            </ul>
          </div>
        )}
      </div>

      {/* Totals */}
      {cart.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4 space-y-2 text-sm">
             <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Sous-total HT</span>
                <span className="font-medium text-gray-800 dark:text-white">{subtotal.toFixed(2)} MAD</span>
             </div>
             
             <div className="flex items-center justify-between">
                <label htmlFor="global-discount" className="text-gray-600 dark:text-gray-300">Remise Globale (%)</label>
                <input
                    id="global-discount"
                    type="number"
                    value={safeGlobal}
                    onChange={(e) => {
                        const v = e.target.value === '' ? 0 : Number(e.target.value);
                        const clamped = Math.max(0, Math.min(100, isNaN(v) ? 0 : v));
                        setGlobalDiscount(clamped);
                    }}
                    className="w-20 p-1 text-right border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-lime-500"
                    placeholder="0"
                />
             </div>

              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Total TVA</span>
                <span className="font-medium text-gray-800 dark:text-white">{taxTotal.toFixed(2)} MAD</span>
             </div>
             <div className="flex justify-between text-lg font-bold border-t border-gray-200 dark:border-gray-600 pt-2 mt-2">
                <span className="text-gray-800 dark:text-white">Total TTC</span>
                <span className="text-lime-600 dark:text-lime-400">{total.toFixed(2)} MAD</span>
             </div>
          </div>
      )}
      
      {/* Action Buttons */}
      <div className="mt-6 flex flex-col space-y-3">
        <button 
            onClick={() => onValidateOrder(subtotalAfterDiscounts, taxTotal, total, safeGlobal)}
            className="w-full bg-lime-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-lime-700 disabled:bg-gray-400" 
            disabled={cart.length === 0 || !selectedClient}>
          Valider la Commande
        </button>
        <button onClick={onClearCart} className="w-full bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 disabled:bg-gray-400" disabled={cart.length === 0}>
          Annuler
        </button>
      </div>
    </div>
  );
};

export default OrderSummary;
