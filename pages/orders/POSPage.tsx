import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import { useClients } from '../../context/ClientContext';
import { useOrders } from '../../context/OrderContext';
import { useNotification } from '../../context/NotificationContext';
import { useSettings } from '../../context/SettingsContext';
import type { Product, Client } from '@/types';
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
  QrCodeIcon,
} from '@heroicons/react/24/outline';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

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
  const { currentUser } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showClientModal, setShowClientModal] = useState(false);
  const [showCartMobile, setShowCartMobile] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'mixed'>(
    'cash'
  );
  const [clientSearch, setClientSearch] = useState('');
  const [isPortrait, setIsPortrait] = useState(
    window.innerHeight > window.innerWidth
  );

  // Détecter orientation
  useEffect(() => {
    const handleResize = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Catégories uniques
  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category || 'Autres'));
    return ['all', ...Array.from(cats)];
  }, [products]);

  // Filtrer produits
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      return matchSearch && matchCategory && product.stock > 0;
    });
  }, [products, searchTerm, selectedCategory]);

  // Filtrer clients
  const filteredClients = useMemo(() => {
    return clients.filter(
      client =>
        client.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
        client.phone?.toLowerCase().includes(clientSearch.toLowerCase())
    );
  }, [clients, clientSearch]);

  // Calculs panier
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const tax = subtotal * (settings.defaultTaxRate / 100);
  const total = subtotal + tax;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Ajouter au panier
  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      updateQuantity(String(product.id), existingItem.quantity + 1);
    } else {
      setCart([...cart, { product, quantity: 1, price: product.price }]);
    }
    // Feedback visuel
    const button = document.querySelector(`[data-product-id="${product.id}"]`);
    if (button) {
      button.classList.add('scale-95');
      setTimeout(() => button.classList.remove('scale-95'), 150);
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
    setCart(
      cart.map(item =>
        item.product.id === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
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
      // Convertir le panier local en CartItem[] pour OrderContext
      const orderItems = cart.map(item => ({
        id: item.product.id,
        name: item.product.name,
        price: item.price,
        pph: item.product.pph || item.price,
        quantity: item.quantity,
        discount: 0,
        taxRate: settings.defaultTaxRate || 20,
        taxName: 'TVA 20%',
      }));

      await addOrder(
        orderItems as any,
        selectedClient,
        subtotal,
        tax,
        total,
        currentUser?.name || 'Inconnu',
        0
      );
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
      <div className="lg:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-3 py-2.5 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <h1 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <ShoppingCartIcon className="h-5 w-5 sm:h-6 sm:w-6 text-lime-600" />
          <span className="hidden sm:inline">Point de Vente</span>
          <span className="sm:hidden">POS</span>
        </h1>
        <button
          onClick={() => setShowCartMobile(true)}
          className="relative p-2 sm:p-2.5 bg-lime-600 text-white rounded-lg active:scale-95 transition-transform shadow-md"
        >
          <ShoppingCartIcon className="h-5 w-5 sm:h-6 sm:w-6" />
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
              {itemCount}
            </span>
          )}
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Section Produits */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Barre de recherche et filtres */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-2 sm:p-3 md:p-4 space-y-2 sm:space-y-3">
            {/* Recherche */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 md:py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
              />
            </div>

            {/* Catégories horizontales - Scrollable */}
            <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-hide snap-x snap-mandatory">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full whitespace-nowrap font-medium transition-all text-xs sm:text-sm snap-start ${
                    selectedCategory === cat
                      ? 'bg-lime-600 text-white shadow-md scale-105'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 active:scale-95'
                  }`}
                >
                  {cat === 'all' ? 'Tous' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grille de produits - Optimisée pour tous les écrans */}
          <div className="flex-1 overflow-y-auto p-2 sm:p-3 md:p-4">
            <div
              className={`grid gap-2 sm:gap-3 md:gap-4 ${
                isPortrait
                  ? 'grid-cols-2 sm:grid-cols-3' // Portrait: 2-3 colonnes
                  : 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6' // Paysage: 3-6 colonnes
              }`}
            >
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  data-product-id={product.id}
                  onClick={() => addToCart(product)}
                  className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl p-2 sm:p-3 md:p-4 border-2 border-gray-200 dark:border-gray-700 hover:border-lime-500 dark:hover:border-lime-500 transition-all hover:shadow-lg active:scale-95 transform"
                >
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-20 sm:h-24 md:h-28 lg:h-32 object-cover rounded-md sm:rounded-lg mb-1.5 sm:mb-2"
                      loading="lazy"
                    />
                  )}
                  <h3 className="font-semibold text-xs sm:text-sm md:text-base text-gray-900 dark:text-white mb-1 line-clamp-2 leading-tight">
                    {product.name}
                  </h3>
                  <p className="text-base sm:text-lg md:text-xl font-bold text-lime-600 mb-0.5 sm:mb-1">
                    {product.price.toFixed(2)}
                    <span className="text-xs sm:text-sm ml-1">
                      {settings.currency || 'MAD'}
                    </span>
                  </p>
                  <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
                    Stock: {product.stock}
                  </p>
                </button>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12 sm:py-16">
                <ShoppingCartIcon className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-gray-300 dark:text-gray-600 mb-3 sm:mb-4" />
                <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">
                  Aucun produit trouvé
                </p>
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

      {/* Modal Panier Mobile - Plein écran en portrait */}
      {showCartMobile && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <div
            className={`bg-white dark:bg-gray-800 w-full flex flex-col animate-slideUp ${
              isPortrait ? 'h-full rounded-t-none' : 'h-[92vh] rounded-t-3xl'
            }`}
          >
            <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sticky top-0 z-10">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                Panier ({itemCount})
              </h2>
              <button
                onClick={() => setShowCartMobile(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg active:scale-95 transition-transform"
              >
                <XMarkIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-500" />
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
              isMobile={true}
            />
          </div>
        </div>
      )}

      {/* Modal Sélection Client - Full screen en portrait mobile */}
      {showClientModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-0 sm:p-4">
          <div
            className={`bg-white dark:bg-gray-800 w-full flex flex-col ${
              isPortrait
                ? 'h-full rounded-none'
                : 'max-w-md max-h-[85vh] rounded-2xl'
            }`}
          >
            <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                Sélectionner un client
              </h2>
              <button
                onClick={() => setShowClientModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg active:scale-95 transition-transform"
              >
                <XMarkIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-500" />
              </button>
            </div>

            <div className="p-3 sm:p-4 bg-white dark:bg-gray-800 sticky top-[57px] sm:top-[65px] z-10">
              <input
                type="text"
                placeholder="Rechercher un client..."
                value={clientSearch}
                onChange={e => setClientSearch(e.target.value)}
                autoFocus
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
              />
            </div>

            <div className="flex-1 overflow-y-auto px-3 sm:px-4 pb-3 sm:pb-4 space-y-2">
              {filteredClients.map(client => (
                <button
                  key={client.id}
                  onClick={() => {
                    setSelectedClient(client);
                    setShowClientModal(false);
                    setClientSearch('');
                  }}
                  className="w-full text-left p-3 sm:p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-lime-500 dark:hover:border-lime-500 transition-all active:scale-98"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-lime-100 dark:bg-lime-900 flex items-center justify-center flex-shrink-0">
                      <UserIcon className="h-5 w-5 sm:h-6 sm:w-6 text-lime-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white truncate">
                        {client.name}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                        {client.phone}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
              {filteredClients.length === 0 && (
                <div className="text-center py-12">
                  <UserIcon className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Aucun client trouvé
                  </p>
                </div>
              )}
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
  isMobile?: boolean;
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
  isMobile = false,
}) => {
  return (
    <>
      <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white hidden lg:block">
            Panier
          </h2>
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs sm:text-sm text-red-600 hover:text-red-700 flex items-center gap-1 active:scale-95 transition-transform"
            >
              <TrashIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Vider
            </button>
          )}
        </div>

        <button
          onClick={() => setShowClientModal(true)}
          className="w-full p-2.5 sm:p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-lime-500 dark:hover:border-lime-500 transition-all active:scale-98"
        >
          {selectedClient ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-lime-100 dark:bg-lime-900 flex items-center justify-center flex-shrink-0">
                <UserIcon className="h-4 w-4 sm:h-5 sm:w-5 text-lime-600" />
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white truncate">
                  {selectedClient.name}
                </p>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                  {selectedClient.phone}
                </p>
              </div>
              <CheckIcon className="h-4 w-4 sm:h-5 sm:w-5 text-lime-600 flex-shrink-0" />
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-gray-500 dark:text-gray-400">
              <UserIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-xs sm:text-sm">Sélectionner un client</span>
            </div>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-3">
        {cart.length === 0 ? (
          <div className="text-center py-12 sm:py-16">
            <ShoppingCartIcon className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-gray-300 dark:text-gray-600 mb-3 sm:mb-4" />
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">
              Panier vide
            </p>
          </div>
        ) : (
          cart.map(item => (
            <div
              key={item.product.id}
              className="bg-gray-50 dark:bg-gray-700 rounded-lg p-2.5 sm:p-3"
            >
              <div className="flex gap-2 sm:gap-3 mb-2">
                {item.product.imageUrl && (
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover flex-shrink-0"
                    loading="lazy"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-xs sm:text-sm text-gray-900 dark:text-white line-clamp-2">
                    {item.product.name}
                  </h4>
                  <p className="text-lime-600 font-bold text-sm sm:text-base">
                    {item.price.toFixed(2)} {settings.currency || 'MAD'}
                  </p>
                </div>
                <button
                  onClick={() => removeFromCart(String(item.product.id))}
                  className="text-red-500 hover:text-red-600 p-1 self-start active:scale-95 transition-transform"
                >
                  <TrashIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    onClick={() =>
                      updateQuantity(String(item.product.id), item.quantity - 1)
                    }
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-white dark:bg-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-500 border border-gray-300 dark:border-gray-500 active:scale-95 transition-transform"
                  >
                    <MinusIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-600 dark:text-white" />
                  </button>
                  <span className="w-10 sm:w-12 text-center font-bold text-sm sm:text-base text-gray-900 dark:text-white">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(String(item.product.id), item.quantity + 1)
                    }
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-lime-600 flex items-center justify-center hover:bg-lime-700 text-white active:scale-95 transition-transform"
                  >
                    <PlusIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>
                </div>
                <p className="font-bold text-sm sm:text-base text-gray-900 dark:text-white">
                  {(item.price * item.quantity).toFixed(2)}{' '}
                  {settings.currency || 'MAD'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {cart.length > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700 p-3 sm:p-4 space-y-3 sm:space-y-4 bg-white dark:bg-gray-800 sticky bottom-0">
          {/* Mode de paiement */}
          <div>
            <p className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Mode de paiement
            </p>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`p-2 sm:p-3 rounded-lg border-2 flex flex-col items-center gap-0.5 sm:gap-1 transition-all active:scale-95 ${
                  paymentMethod === 'cash'
                    ? 'border-lime-600 bg-lime-50 dark:bg-lime-900/20 scale-105'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                }`}
              >
                <BanknotesIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-[10px] sm:text-xs font-medium">
                  Espèces
                </span>
              </button>
              <button
                onClick={() => setPaymentMethod('card')}
                className={`p-2 sm:p-3 rounded-lg border-2 flex flex-col items-center gap-0.5 sm:gap-1 transition-all active:scale-95 ${
                  paymentMethod === 'card'
                    ? 'border-lime-600 bg-lime-50 dark:bg-lime-900/20 scale-105'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                }`}
              >
                <CreditCardIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-[10px] sm:text-xs font-medium">
                  Carte
                </span>
              </button>
              <button
                onClick={() => setPaymentMethod('mixed')}
                className={`p-2 sm:p-3 rounded-lg border-2 flex flex-col items-center gap-0.5 sm:gap-1 transition-all active:scale-95 ${
                  paymentMethod === 'mixed'
                    ? 'border-lime-600 bg-lime-50 dark:bg-lime-900/20 scale-105'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                }`}
              >
                <Bars3Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-[10px] sm:text-xs font-medium">
                  Mixte
                </span>
              </button>
            </div>
          </div>

          {/* Totaux */}
          <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Sous-total</span>
              <span className="font-medium">
                {subtotal.toFixed(2)} {settings.currency || 'MAD'}
              </span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>TVA ({settings.defaultTaxRate}%)</span>
              <span className="font-medium">
                {tax.toFixed(2)} {settings.currency || 'MAD'}
              </span>
            </div>
            <div className="flex justify-between text-base sm:text-xl font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
              <span>Total</span>
              <span>
                {total.toFixed(2)} {settings.currency || 'MAD'}
              </span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            className="w-full py-3 sm:py-4 bg-lime-600 hover:bg-lime-700 text-white font-bold rounded-xl transition-all active:scale-98 shadow-lg text-sm sm:text-base"
          >
            Finaliser la commande
          </button>
        </div>
      )}
    </>
  );
};

export default POSPage;
