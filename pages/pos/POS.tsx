import React, { useState, useEffect, useMemo } from 'react';
import type { Product, CartItem, Client, TaxRate, OrderNote } from '@/types';
import ProductCard from './ProductCard';
import OrderSummary from './OrderSummary';
import QuantityModal from './QuantityModal';
import ClientSearchModal from './ClientSearchModal';
import OrderNoteModal from './OrderNoteModal'; // ✨ Récupéré
import { useOrders } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';
import { useClients } from '../../context/ClientContext';
import { useProducts } from '../../context/ProductContext';
import { useNotification } from '../../context/NotificationContext';
import { useTax } from '../../context/TaxContext';
import { DocumentTextIcon } from '../../components/icons/Icons';

const POS: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { products } = useProducts();
  const { clients } = useClients(); // Liste complète gérée par le contexte
  const { taxRates, getDefaultTaxRate } = useTax();
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [isQuantityModalOpen, setIsQuantityModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false); // ✨ État pour les notes

  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [modalProductTax, setModalProductTax] = useState<TaxRate | null>(null);

  const [globalDiscount, setGlobalDiscount] = useState(0);
  const [orderNote, setOrderNote] = useState<OrderNote | undefined>(undefined);

  const { addOrder } = useOrders();
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  // ✨ Filtrage pour les commerciaux - CORRIGÉ avec débogage complet
  const clientsForCommercial = useMemo(() => {
    if (!currentUser) return [];
    
    // DEBUG COMPLET: Afficher tout l'objet currentUser
    console.log('[POS DEBUG] ========================================');
    console.log('[POS DEBUG] currentUser complet:', JSON.stringify(currentUser, null, 2));
    console.log('[POS DEBUG] ========================================');
    
    // Les non-commerciaux voient tous les clients
    if (currentUser.role !== 'Commercial') {
      console.log('[POS DEBUG] Utilisateur non-commercial, affichage de tous les clients');
      return clients;
    }

    const assignedCities = currentUser.assignedCities || [];
    const assignedTypes = currentUser.assignedClientTypes || [];

    // DEBUG: Afficher les assignations du commercial
    console.log('[POS DEBUG] Commercial:', currentUser.name);
    console.log('[POS DEBUG] Villes assignées (count=' + assignedCities.length + '):', assignedCities);
    console.log('[POS DEBUG] Types assignés (count=' + assignedTypes.length + '):', assignedTypes);
    console.log('[POS DEBUG] Total clients disponibles:', clients.length);

    const hasCityAssignment = assignedCities.length > 0;
    const hasTypeAssignment = assignedTypes.length > 0;

    // Si aucune assignation, pas de clients visibles
    if (!hasCityAssignment && !hasTypeAssignment) {
      console.warn('[POS] Commercial sans assignation de villes/types - Aucun client visible');
      return [];
    }

    // Normaliser les villes assignées pour comparaison (lowercase + trim)
    const normalizedCities = assignedCities.map(c => (c || '').toLowerCase().trim()).filter(Boolean);
    
    // DEBUG: Afficher les villes uniques des clients
    const uniqueClientCities = [...new Set(clients.map(c => c.city).filter(Boolean))];
    const uniqueClientTypes = [...new Set(clients.map(c => c.pvType || c.type).filter(Boolean))];
    console.log('[POS DEBUG] Villes uniques des clients:', uniqueClientCities);
    console.log('[POS DEBUG] Types uniques des clients:', uniqueClientTypes);

    const filtered = clients.filter(client => {
      // Vérifier la ville (comparaison insensible à la casse)
      const clientCity = (client.city || '').toLowerCase().trim();
      const inAssignedCity = hasCityAssignment 
        ? normalizedCities.includes(clientCity) || normalizedCities.length === 0
        : true;

      // Vérifier le type (avec compatibilité pour les anciens types avec numéros)
      // Ex: "Pharmacie 1" assigné doit matcher "Pharmacie" du client
      const clientType = (client.pvType || client.type || '').toLowerCase().trim();
      const inAssignedType = hasTypeAssignment 
        ? assignedTypes.some(assignedType => {
            const normalizedAssigned = (assignedType || '').toLowerCase().trim();
            // Match exact
            if (normalizedAssigned === clientType) return true;
            // Match pour les types avec numéros (ex: "pharmacie 1" → "pharmacie")
            // Si le type assigné commence par le type client
            if (normalizedAssigned.startsWith(clientType + ' ')) return true;
            if (normalizedAssigned.startsWith(clientType)) return true;
            // Si le type client commence par le type assigné (sans le numéro)
            const assignedBase = normalizedAssigned.replace(/\s*\d+$/, '').trim();
            if (clientType === assignedBase) return true;
            return false;
          })
        : true;

      // Logique: si les deux filtres sont actifs, le client doit correspondre aux DEUX
      if (hasCityAssignment && hasTypeAssignment) {
        return inAssignedCity && inAssignedType;
      }
      if (hasCityAssignment) {
        return inAssignedCity;
      }
      if (hasTypeAssignment) {
        return inAssignedType;
      }
      
      return true;
    });

    console.log('[POS DEBUG] Clients après filtrage:', filtered.length);
    
    return filtered;
  }, [clients, currentUser]);

  useEffect(() => {
    if (!selectedClient && clientsForCommercial.length > 0) {
      setSelectedClient(clientsForCommercial[0]);
    }
  }, [clientsForCommercial, selectedClient]);

  const handleProductSelect = (product: Product) => {
    const availableStock = product.stock - product.reservedStock;
    if (availableStock <= 0) {
      showNotification('Ce produit est en rupture de stock.', 'info');
      return;
    }
    const tax =
      taxRates.find(t => t.id === product.taxRateId) || getDefaultTaxRate();
    if (!tax) {
      showNotification('Erreur de configuration taxe.', 'error');
      return;
    }

    setModalProduct(product);
    setModalProductTax(tax);
    setIsQuantityModalOpen(true);
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(
        item => item.id === newItem.id
      );
      if (existingItemIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex] = newItem;
        return updatedCart;
      }
      return [...prevCart, newItem];
    });
  };

  const handleValidateOrder = (
    subtotal: number,
    taxTotal: number,
    total: number,
    discount: number,
    note?: OrderNote
  ) => {
    if (!selectedClient) {
      showNotification('Veuillez sélectionner un client.', 'error');
      return;
    }
    const finalNote = note ?? orderNote;
    addOrder(
      cart,
      selectedClient,
      subtotal,
      taxTotal,
      total,
      currentUser!.name,
      discount,
      finalNote
    );
    clearCart();
    showNotification('Commande validée avec succès.', 'success');
  };

  const clearCart = () => {
    setCart([]);
    setGlobalDiscount(0);
    setOrderNote(undefined);
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory =
      selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-6">
        <div className="lg:w-3/4 bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
              Produits
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <input
              type="text"
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-lime-500"
            />
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="w-full sm:w-auto p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
            >
              {['All', ...new Set(products.map(p => p.category))].map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'Toutes les catégories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-grow overflow-y-auto pr-2">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onProductSelect={handleProductSelect}
                />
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
            onEditItem={item => {
              setModalProduct(item);
              setIsQuantityModalOpen(true);
            }}
            onRemoveItem={id => setCart(cart.filter(i => i.id !== id))}
            onClearCart={clearCart}
            onValidateOrder={handleValidateOrder}
            orderNote={orderNote} // Passage de la note à l'OrderSummary
          />
        </div>
      </div>

      {/* Modals */}
      <QuantityModal
        isOpen={isQuantityModalOpen}
        onClose={() => setIsQuantityModalOpen(false)}
        product={modalProduct}
        tax={modalProductTax}
        client={selectedClient}
        onAddToCart={handleAddToCart}
        existingItem={cart.find(item => item.id === modalProduct?.id)}
      />

      <ClientSearchModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        clients={clientsForCommercial}
        onSelectClient={c => {
          setSelectedClient(c);
          setOrderNote(undefined);
        }}
      />

      {/* ✨ OrderNoteModal intégré */}
      <OrderNoteModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        onSave={note => setOrderNote(note)}
        initialNote={orderNote}
      />
    </>
  );
};

export default POS;
