import React, { useMemo, useState } from 'react';
import { usePermissions } from '../../hooks/usePermissions';
import { useInvoices } from '../../context/InvoiceContext';
import { useOrders } from '../../context/OrderContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { startOfYear, endOfYear, format, isWithinInterval, startOfMonth, endOfMonth } from 'date-fns';
import { ArrowTrendingUpIcon, UserGroupIcon } from '@heroicons/react/24/outline';

const SalesReport: React.FC = () => {
  // HOOKS EN PREMIER (toujours appelés dans le même ordre)
  const { canAccess } = usePermissions();
  const { invoices } = useInvoices();
  const { orders } = useOrders();
  const [dateRange, setDateRange] = useState('year');

  // EARLY RETURN APRÈS tous les hooks
  if (!canAccess('reports')) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Accès refusé</h3>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Vous n'avez pas les permissions pour accéder aux rapports.
          </p>
        </div>
      </div>
    );
  }

  const filteredData = useMemo(() => {
    const now = new Date();
    let start = new Date(0);
    let end = new Date();

    if (dateRange === 'month') {
      start = startOfMonth(now);
      end = endOfMonth(now);
    } else if (dateRange === 'year') {
      start = startOfYear(now);
      end = endOfYear(now);
    }

    return invoices.filter(inv => {
        const d = new Date(inv.date);
        return dateRange === 'all' ? true : isWithinInterval(d, { start, end });
    });
  }, [invoices, dateRange]);

  // --- STATS PAR CLIENT ---
  const topClients = useMemo(() => {
    const map = new Map();
    filteredData.forEach(inv => {
        const current = map.get(inv.client.pvName) || 0;
        map.set(inv.client.pvName, current + inv.total);
    });
    return Array.from(map.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5); // Top 5
  }, [filteredData]);

  // --- STATS PAR COMMERCIAL (via les commandes liées) ---
  const salesByRep = useMemo(() => {
    const map = new Map();
    filteredData.forEach(inv => {
        // On cherche le commercial via la commande associée (on prend la première si multiple)
        const orderId = inv.orderIds[0];
        const order = orders.find(o => o.id === orderId);
        const repName = order?.salesperson || 'Non assigné';
        
        const current = map.get(repName) || 0;
        map.set(repName, current + inv.total);
    });
    return Array.from(map.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
  }, [filteredData, orders]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="space-y-6 animate-fadeIn">
       <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Analyse Détaillée des Ventes</h2>
        <select 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            className="border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-lime-500 focus:border-lime-500"
        >
            <option value="month">Ce Mois</option>
            <option value="year">Cette Année</option>
            <option value="all">Tout l'historique</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top 5 Clients */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Top 5 Clients</h3>
                <UserGroupIcon className="h-5 w-5 text-gray-400" />
            </div>
            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={topClients} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                        <RechartsTooltip formatter={(val: number) => `${val.toLocaleString()} MAD`} />
                        <Bar dataKey="value" fill="#82ca9d" radius={[0, 4, 4, 0]} barSize={20}>
                            {topClients.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Performance Commerciaux */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Performance Commerciale</h3>
                <ArrowTrendingUpIcon className="h-5 w-5 text-gray-400" />
            </div>
            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={salesByRep}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {salesByRep.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <RechartsTooltip formatter={(val: number) => `${val.toLocaleString()} MAD`} />
                        <Legend layout="vertical" verticalAlign="middle" align="right" />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SalesReport;
