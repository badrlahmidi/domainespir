import React, { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { Link } from 'react-router-dom';
import {
  CurrencyDollarIcon,
  ShoppingCartIcon,
  ClockIcon,
} from '../../components/icons/Icons';
import FollowUpWidget from '../../components/FollowUpWidget';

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

const CommercialDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { orders } = useOrders();

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter(o => o.salesperson === currentUser.name);
  }, [orders, currentUser]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const firstDayOfMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    )
      .toISOString()
      .split('T')[0];

    const todayOrders = myOrders.filter(o => o.date === today);
    const monthOrders = myOrders.filter(o => o.date >= firstDayOfMonth);

    const validStatuses = ['Validée', 'Livré', 'Facturé'];

    const dailySales = todayOrders
      .filter(o => validStatuses.includes(o.status))
      .reduce((sum, o) => sum + o.total, 0);

    const monthlySales = monthOrders
      .filter(o => validStatuses.includes(o.status))
      .reduce((sum, o) => sum + o.total, 0);

    return {
      dailySales,
      monthlySales,
      newOrdersToday: todayOrders.length,
    };
  }, [myOrders]);

  const recentOrders = useMemo(() => myOrders.slice(0, 5), [myOrders]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
        Tableau de Bord - Commercial
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Mes Ventes (jour)"
          value={`${stats.dailySales.toFixed(2)} MAD`}
          icon={CurrencyDollarIcon}
          color="bg-lime-500"
        />
        <StatCard
          title="Mes Ventes (mois)"
          value={`${stats.monthlySales.toFixed(2)} MAD`}
          icon={CurrencyDollarIcon}
          color="bg-blue-500"
        />
        <StatCard
          title="Nouvelles Commandes (jour)"
          value={stats.newOrdersToday.toString()}
          icon={ShoppingCartIcon}
          color="bg-yellow-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-white mb-4 flex items-center">
            <ClockIcon className="h-6 w-6 mr-3 text-gray-500" />
            Mes 5 Dernières Commandes
          </h2>
          {recentOrders.length > 0 ? (
            <ul className="space-y-3">
              {recentOrders.map(order => (
                <li
                  key={order.id}
                  className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <Link
                    to={`/commandes/consulter/${order.id}`}
                    className="block hover:bg-gray-100 dark:hover:bg-gray-600 p-2 rounded-md"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-semibold text-gray-800 dark:text-white">
                          {order.client.pvName}
                        </span>
                        <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                          ({order.date})
                        </span>
                      </div>
                      <span className="font-bold text-lime-600">
                        {order.total.toFixed(2)} MAD
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      ID: {order.id} - Statut: {order.status}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 pt-8">
              Aucune commande récente.
            </p>
          )}
        </div>
        <div className="lg:col-span-1">
          <FollowUpWidget />
        </div>
      </div>
    </div>
  );
};

export default CommercialDashboard;
