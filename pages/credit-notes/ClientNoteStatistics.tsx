import React, { useState, useEffect } from 'react';
import { useCreditNote } from '../../context/CreditNoteContext';
import {
  ChartBarIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from '@heroicons/react/24/outline';

const ClientNoteStatistics: React.FC = () => {
  const { creditNotes } = useCreditNote();
  const [stats, setStats] = useState({
    totalNotes: 0,
    totalAmount: 0,
    notesByClient: {} as Record<string, { count: number; amount: number }>,
    notesByMonth: {} as Record<string, { count: number; amount: number }>,
    averageAmount: 0,
  });

  useEffect(() => {
    if (creditNotes.length === 0) return;

    const totalAmount = creditNotes.reduce(
      (sum, note) => sum + (note.montant_total || 0),
      0
    );
    const notesByClient: Record<string, { count: number; amount: number }> = {};
    const notesByMonth: Record<string, { count: number; amount: number }> = {};

    creditNotes.forEach(note => {
      // Group by client
      const clientName = note.client_name || 'Inconnu';
      if (!notesByClient[clientName]) {
        notesByClient[clientName] = { count: 0, amount: 0 };
      }
      notesByClient[clientName].count++;
      notesByClient[clientName].amount += note.montant_total || 0;

      // Group by month
      const date = new Date(note.date_emission);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!notesByMonth[monthKey]) {
        notesByMonth[monthKey] = { count: 0, amount: 0 };
      }
      notesByMonth[monthKey].count++;
      notesByMonth[monthKey].amount += note.montant_total || 0;
    });

    setStats({
      totalNotes: creditNotes.length,
      totalAmount,
      notesByClient,
      notesByMonth,
      averageAmount: totalAmount / creditNotes.length,
    });
  }, [creditNotes]);

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    trend?: number;
  }> = ({ title, value, icon, trend }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {value}
          </p>
          {trend !== undefined && (
            <div
              className={`flex items-center mt-2 text-sm ${
                trend >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {trend >= 0 ? (
                <ArrowTrendingUpIcon className="h-4 w-4 mr-1" />
              ) : (
                <ArrowTrendingDownIcon className="h-4 w-4 mr-1" />
              )}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className="p-3 bg-lime-100 dark:bg-lime-900 rounded-full">
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Statistiques des Avoirs
        </h1>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total des Avoirs"
          value={stats.totalNotes}
          icon={<DocumentTextIcon className="h-6 w-6 text-lime-600" />}
        />
        <StatCard
          title="Montant Total"
          value={`${stats.totalAmount.toFixed(2)} DH`}
          icon={<CurrencyDollarIcon className="h-6 w-6 text-lime-600" />}
        />
        <StatCard
          title="Montant Moyen"
          value={`${stats.averageAmount.toFixed(2)} DH`}
          icon={<ChartBarIcon className="h-6 w-6 text-lime-600" />}
        />
      </div>

      {/* By Client */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Avoirs par Client
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Montant Total
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {Object.entries(stats.notesByClient)
                .sort((a, b) => b[1].amount - a[1].amount)
                .map(([client, data]) => (
                  <tr key={client}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {client}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {data.count}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {data.amount.toFixed(2)} DH
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* By Month */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Avoirs par Mois
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Mois
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Montant Total
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {Object.entries(stats.notesByMonth)
                .sort((a, b) => b[0].localeCompare(a[0]))
                .map(([month, data]) => (
                  <tr key={month}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {month}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {data.count}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {data.amount.toFixed(2)} DH
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClientNoteStatistics;
