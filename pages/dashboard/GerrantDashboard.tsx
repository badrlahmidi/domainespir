import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import {
  UsersIcon,
  ShoppingCartIcon,
  DocumentTextIcon,
  ArchiveBoxIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
} from '../../components/icons/Icons';
import { useOrders } from '../../context/OrderContext';
import { useClients } from '../../context/ClientContext';
import { useProducts } from '../../context/ProductContext';
import { useInvoices } from '../../context/InvoiceContext';
import { useTheme } from '../../context/ThemeContext';
import FollowUpWidget from '../../components/FollowUpWidget';
import { Link } from 'react-router-dom';

const StatCard: React.FC<{
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
}> = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 flex items-center">
    <div className={`p-3 rounded-full mr-4 ${color}`}>
      <Icon className="h-6 w-6 text-white" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
        {title}
      </p>
      <p className="text-2xl font-bold text-gray-800 dark:text-white">
        {value}
      </p>
    </div>
  </div>
);

const GerrantDashboard: React.FC = () => {
  try {
    const { orders = [] } = useOrders() || {};
    const { clients = [] } = useClients() || {};
    const { products = [] } = useProducts() || {};
    const { invoices = [] } = useInvoices() || {};
    const { theme } = useTheme() || {};

    const today = new Date();
    const todayISO = today.toISOString().split('T')[0];
    const currentYear = today.getFullYear();

    const validOrders = useMemo(
      () =>
        (orders || []).filter(o =>
          ['Validée', 'Livré', 'Facturé'].includes(o.status)
        ),
      [orders]
    );
    const dailySales = validOrders
      .filter(o => o.date === todayISO)
      .reduce((sum, o) => sum + (o.total || 0), 0);
    const newOrdersCount = (orders || []).filter(
      o => o.date === todayISO
    ).length;

    const newClientsCountToday = (clients || []).filter(
      c => c.creationDate && c.creationDate.split('T')[0] === todayISO
    ).length;

    const outOfStockCount = (products || []).filter(
      p => (p.stock || 0) - (p.reservedStock || 0) <= 0
    ).length;
    const overdueInvoices = useMemo(
      () =>
        (invoices || []).filter(
          i => i.status !== 'Payée' && new Date(i.dueDate) < today
        ),
      [invoices]
    );
    const salesByMonth = useMemo(() => {
      const acc = Array(12).fill(0);
      (validOrders || []).forEach(order => {
        if (new Date(order.date).getFullYear() === currentYear) {
          const month = new Date(order.date).getMonth();
          acc[month] += order.total || 0;
        }
      });
      return acc;
    }, [validOrders, currentYear]);

    const monthNames = [
      'Jan',
      'Fév',
      'Mar',
      'Avr',
      'Mai',
      'Juin',
      'Juil',
      'Aoû',
      'Sep',
      'Oct',
      'Nov',
      'Déc',
    ];
    const salesData = salesByMonth.map((total, index) => ({
      name: monthNames[index],
      Ventes: total,
    }));

    const topPerformers = useMemo(() => {
      const clientRevenue = new Map<string, number>();
      const productRevenue = new Map<string, number>();
      (validOrders || []).forEach(order => {
        clientRevenue.set(
          order.client?.name || 'Unknown',
          (clientRevenue.get(order.client?.name || 'Unknown') || 0) +
            (order.total || 0)
        );
        (order.items || []).forEach(item => {
          const revenue =
            (item.price || 0) *
            (item.quantity || 0) *
            (1 - (item.discount || 0) / 100);
          productRevenue.set(
            item.name || 'Unknown',
            (productRevenue.get(item.name || 'Unknown') || 0) + revenue
          );
        });
      });
      const topClients = [...clientRevenue.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      const topProducts = [...productRevenue.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      return { topClients, topProducts };
    }, [validOrders]);

    const axisStrokeColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
          Tableau de Bord - Gérant
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Ventes du jour"
            value={`${dailySales.toFixed(2)} MAD`}
            icon={CurrencyDollarIcon}
            color="bg-lime-500"
          />
          <StatCard
            title="Nouvelles Commandes"
            value={newOrdersCount.toString()}
            icon={ShoppingCartIcon}
            color="bg-blue-500"
          />
          <StatCard
            title="Factures en retard"
            value={overdueInvoices.length.toString()}
            icon={ExclamationTriangleIcon}
            color="bg-red-500"
          />
          <StatCard
            title="Articles en rupture"
            value={outOfStockCount.toString()}
            icon={ArchiveBoxIcon}
            color="bg-yellow-500"
          />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-white mb-4">
              Aperçu des Ventes ({currentYear})
            </h2>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={salesData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={theme === 'dark' ? '#374151' : '#e0e0e0'}
                />
                <XAxis dataKey="name" stroke={axisStrokeColor} />
                <YAxis stroke={axisStrokeColor} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                  }}
                  formatter={(value: number) => `${value.toFixed(2)} MAD`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="Ventes"
                  stroke="#a3c139"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-white mb-4">
              Factures en Retard
            </h2>
            {overdueInvoices.length > 0 ? (
              <ul className="space-y-3 overflow-y-auto max-h-[300px] pr-2">
                {overdueInvoices.map(inv => (
                  <li
                    key={inv.id}
                    className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg"
                  >
                    <Link
                      to={`/factures/consulter/${inv.id}`}
                      className="block hover:underline"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-red-800 dark:text-red-300">
                          {inv.client?.name || 'Unknown'}
                        </span>
                        <span className="text-sm font-bold text-red-600 dark:text-red-400">
                          {inv.id}
                        </span>
                      </div>
                      <p className="text-xs text-red-500 dark:text-red-400">
                        Échéance: {inv.dueDate}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 pt-16">
                Aucune facture en retard.
              </p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-white mb-4">
              Top 5 Clients (par CA)
            </h2>
            <ul className="space-y-2">
              {topPerformers.topClients.map(([name, total]) => (
                <li key={name} className="flex justify-between text-sm">
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {name}
                  </span>
                  <span className="font-bold text-lime-600">
                    {total.toFixed(2)} MAD
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-white mb-4">
              Top 5 Produits (par CA)
            </h2>
            <ul className="space-y-2">
              {topPerformers.topProducts.map(([name, total]) => (
                <li key={name} className="flex justify-between text-sm">
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {name}
                  </span>
                  <span className="font-bold text-lime-600">
                    {total.toFixed(2)} MAD
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <FollowUpWidget />
        </div>
      </div>
    );
  } catch (error) {
    console.error('Dashboard Error:', error);
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
          Tableau de Bord - Gérant
        </h1>
        <div className="bg-red-50 dark:bg-red-900/20 rounded-lg shadow p-6">
          <p className="text-red-800 dark:text-red-300">
            Une erreur s'est produite lors du chargement du tableau de bord.
            Veuillez rafraîchir la page.
          </p>
        </div>
      </div>
    );
  }
};

export default GerrantDashboard;
