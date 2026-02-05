import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '../../context/OrderContext';
import { useProducts } from '../../context/ProductContext';
import {
  ShoppingCartIcon,
  ArchiveBoxIcon,
  ExclamationTriangleIcon,
} from '../../components/icons/Icons';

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

const ReceptionDashboard: React.FC = () => {
  const { orders } = useOrders();
  const { products } = useProducts();

  const stats = useMemo(() => {
    const pendingOrders = orders.filter(o => o.status === 'En attente').length;
    const lowStockProducts = products.filter(
      p =>
        p.stockThreshold &&
        p.stock - p.reservedStock <= p.stockThreshold &&
        p.stock - p.reservedStock > 0
    ).length;
    const outOfStockProducts = products.filter(
      p => p.stock - p.reservedStock <= 0
    ).length;

    return { pendingOrders, lowStockProducts, outOfStockProducts };
  }, [orders, products]);

  const latestPendingOrders = useMemo(() => {
    return orders.filter(o => o.status === 'En attente').slice(0, 10);
  }, [orders]);

  const stockAlerts = useMemo(() => {
    return products
      .filter(
        p => p.stockThreshold && p.stock - p.reservedStock <= p.stockThreshold
      )
      .sort((a, b) => a.stock - a.reservedStock - (b.stock - b.reservedStock));
  }, [products]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
        Tableau de Bord - Réception
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Commandes à Valider"
          value={stats.pendingOrders.toString()}
          icon={ShoppingCartIcon}
          color="bg-blue-500"
        />
        <StatCard
          title="Articles en Stock Bas"
          value={stats.lowStockProducts.toString()}
          icon={ExclamationTriangleIcon}
          color="bg-yellow-500"
        />
        <StatCard
          title="Articles en Rupture"
          value={stats.outOfStockProducts.toString()}
          icon={ArchiveBoxIcon}
          color="bg-red-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-white mb-4">
            Dernières Commandes à Valider
          </h2>
          {latestPendingOrders.length > 0 ? (
            <ul className="space-y-3 overflow-y-auto max-h-[400px]">
              {latestPendingOrders.map(order => (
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
                        {order.id}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 pt-8">
              Aucune commande en attente.
            </p>
          )}
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-white mb-4">
            Alertes de Stock
          </h2>
          {stockAlerts.length > 0 ? (
            <ul className="space-y-3 overflow-y-auto max-h-[400px]">
              {stockAlerts.map(product => (
                <li
                  key={product.id}
                  className={`p-3 rounded-lg ${product.stock - product.reservedStock <= 0 ? 'bg-red-50 dark:bg-red-900/20' : 'bg-yellow-50 dark:bg-yellow-900/20'}`}
                >
                  <Link
                    to={`/stock/ajustement/${product.id}`}
                    className="block hover:bg-gray-100 dark:hover:bg-gray-600 p-2 rounded-md"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-800 dark:text-white">
                        {product.name}
                      </span>
                      <span className="font-bold text-red-600 dark:text-red-400">
                        Dispo: {product.stock - product.reservedStock}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Seuil: {product.stockThreshold} / Stock total:{' '}
                      {product.stock}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 pt-8">
              Aucune alerte de stock.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReceptionDashboard;
