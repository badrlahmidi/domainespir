
import React, { createContext, useState, useContext, ReactNode, useEffect, useRef, useCallback } from 'react';
import { GlobalNotification } from '../../types';
import { useOrders } from './OrderContext';
import { useProducts } from './ProductContext';
import { useInvoices } from './InvoiceContext';
import { useAuth } from './AuthContext';
import { usePermissions } from './PermissionsContext';

const notificationSound = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTSEUAAAABA1NYWVAAAAFBTUFXqsLogID8/yv/8/w/24eMyAWwGgS4AqThA/iIMdC8H+GPwq/HDsV/fg/A+H/3+v/5+/z//w8BEQkJA/3/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg3A/v/9/v//v/+//l/////5/+//j/+//h/+///+v/7//f/6//n//v///w8rJg-AQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBA...';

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

    const prevOrdersRef = useRef(orders);
    const prevProductsRef = useRef(products);

    const playNotificationSound = useCallback(() => {
        if (!audioRef.current) {
            audioRef.current = new Audio(notificationSound);
        }
        audioRef.current.play().catch(error => console.log("Audio play failed", error));
    }, []);

    const addNotification = useCallback((newNotif: Omit<GlobalNotification, 'id' | 'timestamp' | 'isRead'>) => {
        setNotifications(prev => {
            const newFullNotif: GlobalNotification = {
                ...newNotif,
                id: `${newNotif.type}-${Date.now()}`,
                timestamp: Date.now(),
                isRead: false
            };
            // Avoid duplicate unread notifications
            if (prev.some(n => n.message === newFullNotif.message && !n.isRead)) {
                return prev;
            }
            return [newFullNotif, ...prev];
        });
    }, []);

    // Effect for checking for new notifications
    useEffect(() => {
        if (!currentUser) return;

        // New Orders
        if (hasPermission(currentUser.role, 'orders.view.all')) {
            const newOrders = orders.filter(o => !prevOrdersRef.current.some(po => po.id === o.id) && o.status === 'En attente');
            if (newOrders.length > 0) {
                newOrders.forEach(order => {
                    addNotification({
                        type: 'new_order',
                        message: `Nouvelle commande reçue: ${order.id}`,
                        link: `/commandes/consulter/${order.id}`
                    });
                });
                if (currentUser.role === 'Reception') {
                    playNotificationSound();
                }
            }
        }

        // Low Stock
        if (hasPermission(currentUser.role, 'stock.view')) {
            products.forEach(p => {
                const prevProduct = prevProductsRef.current.find(pp => pp.id === p.id);
                const availableStock = p.stock - p.reservedStock;
                const prevAvailableStock = prevProduct ? prevProduct.stock - prevProduct.reservedStock : availableStock + 1;
                if (p.stockThreshold && availableStock <= p.stockThreshold && prevAvailableStock > p.stockThreshold) {
                    addNotification({
                        type: 'low_stock',
                        message: `Stock bas pour ${p.name}. Dispo: ${availableStock}`,
                        link: `/stock/liste`
                    });
                }
            });
        }
        
        // Overdue Invoices
        if (hasPermission(currentUser.role, 'invoices.view')) {
            const today = new Date().toISOString().split('T')[0];
            invoices.forEach(inv => {
                if (inv.status !== 'Payée' && inv.dueDate < today) {
                    // Check if there's already an unread notification for this invoice
                    const existingNotif = notifications.find(n => n.link === `/factures/consulter/${inv.id}` && !n.isRead);
                    if (!existingNotif) {
                        addNotification({
                            type: 'overdue_invoice',
                            message: `Facture ${inv.id} en retard.`,
                            link: `/factures/consulter/${inv.id}`
                        });
                    }
                }
            });
        }
        
        prevOrdersRef.current = orders;
        prevProductsRef.current = products;
    }, [orders, products, invoices, currentUser, hasPermission, addNotification, playNotificationSound, notifications]);

    useEffect(() => {
        localStorage.setItem('appGlobalNotifications', JSON.stringify(notifications));
    }, [notifications]);

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    return (
        <GlobalNotificationContext.Provider value={{ notifications, markAsRead, markAllAsRead }}>
            {children}
        </GlobalNotificationContext.Provider>
    );
};

export const useGlobalNotification = (): GlobalNotificationContextType => {
  const context = useContext(GlobalNotificationContext);
  if (context === undefined) {
    throw new Error('useGlobalNotification must be used within a GlobalNotificationProvider');
  }
  return context;
};
