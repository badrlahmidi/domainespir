import React, { useState, useEffect, useMemo } from 'react';
import type { Product, CartItem, Client, TaxRate, OrderNote } from '../../types';
import ProductCard from './ProductCard';
import OrderSummary from './OrderSummary';
import QuantityModal from './QuantityModal';
import ClientSearchModal from './ClientSearchModal';
import { useOrders } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';
import { useClients } from '../../context/ClientContext';
import { useProducts } from '../../context/ProductContext';
import { useNotification } from '../../context/NotificationContext';
import { useTax } from '../../context/TaxContext';

const POS: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { products } = useProducts();
  const { clients } = useClients();
  const { taxRates, getDefaultTaxRate } = useTax();
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const [isQuantityModalOpen, setIsQuantityModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [modalProductTax, setModalProductTax] = useState<TaxRate | null>(null);
  
  const [globalDiscount, setGlobalDiscount] = useState(0);
  const [orderNote, setOrderNote] = useState<OrderNote | undefined>(undefined);

  const { addOrder } = useOrders();
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  const clientsForCommercial = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role !== 'Commercial') {
      return clients;
    }

    const assignedCities = currentUser.assignedCities?.map(c => c.toLowerCase().trim()) || [];
    const assignedTypes = currentUser.assignedClientTypes || [];
    
    const hasCityAssignment = assignedCities.length > 0;
    const hasTypeAssignment = assignedTypes.length > 0;

    if (!hasCityAssignment && !hasTypeAssignment) {
        return [];
    }

    return clients.filter(client => {
      const inAssignedCity = hasCityAssignment ? assignedCities.includes(client.city.toLowerCase().trim()) : false;
      const inAssignedType = hasTypeAssignment ? assignedTypes.includes(client.pvType) : false;

      if (hasCityAssignment && hasTypeAssignment) {
        return inAssignedCity && inAssignedType;
      }
      if (hasCityAssignment) {
        return inAssignedCity;
      }
      if (hasTypeAssignment) {
        return inAssignedType;
      }
      return false;
    });
  }, [clients, currentUser]);


  useEffect(() => {
    if (!selectedClient && clientsForCommercial.length > 0) {
      setSelectedClient(clientsForCommercial[0]);
    }
  }, [clientsForCommercial, selectedClient]);

  // Réinitialiser la note quand on change de client sélectionné
  useEffect(() => {
    if (selectedClient) {
      setOrderNote(undefined);
    }
  }, [selectedClient?.id]);

  const handleProductSelect = (product: Product) => {
    const availableStock = product.stock - product.reservedStock;
    if (availableStock <= 0) {
        showNotification("Ce produit est en rupture de stock disponible.", 'info');
        return;
    }
    const tax = taxRates.find(t => t.id === product.taxRateId) || getDefaultTaxRate();
    if (!tax) {
      showNotification("Aucun taux de taxe configuré pour ce produit ou par défaut. Veuillez configurer les taxes dans les paramètres.", 'error');
      return;
    }

    setModalProduct(product);
    setModalProductTax(tax);
    setIsQuantityModalOpen(true);
  };
  
  const handleAddToCart = (newItem: CartItem) => {
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(item => item.id === newItem.id);
      if (existingItemIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex] = newItem;
        return updatedCart;
      }
      return [...prevCart, newItem];
    });
  };

  const handleRemoveItem = (productId: number) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };
  
  const handleEditCartItem = (item: CartItem) => {
      const tax = taxRates.find(t => t.rate === item.taxRate && t.name === item.taxName) || getDefaultTaxRate();
      setModalProduct(item);
      setModalProductTax(tax);
      setIsQuantityModalOpen(true);
  }

  const clearCart = () => {
    setCart([]);
    setGlobalDiscount(0);
    setOrderNote(undefined); // vider la note si on annule
  };

  const handleValidateOrder = (subtotal: number, taxTotal: number, total: number, discount: number, note?: OrderNote) => {
    if (!selectedClient) {
      showNotification("Veuillez sélectionner un client.", 'error');
      return;
    }
    const finalNote = note ?? orderNote;
    addOrder(cart, selectedClient, subtotal, taxTotal, total, currentUser!.name, discount, finalNote);
    clearCart();
  };

  const categories = ['All', ...new Set(products.map(p => p.category))];

  const filteredProducts = products.filter(product => {
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
  });

  const existingItemInCart = cart.find(item => item.id === modalProduct?.id);

  return (
    <>
      <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-6">
        <div className="lg:w-3/4 bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Produits</h2>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <input 
                  type="text" 
                  placeholder="Rechercher un produit..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-lime-500"
              />
              <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full sm:w-auto p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-lime-500"
              >
                  {categories.map(cat => <option key={cat} value={cat}>{cat === 'All' ? 'Toutes les catégories' : cat}</option>)}
              </select>
          </div>

          <div className="flex-grow overflow-y-auto -mr-2 pr-2">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl-grid-cols-5 gap-4">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} onProductSelect={handleProductSelect} />
                ))}
              </div>
          </div>
        </div>

        <div className="lg:w-1/4 flex flex-col">
          <OrderSummary
            cart={cart}
            selectedClient={selectedClient}
            globalDiscount={globalDiscount}
            setGlobalDiscount={setGlobalDiscount}
            onClientChangeClick={() => setIsClientModalOpen(true)}
            onEditItem={handleEditCartItem}
            onRemoveItem={handleRemoveItem}
            onClearCart={clearCart}
            onValidateOrder={(s, t, tot, d, n) => { setOrderNote(n); handleValidateOrder(s, t, tot, d, n); }}
          />
        </div>
      </div>
      <QuantityModal 
        isOpen={isQuantityModalOpen}
        onClose={() => setIsQuantityModalOpen(false)}
        product={modalProduct}
        tax={modalProductTax}
        client={selectedClient}
        onAddToCart={handleAddToCart}
        existingItem={existingItemInCart}
      />
      <ClientSearchModal 
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        clients={clientsForCommercial}
        onSelectClient={(c) => { setSelectedClient(c); setOrderNote(undefined); }}
      />
    </>
  );
};

export default POS;
