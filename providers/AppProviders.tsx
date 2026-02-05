/**
 * AppProviders - Centralized provider composition
 *
 * This file composes all the React context providers in the correct order.
 * Order matters: providers at the bottom of the tree can consume contexts from above.
 */
import React, { ReactNode } from 'react';
import { HashRouter } from 'react-router-dom';

// Core providers (no dependencies)
import { ThemeProvider } from '../context/ThemeContext';
import { NotificationProvider } from '../context/NotificationContext';

// Auth & Permissions (depends on Notification)
import { AuthProvider } from '../context/AuthContext';
import { PermissionsProvider } from '../context/PermissionsContext';

// Settings (depends on Auth, Notification)
import { SettingsProvider } from '../context/SettingsContext';

// Data providers - Base level (ProductProvider avant CategoryProvider : CategoryContext utilise useProducts)
import { TaxProvider } from '../context/TaxContext';
import { ProductProvider } from '../context/ProductContext';
import { CategoryProvider } from '../context/CategoryContext';
import { StockProvider } from '../context/StockContext';
import { ClientProvider } from '../context/ClientContext';

// Data providers - Depends on Products/Clients
import { FollowUpProvider } from '../context/FollowUpContext';
import { OrderProvider } from '../context/OrderContext';

// Data providers - Depends on Orders
import { DeliveryNoteProvider } from '../context/DeliveryNoteContext';
import { InvoiceProvider } from '../context/InvoiceContext';
import { CreditNoteProvider } from '../context/CreditNoteContext';
import { PaymentScheduleProvider } from '../context/PaymentScheduleContext';

// Global notifications (depends on all above)
import { GlobalNotificationProvider } from '../context/GlobalNotificationContext';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Helper type for provider components
 */
type ProviderComponent = React.FC<{ children: ReactNode }>;

/**
 * Composes multiple providers into a single component tree
 * Providers are applied from first to last (first = outermost)
 */
function composeProviders(
  providers: ProviderComponent[],
  children: ReactNode
): ReactNode {
  return providers.reduceRight(
    (acc, Provider) => <Provider>{acc}</Provider>,
    children
  );
}

/**
 * All application providers in the correct order
 * Order: outermost (index 0) → innermost (last index)
 */
const providers: ProviderComponent[] = [
  // Core (no deps)
  ThemeProvider,
  NotificationProvider,

  // Auth layer
  AuthProvider,
  PermissionsProvider,
  SettingsProvider,

  // Base data layer
  TaxProvider,
  ProductProvider,
  CategoryProvider,
  StockProvider,
  ClientProvider,

  // Order-related layer
  FollowUpProvider,
  OrderProvider,

  // Document layer (depends on Orders)
  DeliveryNoteProvider,
  InvoiceProvider,
  CreditNoteProvider,
  PaymentScheduleProvider,

  // Global notifications (topmost - can access all)
  GlobalNotificationProvider,
];

/**
 * AppProviders component
 * Wraps the application with all necessary context providers
 */
export function AppProviders({ children }: AppProvidersProps): JSX.Element {
  return (
    <HashRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      {composeProviders(providers, children)}
    </HashRouter>
  );
}

export default AppProviders;
