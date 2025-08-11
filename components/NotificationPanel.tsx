
import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGlobalNotification } from '../context/GlobalNotificationContext';
import { GlobalNotification } from '../types';
import { ArchiveBoxIcon, DocumentTextIcon, ExclamationTriangleIcon, XMarkIcon } from './icons/Icons';

interface NotificationPanelProps {
    closePanel: () => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ closePanel }) => {
    const { notifications, markAsRead, markAllAsRead } = useGlobalNotification();
    const navigate = useNavigate();
    const panelRef = useRef<HTMLDivElement>(null);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
                const bellButton = document.getElementById('notification-bell');
                if (bellButton && !bellButton.contains(event.target as Node)) {
                    closePanel();
                }
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [closePanel]);


    const handleNotificationClick = (notification: GlobalNotification) => {
        markAsRead(notification.id);
        navigate(notification.link);
        closePanel();
    };

    const getIcon = (type: GlobalNotification['type']) => {
        switch(type) {
            case 'new_order': return <DocumentTextIcon className="h-6 w-6 text-blue-500" />;
            case 'low_stock': return <ArchiveBoxIcon className="h-6 w-6 text-yellow-500" />;
            case 'overdue_invoice': return <ExclamationTriangleIcon className="h-6 w-6 text-red-500" />;
            default: return null;
        }
    };

    const sortedNotifications = [...notifications].sort((a, b) => b.timestamp - a.timestamp);

    return (
        <div ref={panelRef} className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-50 ring-1 ring-black ring-opacity-5 flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <h3 className="font-semibold text-gray-800 dark:text-white">Notifications</h3>
                {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="text-sm text-lime-600 dark:text-lime-400 hover:underline">
                        Tout marquer comme lu
                    </button>
                )}
                 <button onClick={closePanel} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Fermer">
                    <XMarkIcon className="h-5 w-5" />
                </button>
            </div>
            <div className="overflow-y-auto">
                {sortedNotifications.length > 0 ? (
                    <ul>
                        {sortedNotifications.map(n => (
                            <li key={n.id} className={`border-b border-gray-200 dark:border-gray-700 last:border-0 ${!n.isRead ? 'bg-lime-50 dark:bg-lime-900/20' : ''}`}>
                                <button onClick={() => handleNotificationClick(n)} className="w-full text-left p-4 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-start gap-3">
                                    <div className="flex-shrink-0 mt-1">{getIcon(n.type)}</div>
                                    <div>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">{n.message}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            {new Date(n.timestamp).toLocaleString('fr-FR')}
                                        </p>
                                    </div>
                                    {!n.isRead && <div className="ml-auto mt-1 flex-shrink-0 w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">Aucune notification pour le moment.</p>
                )}
            </div>
        </div>
    );
};

export default NotificationPanel;
