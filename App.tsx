import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import { AppProviders } from './providers/AppProviders';

// Pages
import Dashboard from './pages/Dashboard';
import PlaceholderPage from './pages/PlaceholderPage';
import LoginPage from './pages/auth/LoginPage';

// Client pages
import ClientList from './pages/clients/ClientList';
import AddClient from './pages/clients/AddClient';
import EditClient from './pages/clients/EditClient';
import ClientDetail from './pages/clients/ClientDetail';
import ImportClients from './pages/clients/ImportClients';
import ClientsMapPage from './pages/clients/ClientsMapPage';

// Product pages
import ProductList from './pages/products/ProductList';
import AddProduct from './pages/products/AddProduct';
import EditProduct from './pages/products/EditProduct';
import CategoryManager from './pages/products/CategoryManager';
import ImportProducts from './pages/products/ImportProducts';

// Stock pages
import StockList from './pages/stock/StockList';
import StockAdjustmentPage from './pages/stock/StockAdjustmentPage';

// Order pages
import POS from './pages/pos/POS';
import OrderList from './pages/orders/OrderList';
import OrderDetail from './pages/orders/OrderDetail';
import ViewOrderDetail from './pages/orders/ViewOrderDetail';
import FollowUpListPage from './pages/orders/FollowUpListPage';
import ConfigureRemindersPage from './pages/orders/ConfigureRemindersPage';

// Delivery note pages
import DeliveryNoteList from './pages/bl/DeliveryNoteList';
import ViewDeliveryNote from './pages/bl/ViewDeliveryNote';

// Invoice pages
import InvoiceList from './pages/invoices/InvoiceList';
import ViewInvoice from './pages/invoices/ViewInvoice';
import PaymentSchedulesPage from './pages/invoices/PaymentSchedulesPage';

// Credit note pages
import CreditNoteList from './pages/credit-notes/CreditNoteList';
import CreateCreditNote from './pages/credit-notes/CreateCreditNote';
import ViewCreditNote from './pages/credit-notes/ViewCreditNote';
import EditCreditNote from './pages/credit-notes/EditCreditNote';
import ClientNoteStatistics from './pages/credit-notes/ClientNoteStatistics';

// Visit pages
import MedicalVisitsPage from './pages/visits/MedicalVisitsPage';
import CreateVisitPage from './pages/visits/CreateVisitPage';
import VisitDetailsPage from './pages/visits/VisitDetailsPage';
import VisitEditPage from './pages/visits/VisitEditPage';
import VisitsMapPage from './pages/visits/VisitsMapPage';

// Settings pages
import SettingsLayout from './pages/settings/SettingsLayout';
import CompanyInfoPage from './pages/settings/CompanyInfoPage';
import UserManagementPage from './pages/settings/UserManagementPage';
import DocumentNumberingPage from './pages/settings/DocumentNumberingPage';
import DocumentAppearancePage from './pages/settings/DocumentAppearancePage';
import TaxManagementPage from './pages/settings/TaxManagementPage';
import PaymentMethodsPage from './pages/settings/PaymentMethodsPage';
import PermissionsPage from './pages/settings/PermissionsPage';

// Report pages
import ReportsLayout from './pages/reports/ReportsLayout';
import GlobalReport from './pages/reports/GlobalReport';
import SalesReport from './pages/reports/SalesReport';
import FinanceReport from './pages/reports/FinanceReport';
import StockReport from './pages/reports/StockReport';
import PaymentsReport from './pages/reports/PaymentsReport';

// Protected routes
import ProtectedRoute from './components/ProtectedRoute';
import ProtectedReportsRoute from './components/ProtectedReportsRoute';
import ProtectedSettingsRoute from './components/ProtectedSettingsRoute';

const AppContent: React.FC = () => (
  <ErrorBoundary>
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/clients/liste" element={<ClientList />} />
        <Route path="/clients/ajouter" element={<AddClient />} />
        <Route path="/clients/modifier/:id" element={<EditClient />} />
        <Route path="/clients/details/:id" element={<ClientDetail />} />
        <Route path="/clients/import" element={<ImportClients />} />
        <Route path="/clients/carte" element={<ClientsMapPage />} />

        <Route path="/articles/liste" element={<ProductList />} />
        <Route path="/articles/ajouter" element={<AddProduct />} />
        <Route path="/articles/modifier/:id" element={<EditProduct />} />
        <Route path="/articles/categories" element={<CategoryManager />} />
        <Route path="/articles/importer" element={<ImportProducts />} />

        <Route path="/stock/liste" element={<StockList />} />
        <Route path="/stock/ajustement" element={<StockAdjustmentPage />} />
        <Route
          path="/stock/ajustement/:productId"
          element={<StockAdjustmentPage />}
        />

        <Route path="/commandes/pos" element={<POS />} />
        <Route path="/commandes/liste" element={<OrderList />} />
        <Route path="/commandes/consulter/:id" element={<ViewOrderDetail />} />
        <Route path="/commandes/details/:id" element={<OrderDetail />} />
        <Route path="/commandes/rappels" element={<FollowUpListPage />} />
        <Route
          path="/commandes/configurer-rappels"
          element={<ConfigureRemindersPage />}
        />

        <Route path="/bl/liste" element={<DeliveryNoteList />} />
        <Route path="/bl/consulter/:id" element={<ViewDeliveryNote />} />

        <Route path="/factures/liste" element={<InvoiceList />} />
        <Route path="/factures/consulter/:id" element={<ViewInvoice />} />
        <Route path="/factures/echeances" element={<PaymentSchedulesPage />} />

        <Route path="/avoirs/liste" element={<CreditNoteList />} />
        <Route path="/avoirs/creer/:orderId" element={<CreateCreditNote />} />
        <Route path="/avoirs/consulter/:id" element={<ViewCreditNote />} />
        <Route path="/avoirs/modifier/:id" element={<EditCreditNote />} />
        <Route path="/avoirs/statistiques" element={<ClientNoteStatistics />} />

        {/* ROUTES RAPPORTS - ReportsLayout DANS la protection */}
        <Route
          path="/rapports/*"
          element={
            <ProtectedReportsRoute>
              <ReportsLayout />
            </ProtectedReportsRoute>
          }
        >
          <Route index element={<Navigate to="vue-ensemble" replace />} />
          <Route path="vue-ensemble" element={<GlobalReport />} />
          <Route path="finances" element={<FinanceReport />} />
          <Route path="ventes" element={<SalesReport />} />
          <Route path="stock" element={<StockReport />} />
          <Route path="paiements" element={<PaymentsReport />} />
        </Route>

        <Route
          path="/parametres/*"
          element={
            <ProtectedSettingsRoute>
              <SettingsLayout>
                <Routes>
                  <Route index element={<CompanyInfoPage />} />
                  <Route path="utilisateurs" element={<UserManagementPage />} />
                  <Route path="permissions" element={<PermissionsPage />} />
                  <Route path="taxes" element={<TaxManagementPage />} />
                  <Route path="paiements" element={<PaymentMethodsPage />} />
                  <Route
                    path="numerotation"
                    element={<DocumentNumberingPage />}
                  />
                  <Route
                    path="apparence"
                    element={<DocumentAppearancePage />}
                  />
                </Routes>
              </SettingsLayout>
            </ProtectedSettingsRoute>
          }
        />

        {/* Routes pour le module Visites */}
        <Route path="/visits" element={<MedicalVisitsPage />} />
        <Route path="/visits/create" element={<CreateVisitPage />} />
        <Route path="/visits/carte" element={<VisitsMapPage />} />
        <Route path="/visits/edit/:id" element={<VisitEditPage />} />
        <Route path="/visits/:id" element={<VisitDetailsPage />} />

        <Route
          path="*"
          element={<PlaceholderPage title="404 - Page non trouvée" />}
        />
      </Routes>
    </Layout>
  </ErrorBoundary>
);

/**
 * Main App component
 * Uses centralized AppProviders for cleaner provider composition
 */
const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppProviders>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppContent />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AppProviders>
    </ErrorBoundary>
  );
};

export default App;
