import React, { useState, useMemo } from 'react';
import { useOrders } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DocumentArrowDownIcon } from '../../components/icons/Icons';
import { useTheme } from '../../context/ThemeContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const SalesReport: React.FC = () => {
    const { orders } = useOrders();
    const { users } = useAuth();
    const { theme } = useTheme();
    
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    const todayISO = today.toISOString().split('T')[0];

    const [startDate, setStartDate] = useState(firstDayOfMonth);
    const [endDate, setEndDate] = useState(todayISO);
    const [salespersonFilter, setSalespersonFilter] = useState('all');

    const salespersons = useMemo(() => users.filter(u => u.role === 'Commercial'), [users]);

    const filteredOrders = useMemo(() => {
        return orders
            .filter(o => ['Validée', 'Livré', 'Facturé'].includes(o.status))
            .filter(o => o.date >= startDate && o.date <= endDate)
            .filter(o => salespersonFilter === 'all' || o.salesperson === salespersonFilter);
    }, [orders, startDate, endDate, salespersonFilter]);

    const totalRevenue = useMemo(() => filteredOrders.reduce((sum, o) => sum + o.total, 0), [filteredOrders]);
    
    const salesBySalesperson = useMemo(() => {
        const salesMap = new Map<string, number>();
        filteredOrders.forEach(order => {
            salesMap.set(order.salesperson, (salesMap.get(order.salesperson) || 0) + order.total);
        });
        return Array.from(salesMap.entries()).sort((a, b) => b[1] - a[1]);
    }, [filteredOrders]);

    const salesByProduct = useMemo(() => {
        const productMap = new Map<string, { quantity: number; revenue: number }>();
        filteredOrders.forEach(order => {
            order.items.forEach(item => {
                const current = productMap.get(item.name) || { quantity: 0, revenue: 0 };
                current.quantity += item.quantity;
                current.revenue += item.quantity * item.price * (1 - item.discount / 100);
                productMap.set(item.name, current);
            });
        });
        return Array.from(productMap.entries()).sort((a,b) => b[1].revenue - a[1].revenue);
    }, [filteredOrders]);
    
    const salesChartData = useMemo(() => {
        const salesByDate = new Map<string, number>();
        filteredOrders.forEach(order => {
            salesByDate.set(order.date, (salesByDate.get(order.date) || 0) + order.total);
        });
        return Array.from(salesByDate.entries())
            .map(([date, total]) => ({ name: date, Ventes: total }))
            .sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    }, [filteredOrders]);
    
    const exportData = () => {
        const doc = new jsPDF();
        doc.text(`Rapport des Ventes du ${startDate} au ${endDate}`, 14, 15);
        doc.text(`Chiffre d'affaires total: ${totalRevenue.toFixed(2)} MAD`, 14, 22);
        
        autoTable(doc, {
            head: [['Commercial', 'Chiffre d\'affaires (MAD)']],
            body: salesBySalesperson.map(([name, total]) => [name, total.toFixed(2)]),
            startY: 30,
            didDrawPage: (data) => { doc.text('Ventes par Commercial', 14, data.cursor.y - 5); }
        });
        
        autoTable(doc, {
            head: [['Produit', 'Quantité vendue', 'Revenu (MAD)']],
            body: salesByProduct.map(([name, data]) => [name, data.quantity, data.revenue.toFixed(2)]),
            startY: (doc as any).lastAutoTable.finalY + 15,
            didDrawPage: (data) => { doc.text('Ventes par Produit', 14, data.cursor.y - 5); }
        });
        
        doc.save(`rapport_ventes_${startDate}_${endDate}.pdf`);
    };
    
    const axisStrokeColor = theme === 'dark' ? '#9ca3af' : '#6b7280';

    return (
        <div className="container mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Rapport des Ventes</h1>
                 <button onClick={exportData} className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 flex items-center gap-2">
                    <DocumentArrowDownIcon className="h-5 w-5" /> Exporter PDF
                </button>
            </div>

            {/* Filters */}
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date de début</label>
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date de fin</label>
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Commercial</label>
                    <select value={salespersonFilter} onChange={e => setSalespersonFilter(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600">
                        <option value="all">Tous les commerciaux</option>
                        {salespersons.map(user => <option key={user.id} value={user.name}>{user.name}</option>)}
                    </select>
                </div>
            </div>

            {/* Summary Card */}
            <div className="p-6 bg-lime-600 text-white rounded-lg shadow-lg">
                <h2 className="text-xl font-semibold">Chiffre d'Affaires Total (période sélectionnée)</h2>
                <p className="text-4xl font-bold mt-2">{totalRevenue.toFixed(2)} MAD</p>
            </div>
            
            {/* Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-700 dark:text-white mb-4">Évolution des Ventes</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={salesChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                    <XAxis dataKey="name" stroke={axisStrokeColor} />
                    <YAxis stroke={axisStrokeColor} />
                    <Tooltip
                      formatter={(value: number) => `${value.toFixed(2)} MAD`}
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? 'rgba(31, 41, 55, 0.8)' : 'rgba(255, 255, 255, 0.8)',
                        border: `1px solid ${theme === 'dark' ? '#4b5563' : '#ccc'}`,
                        color: theme === 'dark' ? '#ffffff' : '#000000',
                      }}
                    />
                    <Legend wrapperStyle={{ color: axisStrokeColor }} />
                    <Line type="monotone" dataKey="Ventes" stroke="#a3c139" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Data Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Ventes par Commercial</h3>
                    <table className="w-full text-sm">
                        <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400"><tr className="border-b dark:border-gray-600"><th className="py-2 text-left">Commercial</th><th className="py-2 text-right">Revenu</th></tr></thead>
                        <tbody>{salesBySalesperson.map(([name, total]) => <tr key={name} className="border-b dark:border-gray-700"><td className="py-2">{name}</td><td className="py-2 text-right font-semibold">{total.toFixed(2)} MAD</td></tr>)}</tbody>
                    </table>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Top Produits Vendus</h3>
                    <table className="w-full text-sm">
                        <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400"><tr className="border-b dark:border-gray-600"><th className="py-2 text-left">Produit</th><th className="py-2 text-center">Qté</th><th className="py-2 text-right">Revenu</th></tr></thead>
                        <tbody>{salesByProduct.slice(0, 10).map(([name, data]) => <tr key={name} className="border-b dark:border-gray-700"><td className="py-2">{name}</td><td className="py-2 text-center">{data.quantity}</td><td className="py-2 text-right font-semibold">{data.revenue.toFixed(2)} MAD</td></tr>)}</tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SalesReport;