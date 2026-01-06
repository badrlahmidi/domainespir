import React, { useMemo, useState } from 'react';
import { usePermissions } from '../../hooks/usePermissions';
import { usePaymentSchedule } from '../../context/PaymentScheduleContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  Cell, Legend
} from 'recharts';
import { startOfYear, endOfYear, format, isWithinInterval, startOfMonth, endOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import { BanknotesIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const FinanceReport: React.FC = () => {
  // HOOKS EN PREMIER (toujours appelés dans le même ordre)
  const { canAccess } = usePermissions();
  const { schedules } = usePaymentSchedule();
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

  const filteredSchedules = useMemo(() => {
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

    return schedules.filter(sch => {
        // On filtre sur la date d'échéance
        const d = new Date(sch.dueDate);
        return dateRange === 'all' ? true : isWithinInterval(d, { start, end });
    });
  }, [schedules, dateRange]);

  // --- PRÉVISIONS DE TRÉSORERIE ---
  const cashFlowData = useMemo(() => {
    const data = new Map();
    // On groupe par mois
    filteredSchedules.forEach(s => {
        const month = format(new Date(s.dueDate), 'MMM yyyy', { locale: fr });
        const current = data.get(month) || { name: month, entrant: 0, sortant: 0, prévu: 0 }; // Sortant = 0 pour l'instant (pas de dépenses)
        
        if (s.status === 'Encaissé') {
            current.entrant += s.amount;
        } else if (s.status === 'En attente') {
            current.prévu += s.amount;
        }
        data.set(month, current);
    });

    // Tri chronologique simple
    return Array.from(data.values()).sort((a, b) => {
        // Astuce simple pour trier par date string, à améliorer si besoin
        return new Date(a.name).getTime() - new Date(b.name).getTime();
    });
  }, [filteredSchedules]);

  // --- STATUT DES CRÉANCES ---
  const debtStatus = useMemo(() => {
      let paid = 0;
      let pending = 0;
      let overdue = 0;
      const now = new Date();

      filteredSchedules.forEach(s => {
          if (s.status === 'Encaissé' || s.status === 'Payé') {
              paid += s.amount;
          } else if (new Date(s.dueDate) < now) {
              overdue += s.amount;
          } else {
              pending += s.amount;
          }
      });

      return [
          { name: 'Encaissé', value: paid, color: '#10B981' },
          { name: 'En Attente', value: pending, color: '#FBBF24' },
          { name: 'En Retard', value: overdue, color: '#EF4444' }
      ];
  }, [filteredSchedules]);

  return (
    <div className="space-y-6 animate-fadeIn">
       <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Suivi Financier & Trésorerie</h2>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Flux de Trésorerie (Entrées Réelles vs Prévues) */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Flux de Trésorerie (Entrées)</h3>
                <BanknotesIcon className="h-5 w-5 text-gray-400" />
            </div>
            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cashFlowData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <RechartsTooltip formatter={(val: number) => `${val.toLocaleString()} MAD`} />
                        <Legend />
                        <Bar dataKey="entrant" name="Encaissé" fill="#10B981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="prévu" name="Prévu (En attente)" fill="#FBBF24" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* État des Créances */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">État des Créances</h3>
                <ExclamationTriangleIcon className="h-5 w-5 text-gray-400" />
            </div>
            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={debtStatus} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                        <RechartsTooltip formatter={(val: number) => `${val.toLocaleString()} MAD`} />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                            {debtStatus.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
                Total des retards : <span className="text-red-600 font-bold">{debtStatus.find(d => d.name === 'En Retard')?.value.toLocaleString()} MAD</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceReport;
