import React, { useState, useEffect } from 'react';
import { PaymentSchedule, PaymentScheduleStatus } from '../types';
import { usePaymentSchedule } from '../context/PaymentScheduleContext';
import PaymentScheduleModal from './PaymentScheduleModal';
import { 
  CalendarIcon, 
  BanknotesIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface PaymentScheduleManagerProps {
  invoiceId: string;
  totalAmount: number;
  remainingAmount: number;
  onScheduleChange?: () => void;
}

const PaymentScheduleManager: React.FC<PaymentScheduleManagerProps> = ({
  invoiceId,
  totalAmount,
  remainingAmount,
  onScheduleChange,
}) => {
  const {
    fetchSchedulesByInvoice,
    deleteSchedule,
    markAsEncashed,
    markAsRejected,
    getTotalPendingAmount,
  } = usePaymentSchedule();

  const [schedules, setSchedules] = useState<PaymentSchedule[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<PaymentSchedule | null>(null);
  const [loading, setLoading] = useState(false);

  // Charger les échéances
  const loadSchedules = async () => {
    setLoading(true);
    const data = await fetchSchedulesByInvoice(invoiceId);
    setSchedules(data);
    setLoading(false);
  };

  useEffect(() => {
    loadSchedules();
  }, [invoiceId]);

  // Ouvrir le modal pour créer une nouvelle échéance
  const handleAddSchedule = () => {
    setEditingSchedule(null);
    setIsModalOpen(true);
  };

  // Ouvrir le modal pour éditer une échéance
  const handleEditSchedule = (schedule: PaymentSchedule) => {
    setEditingSchedule(schedule);
    setIsModalOpen(true);
  };

  // Supprimer une échéance
  const handleDeleteSchedule = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette échéance ?')) return;

    const success = await deleteSchedule(id);
    if (success) {
      await loadSchedules();
      onScheduleChange?.();
    }
  };

  // Marquer comme encaissé
  const handleMarkAsEncashed = async (id: string) => {
    const encashmentDate = prompt('Date d\'encaissement (YYYY-MM-DD) :', new Date().toISOString().split('T')[0]);
    if (!encashmentDate) return;

    const success = await markAsEncashed(id, encashmentDate);
    if (success) {
      await loadSchedules();
      onScheduleChange?.();
    }
  };

  // Marquer comme rejeté
  const handleMarkAsRejected = async (id: string) => {
    const reason = prompt('Raison du rejet :');
    if (!reason) return;

    const success = await markAsRejected(id, reason);
    if (success) {
      await loadSchedules();
      onScheduleChange?.();
    }
  };

  // Fermer le modal et recharger
  const handleModalClose = async (saved: boolean) => {
    setIsModalOpen(false);
    setEditingSchedule(null);
    if (saved) {
      await loadSchedules();
      onScheduleChange?.();
    }
  };

  // Calculer le total des échéances
  const totalScheduled = schedules.reduce((sum, s) => sum + s.amount, 0);
  const totalPending = schedules
    .filter((s) => s.status === 'En attente')
    .reduce((sum, s) => sum + s.amount, 0);
  const totalEncashed = schedules
    .filter((s) => s.status === 'Encaissé')
    .reduce((sum, s) => sum + s.amount, 0);

  // Badge de statut
  const getStatusBadge = (status: PaymentScheduleStatus) => {
    const badges = {
      'En attente': 'bg-yellow-100 text-yellow-800',
      'Encaissé': 'bg-green-100 text-green-800',
      'Rejeté': 'bg-red-100 text-red-800',
      'Annulé': 'bg-gray-100 text-gray-800',
    };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${badges[status]}`}>
        {status}
      </span>
    );
  };

  // Vérifier si une échéance est en retard
  const isOverdue = (schedule: PaymentSchedule) => {
    return (
      schedule.status === 'En attente' &&
      new Date(schedule.dueDate) < new Date()
    );
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* En-tête */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Échéancier de Paiement</h3>
          <p className="text-sm text-gray-500 mt-1">
            Gérez les échéances de chèques et traites
          </p>
        </div>
        <button
          onClick={handleAddSchedule}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          Ajouter une échéance
        </button>
      </div>

      {/* Résumé */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">Total Facture</p>
          <p className="text-2xl font-bold text-blue-600">{totalAmount.toFixed(2)} MAD</p>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">En Attente</p>
          <p className="text-2xl font-bold text-yellow-600">{totalPending.toFixed(2)} MAD</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">Encaissé</p>
          <p className="text-2xl font-bold text-green-600">{totalEncashed.toFixed(2)} MAD</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">Reste à Payer</p>
          <p className="text-2xl font-bold text-gray-600">{remainingAmount.toFixed(2)} MAD</p>
        </div>
      </div>

      {/* Liste des échéances */}
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-4">Chargement...</p>
        </div>
      ) : schedules.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto" />
          <p className="text-gray-500 mt-4">Aucune échéance enregistrée</p>
          <p className="text-sm text-gray-400 mt-2">
            Cliquez sur "Ajouter une échéance" pour commencer
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {schedules.map((schedule) => (
            <div
              key={schedule.id}
              className={`border rounded-lg p-4 ${
                isOverdue(schedule) ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-blue-300'
              } transition-colors`}
            >
              <div className="flex justify-between items-start">
                {/* Informations principales */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <BanknotesIcon className="h-5 w-5 text-gray-400" />
                      <span className="font-semibold text-lg">{schedule.amount.toFixed(2)} MAD</span>
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-sm font-medium text-gray-700">{schedule.method}</span>
                    {getStatusBadge(schedule.status)}
                    {isOverdue(schedule) && (
                      <span className="flex items-center gap-1 text-red-600 text-sm font-medium">
                        <ExclamationTriangleIcon className="h-4 w-4" />
                        En retard
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Date d'échéance :</span>
                      <p className="font-medium">{new Date(schedule.dueDate).toLocaleDateString('fr-FR')}</p>
                    </div>
                    {schedule.checkNumber && (
                      <div>
                        <span className="text-gray-500">Numéro :</span>
                        <p className="font-medium">{schedule.checkNumber}</p>
                      </div>
                    )}
                    {schedule.bankName && (
                      <div>
                        <span className="text-gray-500">Banque :</span>
                        <p className="font-medium">{schedule.bankName}</p>
                      </div>
                    )}
                    {schedule.encashmentDate && (
                      <div>
                        <span className="text-gray-500">Date encaissement :</span>
                        <p className="font-medium text-green-600">
                          {new Date(schedule.encashmentDate).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    )}
                    {schedule.rejectionReason && (
                      <div className="col-span-2">
                        <span className="text-gray-500">Raison du rejet :</span>
                        <p className="font-medium text-red-600">{schedule.rejectionReason}</p>
                      </div>
                    )}
                  </div>

                  {schedule.notes && (
                    <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                      <div className="flex items-start gap-2">
                        <DocumentTextIcon className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-medium text-yellow-800 mb-1">Notes :</p>
                          <p className="text-sm text-gray-700">{schedule.notes}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 ml-4">
                  {schedule.status === 'En attente' && (
                    <>
                      <button
                        onClick={() => handleMarkAsEncashed(schedule.id)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                        title="Marquer comme encaissé"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                        Encaisser
                      </button>
                      <button
                        onClick={() => handleMarkAsRejected(schedule.id)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                        title="Marquer comme rejeté"
                      >
                        <XCircleIcon className="h-4 w-4" />
                        Rejeter
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => handleEditSchedule(schedule)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                    title="Modifier"
                  >
                    <PencilIcon className="h-4 w-4" />
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDeleteSchedule(schedule.id)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                    title="Supprimer"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <PaymentScheduleModal
          invoiceId={invoiceId}
          schedule={editingSchedule}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
};

export default PaymentScheduleManager;