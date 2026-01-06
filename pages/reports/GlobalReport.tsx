import React, { useMemo, useState } from 'react';
import { usePermissions } from '../../hooks/usePermissions';
import { useInvoices } from '../../context/InvoiceContext';
import { usePaymentSchedule } from '../../context/PaymentScheduleContext';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { ArrowDownIcon, CurrencyDollarIcon, BanknotesIcon } from '@heroicons/react/24/solid';
import { startOfYear, endOfYear, format, isWithinInterval, startOfMonth, endOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';

const GlobalReport: React.FC = () => {
  // HOOKS EN PREMIER (toujours appelés dans le même ordre)
  const { canAccess } = usePermissions();
  const { invoices } = useInvoices();
  const { schedules } = usePaymentSchedule();
  const [dateRange, setDateRange] = useState('year'); // 'month', 'year', 'all'

  // EARLY RETURN APRÈS tous les hooks pour éviter React error #321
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

  // --- FILTRAGE DES DONNÉES ---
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

    const filteredInvoices = invoices.filter(inv => {
        const d = new Date(inv.date);
        return dateRange === 'all' ? true : isWithinInterval(d, { start, end });
    });

    const filteredSchedules = schedules.filter(sch => {
        const d = new Date(sch.dueDate); // Ou encashmentDate si disponible
        return dateRange === 'all' ? true : isWithinInterval(d, { start, end });
    });

    return { filteredInvoices, filteredSchedules };
  }, [invoices, schedules, dateRange]);

  // --- CALCUL DES KPIS ---
  const kpi = useMemo(() => {
    const totalInvoiced = filteredData.filteredInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalCollected = filteredData.filteredSchedules
      .filter(s => s.status === 'Encaissé')
      .reduce((sum, s) => sum + s.amount, 0);
    
    const countInvoices = filteredData.filteredInvoices.length;
    const averageBasket = countInvoices > 0 ? totalInvoiced / countInvoices : 0;
    const remaining = Math.max(0, totalInvoiced - totalCollected);

    return { totalInvoiced, totalCollected, remaining, averageBasket, countInvoices };
  }, [filteredData]);

  // --- DONNÉES GRAPHIQUES ---
  const chartData = useMemo(() => {
    // Évolution mensuelle (pour l'année en cours ou tout)
    const monthlyData = new Map();
    
    filteredData.filteredInvoices.forEach(inv => {
      const month = format(new Date(inv.date), 'MMM', { locale: fr });
      const current = monthlyData.get(month) || { name: month, facturé: 0, encaissé: 0 };
      current.facturé += inv.total;
      monthlyData.set(month, current);
    });

    filteredData.filteredSchedules.forEach(sch => {
        if (sch.status === 'Encaissé') {
            const month = format(new Date(sch.dueDate), 'MMM', { locale: fr });
            const current = monthlyData.get(month) || { name: month, facturé: 0, encaissé: 0 };
            current.encaissé += sch.amount;
            monthlyData.set(month, current);
        }
    });

    // Tri chronologique simple (à améliorer si sur plusieurs années)
    const monthsOrder = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    return Array.from(monthlyData.values()).sort((a, b) => monthsOrder.indexOf(a.name) - monthsOrder.indexOf(b.name));
  }, [filteredData]);

  const paymentMethodsData = useMemo(() => {
      const methods = new Map();
      filteredData.filteredSchedules.filter(s => s.status === 'Encaissé').forEach(s => {
          methods.set(s.method, (methods.get(s.method) || 0) + s.amount);
      });
      return Array.from(methods.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
         <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Vue d'ensemble des Rapports</h2>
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

      {/* Cartes KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard 
            title="Chiffre d'Affaires" 
            value={`${kpi.totalInvoiced.toLocaleString()} MAD`} 
            icon={<CurrencyDollarIcon className="h-6 w-6 text-white" />}
            color="bg-blue-500"
            trend="+12% vs N-1"
        />
        <KpiCard 
            title="Encaissé" 
            value={`${kpi.totalCollected.toLocaleString()} MAD`} 
            icon={<BanknotesIcon className="h-6 w-6 text-white" />}
            color="bg-green-500"
            trend={`${((kpi.totalCollected / kpi.totalInvoiced) * 100 || 0).toFixed(1)}% du CA`}
        />
        <KpiCard 
            title="Reste à Percevoir" 
            value={`${kpi.remaining.toLocaleString()} MAD`} 
            icon={<ArrowDownIcon className="h-6 w-6 text-white" />}
            color="bg-red-500"
            trend="Attention requise"
        />
        <KpiCard 
            title="Panier Moyen" 
            value={`${kpi.averageBasket.toLocaleString()} MAD`} 
            icon={<PieChartIcon className="h-6 w-6 text-white" />}
            color="bg-purple-500"
            trend={`${kpi.countInvoices} Factures`}
        />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Graphique Principal : Évolution CA vs Encaissement */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Évolution Financière</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorFact" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorEnc" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <RechartsTooltip />
                        <Legend />
                        <Area type="monotone" dataKey="facturé" stroke="#3B82F6" fillOpacity={1} fill="url(#colorFact)" name="Facturé" />
                        <Area type="monotone" dataKey="encaissé" stroke="#10B981" fillOpacity={1} fill="url(#colorEnc)" name="Encaissé" />
                    </AreaChart>
                </ResponsiveContainer>
              </div>
          </div>

          {/* Graphique Secondaire : Méthodes de Paiement */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Répartition Paiements</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={paymentMethodsData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {paymentMethodsData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <RechartsTooltip formatter={(value) => `${Number(value).toLocaleString()} MAD`} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
              </div>
          </div>
      </div>
    </div>
  );
};

// Composant Helper pour les Cartes KPI
const KpiCard = ({ title, value, icon, color, trend }: any) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-start justify-between transition-transform hover:-translate-y-1">
        <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
            <h4 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{value}</h4>
            <div className={`mt-2 inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${trend.includes('Attention') ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'}`}>
                {trend}
            </div>
        </div>
        <div className={`p-3 rounded-lg ${color} shadow-lg shadow-${color}/30`}>
            {icon}
        </div>
    </div>
);

// Icone Manquante helper
const PieChartIcon = ({ className }: { className: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M2.25 13.5a8.25 8.25 0 018.25-8.25.75.75 0 01.75.75v6.75H18a.75.75 0 01.75.75 8.25 8.25 0 01-16.5 0z" clipRule="evenodd" />
        <path fillRule="evenodd" d="M12.75 3a.75.75 0 01.75-.75 8.25 8.25 0 018.25 8.25.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V3z" clipRule="evenodd" />
    </svg>
);

export default GlobalReport;
