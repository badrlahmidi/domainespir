import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreditNotes } from '../../context/CreditNoteContext';
import type { CreditNote, CreditNoteStatus } from '@/types';
import ConfirmationModal from '../../components/ConfirmationModal';
import CreateCreditNoteModal from '../../components/CreateCreditNoteModal';
import { DataTable } from '../../components/ui';
import { PlusIcon, TrashIcon } from '../../components/icons/Icons';

const CreditNoteList: React.FC = () => {
  const { creditNotes, deleteCreditNote } = useCreditNotes();
  const navigate = useNavigate();
  const [noteToDelete, setNoteToDelete] = useState<CreditNote | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filtres
  const [clientFilter, setClientFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<CreditNoteStatus | 'all'>(
    'all'
  );
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

  // Liste filtrée
  const filteredCreditNotes = useMemo(() => {
    return creditNotes
      .filter(
        cn =>
          clientFilter === '' ||
          cn.client.pvName.toLowerCase().includes(clientFilter.toLowerCase())
      )
      .filter(cn => statusFilter === 'all' || cn.status === statusFilter)
      .filter(cn => dateFilter.start === '' || cn.date >= dateFilter.start)
      .filter(cn => dateFilter.end === '' || cn.date <= dateFilter.end)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [creditNotes, clientFilter, statusFilter, dateFilter]);

  const getStatusClass = (status: CreditNoteStatus) => {
    switch (status) {
      case 'Ouvert':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'Utilisé':
        return 'bg-lime-100 text-lime-800 dark:bg-lime-900 dark:text-lime-200';
      case 'Remboursé':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200';
    }
  };

  const confirmDelete = () => {
    if (noteToDelete) {
      deleteCreditNote(String(noteToDelete.id), String(noteToDelete.orderId));
      setNoteToDelete(null);
    }
  };

  return (
    <>
      <div className="container mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Liste des Avoirs
          </h1>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-lime-600 text-white px-4 py-2 rounded-lg hover:bg-lime-700 font-semibold transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            Créer Avoir
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-gray-200 dark:border-gray-700">
            <input
              type="text"
              aria-label="Filtrer par client"
              placeholder="Filtrer par client..."
              value={clientFilter}
              onChange={e => setClientFilter(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
            <select
              value={statusFilter}
              onChange={e =>
                setStatusFilter(e.target.value as CreditNoteStatus | 'all')
              }
              className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              aria-label="Filtrer par statut de l'avoir"
            >
              <option value="all">Tous les statuts</option>
              <option value="Ouvert">Ouvert</option>
              <option value="Validé">Validé</option>
              <option value="Utilisé">Utilisé</option>
              <option value="Remboursé">Remboursé</option>
              <option value="Annulé">Annulé</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                aria-label="Date début"
                value={dateFilter.start}
                onChange={e =>
                  setDateFilter(prev => ({ ...prev, start: e.target.value }))
                }
                className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 text-gray-500"
                placeholder="Date début"
              />
              <input
                type="date"
                aria-label="Date fin"
                value={dateFilter.end}
                onChange={e =>
                  setDateFilter(prev => ({ ...prev, end: e.target.value }))
                }
                className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 text-gray-500"
                placeholder="Date fin"
              />
            </div>
          </div>
          <DataTable<CreditNote>
            aria-label="Liste des avoirs"
            data={filteredCreditNotes}
            rowKey={cn => cn.id}
            emptyMessage="Aucun avoir créé."
            containerClassName="rounded-none border-0 shadow-none bg-transparent"
            columns={[
              {
                key: 'id',
                header: 'Avoir ID',
                cellClassName: 'font-bold text-yellow-600 dark:text-yellow-400',
                render: cn => cn.id,
              },
              {
                key: 'orderId',
                header: 'Commande Origine',
                cellClassName: 'font-medium text-gray-500 dark:text-gray-400',
                render: cn => cn.orderId,
              },
              { key: 'date', header: 'Date', render: cn => cn.date },
              {
                key: 'client',
                header: 'Client',
                cellClassName: 'font-medium text-gray-900 dark:text-white',
                render: cn => cn.client.pvName,
              },
              {
                key: 'total',
                header: 'Total',
                cellClassName: 'font-semibold',
                render: cn => `${cn.total.toFixed(2)} MAD`,
              },
              {
                key: 'status',
                header: 'Statut',
                render: cn => (
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(cn.status)}`}
                  >
                    {cn.status}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: cn => (
                  <div className="flex justify-end items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/avoirs/consulter/${cn.id}`)}
                      className="font-medium text-lime-600 dark:text-lime-500 hover:underline"
                      aria-label="Voir détails"
                    >
                      Détails
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/avoirs/modifier/${cn.id}`)}
                      className="font-medium text-blue-600 dark:text-blue-500 hover:underline"
                      aria-label="Modifier l'avoir"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => setNoteToDelete(cn)}
                      className="font-medium text-red-600 dark:text-red-500 hover:underline"
                      aria-label="Supprimer l'avoir"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!noteToDelete}
        onClose={() => setNoteToDelete(null)}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer l'avoir "${noteToDelete?.id}" ? Cette action est irréversible.`}
      />

      <CreateCreditNoteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default CreditNoteList;
