import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import {
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon,
} from '../components/icons/Icons';

type NotificationType = 'success' | 'error' | 'info';

interface Notification {
  id: number;
  message: string;
  type: NotificationType;
}

interface NotificationContextType {
  showNotification: (message: string, type: NotificationType) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

const NotificationToast: React.FC<{
  notification: Notification;
  onDismiss: (id: number) => void;
}> = ({ notification, onDismiss }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      // After setting to exit, wait for animation to complete before removing from DOM
      setTimeout(() => {
        onDismiss(notification.id);
      }, 500); // This duration should match the transition duration
    }, 3000); // Display the notification for 3 seconds

    return () => clearTimeout(timer);
  }, [notification.id, onDismiss]);

  const baseClasses =
    'flex items-center w-full max-w-xs p-4 space-x-4 text-gray-500 bg-white divide-x divide-gray-200 rounded-lg shadow-lg dark:text-gray-400 dark:divide-gray-700 dark:bg-gray-800 transition-opacity duration-500';
  const stateClasses = isExiting ? 'opacity-0' : 'opacity-100';

  const typeClasses = {
    success: 'text-lime-500',
    error: 'text-red-500',
    info: 'text-blue-500',
  };
  const Icon = {
    success: CheckCircleIcon,
    error: XCircleIcon,
    info: InformationCircleIcon,
  }[notification.type];

  return (
    <div className={`${baseClasses} ${stateClasses}`} role="alert">
      <div className={`p-2 rounded-lg ${typeClasses[notification.type]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="pl-4 text-sm font-normal">{notification.message}</div>
    </div>
  );
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const idCounter = useRef(0);

  const showNotification = useCallback(
    (message: string, type: NotificationType) => {
      const newNotification = {
        id: idCounter.current++,
        message,
        type,
      };
      setNotifications(prev => [...prev, newNotification]);
    },
    []
  );

  const dismissNotification = useCallback((id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 space-y-2">
        {notifications.map(n => (
          <NotificationToast
            key={n.id}
            notification={n}
            onDismiss={dismissNotification}
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      'useNotification must be used within a NotificationProvider'
    );
  }
  return context;
};
