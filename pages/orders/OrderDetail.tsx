import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Product, CartItem, Client, Order, TaxRate } from '../../types';
import ProductCard from '../pos/ProductCard';
import OrderSummary from '../pos/OrderSummary';
import QuantityModal from '../pos/QuantityModal';
import ClientSearchModal from '../pos/ClientSearchModal';
import { useOrders } from '../../context/OrderContext';
import { useClients } from '../../context/ClientContext';
import { useProducts } from '../../context/ProductContext';
import { useTax } from '../../context/TaxContext';
import { useNotification } from '../../context/NotificationContext';

const OrderDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { getOrderById, updateOrder } = useOrders();
    const { products } = useProducts();
    const { clients } = useClients();
    const { taxRates, getDefaultTaxRate } = useTax();
    const { showNotification } = useNotification();

    const [order, setOrder] = useState<Order | null>(null);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [globalDiscount, setGlobalDiscount] = useState<number>(0);
    
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    
    const [isQuantityModalOpen, setIsQuantityModalOpen] = useState(false);
    const [isClientModalOpen, setIsClientModalOpen] = useState(false);
    const [modalProduct, setModalProduct] = useState<Product | null>(null);
    const [modalProductTax, setModalProductTax] = useState<TaxRate | null>(null);

    useEffect(() => {
        const orderData = getOrderById(id!);
        if (orderData) {
            if (orderData.status !== 'En attente') {
                showNotification("Les commandes validées ne peuvent pas être modifiées.", 'info');
                navigate(`/commandes/consulter/${id}`);
                return;
            }
            setOrder(orderData);
            setCart(orderData.items);
            setSelectedClient(orderData.client);
            setGlobalDiscount(orderData.globalDiscount || 0);
        } else {
            showNotification("Commande non trouvée", 'error');
            navigate('/commandes/liste');
        }
    }, [id, getOrderById, navigate, showNotification]);

    const handleProductSelect = (product: Product) => {
        const tax = taxRates.find(t => t.id === product.taxRateId) || getDefaultTaxRate();
        if (!tax) {
            showNotification("Aucun taux de taxe configuré pour ce produit ou par défaut.", 'error');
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
    };

    const handleSaveChanges = (subtotal: number, taxTotal: number, total: number, globalDisc: number) => {
        if (!selectedClient || !order) {
            showNotification("Les informations de la commande sont incomplètes.", 'error');
            return;
        }
        updateOrder({
            ...order,
            items: cart,
            client: selectedClient,
            subtotal,
            taxTotal,
            total,
            globalDiscount: globalDisc,
        });
        showNotification("Commande mise à jour avec succès !", 'success');
        navigate('/commandes/liste');
    };

    const categories = ['All', ...new Set(products.map(p => p.category))];
    const filteredProducts = products.filter(product => {
        const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const existingItemInCart = cart.find(item => item.id === modalProduct?.id);
    
    if (!order) {
        return <div className="text-center p-10">Chargement de la commande...</div>;
    }

    return (
        <>
            <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-6">
                {/* Products Grid */}
                <div className="lg:w-3/4 bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Modifier la Commande : {order.id}</h2>
                    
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
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {filteredProducts.map(product => (
                                <ProductCard key={product.id} product={product} onProductSelect={handleProductSelect} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Order Summary */}
                <div className="lg:w-1/4 flex flex-col">
                    <OrderSummary
                        cart={cart}
                        selectedClient={selectedClient}
                        globalDiscount={globalDiscount}
                        setGlobalDiscount={setGlobalDiscount}
                        onClientChangeClick={() => setIsClientModalOpen(true)}
                        onEditItem={handleEditCartItem}
                        onRemoveItem={handleRemoveItem}
                        onClearCart={() => setCart([])}
                        onValidateOrder={(subtotal, taxTotal, total, global) => handleSaveChanges(subtotal, taxTotal, total, global)}
                    />
                </div>
            </div>
            <QuantityModal 
                isOpen={isQuantityModalOpen}
                onClose={() => setIsQuantityModalOpen(false)}
                product={modalProduct}
                tax={modalProductTax}
                onAddToCart={handleAddToCart}
                existingItem={existingItemInCart}
            />
            <ClientSearchModal 
                isOpen={isClientModalOpen}
                onClose={() => setIsClientModalOpen(false)}
                clients={clients}
                onSelectClient={setSelectedClient}
            />
        </>
    );
};

export default OrderDetail;
