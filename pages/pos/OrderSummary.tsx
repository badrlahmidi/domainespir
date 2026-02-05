import React, { useMemo, useState, useEffect } from 'react';
import type { CartItem, Client, OrderNote } from '@/types';
import {
  XMarkIcon,
  PencilSquareIcon,
  DocumentTextIcon,
} from '../../components/icons/Icons';
import OrderNoteModal from './OrderNoteModal';

interface OrderSummaryProps {
  cart: CartItem[];
  selectedClient: Client | null;
  globalDiscount: number;
  setGlobalDiscount: (discount: number) => void;
  onClientChangeClick: () => void;
  onEditItem: (item: CartItem) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
  onValidateOrder: (
    subtotal: number,
    taxTotal: number,
    total: number,
    globalDiscount: number,
    orderNote?: OrderNote
  ) => void;
  orderNote?: OrderNote;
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
  onValidateOrder,
}) => {
  const [isOrderNoteModalOpen, setIsOrderNoteModalOpen] = useState(false);
  const [orderNote, setOrderNote] = useState<OrderNote | undefined>();
  const [isNoteComplete, setIsNoteComplete] = useState(false);

  // Reset local note when cart is cleared or client changes
  useEffect(() => {
    if (cart.length === 0) {
      setOrderNote(undefined);
      setIsNoteComplete(false);
    }
  }, [cart.length]);

  useEffect(() => {
    setOrderNote(undefined);
    setIsNoteComplete(false);
  }, [selectedClient?.id]);

  const safeGlobal = Number.isFinite(globalDiscount) ? globalDiscount : 0;

  const { subtotal, subtotalAfterDiscounts, taxTotal, total } = useMemo(() => {
    const subtotalHT = cart.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
    const subtotalAfterItemDiscounts = cart.reduce(
      (acc, item) =>
        acc + item.price * item.quantity * (1 - item.discount / 100),
      0
    );
    const globalDiscountAmount =
      subtotalAfterItemDiscounts * (safeGlobal / 100);
    const subtotalAfterGlobalDiscount =
      subtotalAfterItemDiscounts - globalDiscountAmount;

    const taxTotal = cart.reduce((acc, item) => {
      const itemTotalAfterItemDiscount =
        item.price * item.quantity * (1 - item.discount / 100);
      const itemTotalAfterAllDiscounts =
        itemTotalAfterItemDiscount * (1 - safeGlobal / 100);
      return acc + itemTotalAfterAllDiscounts * (item.taxRate / 100);
    }, 0);

    const finalTotal = subtotalAfterGlobalDiscount + taxTotal;
    return {
      subtotal: subtotalHT,
      subtotalAfterDiscounts: subtotalAfterGlobalDiscount,
      taxTotal,
      total: finalTotal,
    };
  }, [cart, safeGlobal]);

  const handleOrderNoteClick = () => setIsOrderNoteModalOpen(true);
  const handleOrderNoteSave = (note: OrderNote) => {
    setOrderNote(note);
    setIsNoteComplete(true);
  };
  const handleValidateOrderWithNote = () => {
    onValidateOrder(
      subtotalAfterDiscounts,
      taxTotal,
      total,
      safeGlobal,
      orderNote
    );
    setOrderNote(undefined);
    setIsNoteComplete(false);
  };

  const formatPaymentMethods = (methods: string[]) =>
    methods.length ? methods.join(', ') : 'Aucun';
  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col h-full">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
          Commande
        </h2>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Client
          </label>
          <div className="mt-1 p-3 border border-gray-300 dark:border-gray-600 rounded-lg flex justify-between items-center">
            <div className="truncate">
              {selectedClient ? (
                <>
                  <p className="font-bold text-gray-900 dark:text-white truncate">
                    {selectedClient.pvName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {selectedClient.city}
                  </p>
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

        <div className="flex-grow overflow-y-auto -mr-4 pr-4">
          {cart.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-10">
              Le panier est vide.
            </p>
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
                  const lineTotal =
                    item.price * item.quantity * (1 - item.discount / 100);
                  return (
                    <li key={item.id} className="py-2 flex items-center">
                      <div className="flex-auto mr-1 truncate">
                        <p
                          className="font-medium text-gray-800 dark:text-white truncate"
                          title={item.name}
                        >
                          {item.name}
                        </p>
                      </div>
                      <div className="w-8 text-center text-gray-800 dark:text-white">
                        {item.quantity}
                      </div>
                      <div className="w-14 text-right text-gray-500 dark:text-gray-400">
                        {item.price.toFixed(2)}
                      </div>
                      <div className="w-12 text-right text-red-500">
                        {item.discount > 0 ? `${item.discount}%` : '-'}
                      </div>
                      <div className="w-16 text-right font-semibold text-gray-800 dark:text-white">
                        {lineTotal.toFixed(2)}
                      </div>
                      <div className="w-10 text-right flex">
                        <button
                          onClick={() => onEditItem(item)}
                          className="text-blue-500 hover:text-blue-700"
                          aria-label="Modifier l'article"
                        >
                          <PencilSquareIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => onRemoveItem(Number(item.id))}
                          className="ml-1 text-red-500 hover:text-red-700"
                          aria-label="Supprimer l'article"
                        >
                          <XMarkIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {isNoteComplete && orderNote && (
          <div className="border border-lime-200 dark:border-lime-700 bg-lime-50 dark:bg-lime-900/20 rounded-lg p-3 mb-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-lime-800 dark:text-lime-200 flex items-center">
                <DocumentTextIcon className="h-4 w-4 mr-1" />
                Note de commande ajoutée
              </h3>
              <button
                onClick={handleOrderNoteClick}
                className="text-xs text-lime-600 dark:text-lime-400 hover:text-lime-800 dark:hover:text-lime-200"
              >
                Modifier
              </button>
            </div>
            <div className="text-xs text-lime-700 dark:text-lime-300 space-y-1">
              <div>
                <span className="font-medium">Paiement:</span>{' '}
                {formatPaymentMethods(orderNote.paymentMethods)}
              </div>
              {orderNote.desiredDeliveryDate && (
                <div>
                  <span className="font-medium">Livraison:</span>{' '}
                  {formatDate(orderNote.desiredDeliveryDate)}
                </div>
              )}
              {orderNote.additionalNotes && (
                <div>
                  <span className="font-medium">Notes:</span>{' '}
                  {orderNote.additionalNotes.length > 50
                    ? `${orderNote.additionalNotes.substring(0, 50)}...`
                    : orderNote.additionalNotes}
                </div>
              )}
            </div>
          </div>
        )}

        {cart.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-6 00 dark:text-gray-300">
                Sous-total HT
              </span>
              <span className="font-medium text-gray-800 dark:text-white">
                {subtotal.toFixed(2)} MAD
              </span>
            </div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="global-discount"
                className="text-gray-600 dark:text-gray-300"
              >
                Remise Globale (%)
              </label>
              <input
                id="global-discount"
                type="number"
                value={safeGlobal}
                onChange={e => {
                  const v = e.target.value === '' ? 0 : Number(e.target.value);
                  const clamped = Math.max(0, Math.min(100, isNaN(v) ? 0 : v));
                  setGlobalDiscount(clamped);
                }}
                className="w-20 p-1 text-right border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-lime-500"
                placeholder="0"
              />
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-300">
                Total TVA
              </span>
              <span className="font-medium text-gray-800 dark:text-white">
                {taxTotal.toFixed(2)} MAD
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t border-gray-200 dark:border-gray-600 pt-2 mt-2">
              <span className="text-gray-800 dark:text-white">Total TTC</span>
              <span className="text-lime-600 dark:text-lime-400">
                {total.toFixed(2)} MAD
              </span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col space-y-3">
          {cart.length > 0 && selectedClient && (
            <button
              onClick={handleOrderNoteClick}
              className={`w-full py-2 rounded-lg font-semibold text-sm border transition-colors ${isNoteComplete ? 'bg-lime-100 dark:bg-lime-900/30 border-lime-300 dark:border-lime-700 text-lime-700 dark:text-lime-300 hover:bg-lime-200 dark:hover:bg-lime-900/50' : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'}`}
            >
              <DocumentTextIcon className="h-4 w-4 inline mr-2" />
              {isNoteComplete ? 'Modifier la Note' : 'Ajouter une Note'}
            </button>
          )}
          <button
            onClick={handleValidateOrderWithNote}
            className="w-full bg-lime-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-lime-700 disabled:bg-gray-400"
            disabled={cart.length === 0 || !selectedClient}
          >
            Valider la Commande
          </button>
          <button
            onClick={() => {
              setOrderNote(undefined);
              setIsNoteComplete(false);
              onClearCart();
            }}
            className="w-full bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 disabled:bg-gray-400"
            disabled={cart.length === 0}
          >
            Annuler
          </button>
        </div>
      </div>

      <OrderNoteModal
        isOpen={isOrderNoteModalOpen}
        onClose={() => setIsOrderNoteModalOpen(false)}
        onSave={handleOrderNoteSave}
        initialNote={orderNote}
      />
    </>
  );
};

export default OrderSummary;
