import React, { createContext, useState, useContext, ReactNode, useEffect, useRef, useCallback } from 'react';
import { GlobalNotification, Order, Product } from '../types';
import { useOrders } from './OrderContext';
import { useProducts } from './ProductContext';
import { useInvoices } from './InvoiceContext';
import { useAuth } from './AuthContext';
import { usePermissions } from './PermissionsContext';

// Assurez-vous que ce fichier se trouve bien dans le dossier /public de votre projet
const notificationSound = '/commande.mp3';

interface GlobalNotificationContextType {
  notifications: GlobalNotification[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

const GlobalNotificationContext = createContext<GlobalNotificationContextType | undefined>(undefined);

const getInitialNotifications = (): GlobalNotification[] => {
    try {
        const stored = localStorage.getItem('appGlobalNotifications');
        if (stored) return JSON.parse(stored);
    } catch(e) { console.error("Failed to parse notifications from localStorage", e); }
    return [];
};

export const GlobalNotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<GlobalNotification[]>(getInitialNotifications);
    const { orders } = useOrders();
    const { products } = useProducts();
    const { invoices } = useInvoices();
    const { currentUser } = useAuth();
    const { hasPermission } = usePermissions();
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const prevOrdersRef = useRef<Order[]>(orders);
    const prevProductsRef = useRef<Product[]>(products);
    const isInitialLoad = useRef(true);

    useEffect(() => {
        if (!currentUser) {
            setNotifications([]);
            localStorage.removeItem('appGlobalNotifications');
            isInitialLoad.current = true;
        }
    }, [currentUser]);

    const playNotificationSound = useCallback(() => {
        if (!audioRef.current) {
            audioRef.current = new Audio(notificationSound);
        }
        audioRef.current.play().catch(error => console.warn("La lecture audio a échoué (interaction utilisateur requise par le navigateur).", error));
    }, []);

    const addNotification = useCallback((newNotif: Omit<GlobalNotification, 'id' | 'timestamp' | 'isRead'>) => {
        setNotifications(prev => {
            const newFullNotif: GlobalNotification = { ...newNotif, id: `${newNotif.type}-${Date.now()}`, timestamp: Date.now(), isRead: false };
            if (prev.some(n => n.message === newFullNotif.message && !n.isRead)) { return prev; }
            return [newFullNotif, ...prev];
        });
    }, []);

    useEffect(() => {
        if (!currentUser || !hasPermission(currentUser.role, 'orders.view.all')) return;

        if (isInitialLoad.current && orders.length > 0) {
            isInitialLoad.current = false;
            prevOrdersRef.current = orders;
            prevProductsRef.current = products;
            return;
        }
        
        const newOrders = orders.filter(o => !prevOrdersRef.current.some(po => po.id === o.id));

        if (newOrders.length > 0) {
            console.log(`${newOrders.length} nouvelle(s) commande(s) détectée(s) !`);
            const newPendingOrders = newOrders.filter(o => o.status === 'En attente');
            
            if (newPendingOrders.length > 0) {
                newPendingOrders.forEach(order => {
                    addNotification({ type: 'new_order', message: `Nouvelle commande reçue: ${order.id}`, link: `/commandes/consulter/${order.id}` });
                });
                if (['Reception', 'Admin', 'Gérant'].includes(currentUser.role)) {
                    playNotificationSound();
                }
            }
        }
        
        if (hasPermission(currentUser.role, 'stock.view')) {
            products.forEach(p => {
                const prevProduct = prevProductsRef.current.find(pp => pp.id === p.id);
                const availableStock = p.stock - p.reservedStock;
                const prevAvailableStock = prevProduct ? prevProduct.stock - prevProduct.reservedStock : availableStock + 1;
                if (p.stockThreshold && availableStock <= p.stockThreshold && prevAvailableStock > p.stockThreshold) {
                    addNotification({ type: 'low_stock', message: `Stock bas pour ${p.name}. Dispo: ${availableStock}`, link: `/stock/liste` });
                }
            });
        }
        
        if (hasPermission(currentUser.role, 'invoices.view')) {
            const today = new Date().toISOString().split('T')[0];
            invoices.forEach(inv => {
                if (inv.status !== 'Payée' && inv.dueDate < today) {
                    if (!notifications.some(n => n.link === `/factures/consulter/${inv.id}` && !n.isRead)) {
                        addNotification({ type: 'overdue_invoice', message: `Facture ${inv.id} en retard.`, link: `/factures/consulter/${inv.id}` });
                    }
                }
            });
        }
        
        prevOrdersRef.current = orders;
        prevProductsRef.current = products;
    }, [orders, products, invoices, currentUser, hasPermission, addNotification, playNotificationSound, notifications]);

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem('appGlobalNotifications', JSON.stringify(notifications));
        }
    }, [notifications, currentUser]);

    const markAsRead = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    const markAllAsRead = () => setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));

    return (
        <GlobalNotificationContext.Provider value={{ notifications, markAsRead, markAllAsRead }}>
            {children}
        </GlobalNotificationContext.Provider>
    );
};

export const useGlobalNotification = (): GlobalNotificationContextType => {
  const context = useContext(GlobalNotificationContext);
  if (context === undefined) { throw new Error('useGlobalNotification must be used within a GlobalNotificationProvider'); }
  return context;
};