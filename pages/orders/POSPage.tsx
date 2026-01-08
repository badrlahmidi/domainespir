import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import { useClients } from '../../context/ClientContext';
import { useOrders } from '../../context/OrderContext';
import { useNotification } from '../../context/NotificationContext';
import { useSettings } from '../../context/SettingsContext';
import { Product } from '../../types/product';
import { Client } from '../../types/client';
import {
  MagnifyingGlassIcon,
  ShoppingCartIcon,
  TrashIcon,
  PlusIcon,
  MinusIcon,
  XMarkIcon,
  UserIcon,
  CheckIcon,
  Bars3Icon,
  CreditCardIcon,
  BanknotesIcon,
} from '@heroicons/react/24/outline';
import { useTheme } from '../../context/ThemeContext';

interface CartItem {
  product: Product;
  quantity: number;
  price: number;
}

const POSPage: React.FC = () => {
  const navigate = useNavigate();
  const { products } = useProducts();
  const { clients } = useClients();
  const { addOrder } = useOrders();
  const { showNotification } = useNotification();
  const { settings } = useSettings();
  const { theme } = useTheme();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showClientModal, setShowClientModal] = useState(false);
  const [showCartMobile, setShowCartMobile] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'mixed'>('cash');
  const [clientSearch, setClientSearch] = useState('');

  // Catégories uniques
  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category || 'Autres'));
    return ['all', ...Array.from(cats)];
  }, [products]);

  // Filtrer produits
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = selectedCategory === 'all' || product.category === selectedCategory;
      return matchSearch && matchCategory && product.stock > 0;
    });
  }, [products, searchTerm, selectedCategory]);

  // Filtrer clients
  const filteredClients = useMemo(() => {
    return clients.filter(client =>
      client.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
      client.phone?.toLowerCase().includes(clientSearch.toLowerCase())
    );
  }, [clients, clientSearch]);

  // Calculs panier
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * (settings.defaultTaxRate / 100);
  const total = subtotal + tax;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Ajouter au panier
  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      updateQuantity(product.id, existingItem.quantity + 1);
    } else {
      setCart([...cart, { product, quantity: 1, price: product.price }]);
    }
  };

  // Mettre à jour quantité
  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const product = products.find(p => p.id === productId);
    if (product && newQuantity > product.stock) {
      showNotification('Stock insuffisant', 'error');
      return;
    }
    setCart(cart.map(item =>
      item.product.id === productId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  // Retirer du panier
  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  // Vider panier
  const clearCart = () => {
    setCart([]);
    setSelectedClient(null);
  };

  // Finaliser commande
  const handleCheckout = async () => {
    if (cart.length === 0) {
      showNotification('Le panier est vide', 'error');
      return;
    }

    if (!selectedClient) {
      showNotification('Veuillez sélectionner un client', 'error');
      setShowClientModal(true);
      return;
    }

    try {
      const orderData = {
        clientId: selectedClient.id,
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity,
          price: item.price,
        })),
        subtotal,
        tax,
        total,
        status: 'pending' as const,
        paymentMethod,
        date: new Date().toISOString(),
      };

      await addOrder(orderData);
      showNotification('Commande créée avec succès', 'success');
      clearCart();
      navigate('/commandes/liste');
    } catch (error) {
      showNotification('Erreur lors de la création de la commande', 'error');
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900 overflow-hidden">
      {/* Header Mobile */}
      <div className="lg:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <ShoppingCartIcon className="h-6 w-6 text-lime-600" />
          Point de Vente
        </h1>
        <button
          onClick={() => setShowCartMobile(true)}
          className="relative p-2 bg-lime-600 text-white rounded-lg"
        >
          <ShoppingCartIcon className="h-6 w-6" />
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {itemCount}
            </span>
          )}
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Section Produits */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Barre de recherche et filtres */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 space-y-3">
            {/* Recherche */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un produit..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white text-base"
              />
            </div>

            {/* Catégories horizontales */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-lime-600 text-white shadow-md'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {cat === 'all' ? 'Tous' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grille de produits */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border-2 border-gray-200 dark:border-gray-700 hover:border-lime-500 dark:hover:border-lime-500 transition-all hover:shadow-lg active:scale-95"
                >
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-24 md:h-32 object-cover rounded-lg mb-2"
                    />
                  )}
                  <h3 className="font-semibold text-sm md:text-base text-gray-900 dark:text-white mb-1 line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-lg md:text-xl font-bold text-lime-600 mb-1">
                    {product.price.toFixed(2)} {settings.currency || 'MAD'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Stock: {product.stock}
                  </p>
                </button>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <ShoppingCartIcon className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-500 dark:text-gray-400">Aucun produit trouvé</p>
              </div>
            )}
          </div>
        </div>

        {/* Panier Desktop */}
        <div className="hidden lg:flex w-96 xl:w-[420px] border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-col">
          <CartSection
            cart={cart}
            selectedClient={selectedClient}
            setShowClientModal={setShowClientModal}
            updateQuantity={updateQuantity}
            removeFromCart={removeFromCart}
            clearCart={clearCart}
            subtotal={subtotal}
            tax={tax}
            total={total}
            settings={settings}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            handleCheckout={handleCheckout}
          />
        </div>
      </div>

      {/* Modal Panier Mobile */}
      {showCartMobile && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <div className="bg-white dark:bg-gray-800 w-full h-[90vh] rounded-t-3xl flex flex-col animate-slideUp">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Panier</h2>
              <button
                onClick={() => setShowCartMobile(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <XMarkIcon className="h-6 w-6 text-gray-500" />
              </button>
            </div>
            <CartSection
              cart={cart}
              selectedClient={selectedClient}
              setShowClientModal={setShowClientModal}
              updateQuantity={updateQuantity}
              removeFromCart={removeFromCart}
              clearCart={clearCart}
              subtotal={subtotal}
              tax={tax}
              total={total}
              settings={settings}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              handleCheckout={() => {
                handleCheckout();
                setShowCartMobile(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Modal Sélection Client */}
      {showClientModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Sélectionner un client</h2>
              <button
                onClick={() => setShowClientModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <XMarkIcon className="h-6 w-6 text-gray-500" />
              </button>
            </div>

            <div className="p-4">
              <input
                type="text"
                placeholder="Rechercher un client..."
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
              {filteredClients.map(client => (
                <button
                  key={client.id}
                  onClick={() => {
                    setSelectedClient(client);
                    setShowClientModal(false);
                    setClientSearch('');
                  }}
                  className="w-full text-left p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-lime-500 dark:hover:border-lime-500 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-lime-100 dark:bg-lime-900 flex items-center justify-center">
                      <UserIcon className="h-5 w-5 text-lime-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white">{client.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{client.phone}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Composant Panier réutilisable
interface CartSectionProps {
  cart: CartItem[];
  selectedClient: Client | null;
  setShowClientModal: (show: boolean) => void;
  updateQuantity: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  subtotal: number;
  tax: number;
  total: number;
  settings: any;
  paymentMethod: 'cash' | 'card' | 'mixed';
  setPaymentMethod: (method: 'cash' | 'card' | 'mixed') => void;
  handleCheckout: () => void;
}

const CartSection: React.FC<CartSectionProps> = ({
  cart,
  selectedClient,
  setShowClientModal,
  updateQuantity,
  removeFromCart,
  clearCart,
  subtotal,
  tax,
  total,
  settings,
  paymentMethod,
  setPaymentMethod,
  handleCheckout,
}) => {
  return (
    <>
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white hidden lg:block">Panier</h2>
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              <TrashIcon className="h-4 w-4" />
              Vider
            </button>
          )}
        </div>

        <button
          onClick={() => setShowClientModal(true)}
          className="w-full p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-lime-500 dark:hover:border-lime-500 transition-colors"
        >
          {selectedClient ? (
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-lime-100 dark:bg-lime-900 flex items-center justify-center">
                <UserIcon className="h-5 w-5 text-lime-600" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-semibold text-gray-900 dark:text-white">{selectedClient.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{selectedClient.phone}</p>
              </div>
              <CheckIcon className="h-5 w-5 text-lime-600" />
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-gray-500 dark:text-gray-400">
              <UserIcon className="h-5 w-5" />
              <span>Sélectionner un client</span>
            </div>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cart.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingCartIcon className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Panier vide</p>
          </div>
        ) : (
          cart.map(item => (
            <div key={item.product.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
              <div className="flex gap-3 mb-2">
                {item.product.imageUrl && (
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1">
                  <h4 className="font-semibold text-sm text-gray-900 dark:text-white">{item.product.name}</h4>
                  <p className="text-lime-600 font-bold">
                    {item.price.toFixed(2)} {settings.currency || 'MAD'}
                  </p>
                </div>
                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="text-red-500 hover:text-red-600 p-1"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    className="h-8 w-8 rounded-full bg-white dark:bg-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-500 border border-gray-300 dark:border-gray-500"
                  >
                    <MinusIcon className="h-4 w-4 text-gray-600 dark:text-white" />
                  </button>
                  <span className="w-12 text-center font-bold text-gray-900 dark:text-white">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    className="h-8 w-8 rounded-full bg-lime-600 flex items-center justify-center hover:bg-lime-700 text-white"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                </div>
                <p className="font-bold text-gray-900 dark:text-white">
                  {(item.price * item.quantity).toFixed(2)} {settings.currency || 'MAD'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {cart.length > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-4">
          {/* Mode de paiement */}
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Mode de paiement</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`p-3 rounded-lg border-2 flex flex-col items-center gap-1 transition-colors ${
                  paymentMethod === 'cash'
                    ? 'border-lime-600 bg-lime-50 dark:bg-lime-900/20'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                }`}
              >
                <BanknotesIcon className="h-5 w-5" />
                <span className="text-xs">Espèces</span>
              </button>
              <button
                onClick={() => setPaymentMethod('card')}
                className={`p-3 rounded-lg border-2 flex flex-col items-center gap-1 transition-colors ${
                  paymentMethod === 'card'
                    ? 'border-lime-600 bg-lime-50 dark:bg-lime-900/20'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                }`}
              >
                <CreditCardIcon className="h-5 w-5" />
                <span className="text-xs">Carte</span>
              </button>
              <button
                onClick={() => setPaymentMethod('mixed')}
                className={`p-3 rounded-lg border-2 flex flex-col items-center gap-1 transition-colors ${
                  paymentMethod === 'mixed'
                    ? 'border-lime-600 bg-lime-50 dark:bg-lime-900/20'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                }`}
              >
                <Bars3Icon className="h-5 w-5" />
                <span className="text-xs">Mixte</span>
              </button>
            </div>
          </div>

          {/* Totaux */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Sous-total</span>
              <span>{subtotal.toFixed(2)} {settings.currency || 'MAD'}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>TVA ({settings.defaultTaxRate}%)</span>
              <span>{tax.toFixed(2)} {settings.currency || 'MAD'}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
              <span>Total</span>
              <span>{total.toFixed(2)} {settings.currency || 'MAD'}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            className="w-full py-4 bg-lime-600 hover:bg-lime-700 text-white font-bold rounded-xl transition-colors active:scale-95 shadow-lg"
          >
            Finaliser la commande
          </button>
        </div>
      )}
    </>
  );
};

export default POSPage;