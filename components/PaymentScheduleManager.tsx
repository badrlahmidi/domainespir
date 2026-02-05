import React, { useState, useEffect } from 'react';
import { PaymentSchedule, PaymentScheduleStatus } from '@/types';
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
  ExclamationTriangleIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline';

interface PaymentScheduleManagerProps {
  invoiceId: string;
  totalAmount: number;
  remainingAmount?: number; // Rendu optionnel car calculé en interne maintenant
  onScheduleChange?: () => void;
}

const PaymentScheduleManager: React.FC<PaymentScheduleManagerProps> = ({
  invoiceId,
  totalAmount,
  remainingAmount: propRemainingAmount,
  onScheduleChange,
}) => {
  const {
    fetchSchedulesByInvoice,
    deleteSchedule,
    markAsEncashed,
    markAsRejected,
  } = usePaymentSchedule();

  const [schedules, setSchedules] = useState<PaymentSchedule[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] =
    useState<PaymentSchedule | null>(null);
  const [loading, setLoading] = useState(false);

  // Charger les paiements
  const loadSchedules = async () => {
    setLoading(true);
    const data = await fetchSchedulesByInvoice(invoiceId);
    setSchedules(data);
    setLoading(false);
  };

  useEffect(() => {
    loadSchedules();
  }, [invoiceId]);

  // Ajouter un paiement
  const handleAddSchedule = () => {
    setEditingSchedule(null);
    setIsModalOpen(true);
  };

  // Éditer un paiement
  const handleEditSchedule = (schedule: PaymentSchedule) => {
    setEditingSchedule(schedule);
    setIsModalOpen(true);
  };

  // Supprimer
  const handleDeleteSchedule = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce paiement ?')) return;

    const success = await deleteSchedule(id);
    if (success) {
      await loadSchedules();
      onScheduleChange?.();
    }
  };

  // Marquer comme encaissé
  const handleMarkAsEncashed = async (id: string) => {
    const encashmentDate = prompt(
      "Date d'encaissement (YYYY-MM-DD) :",
      new Date().toISOString().split('T')[0]
    );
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

  const handleModalClose = async (saved: boolean) => {
    setIsModalOpen(false);
    setEditingSchedule(null);
    if (saved) {
      await loadSchedules();
      onScheduleChange?.();
    }
  };

  // --- CORRECTION DU CALCUL ---
  // On recalcule tout localement pour garantir la cohérence d'affichage
  const totalEncashed = schedules
    .filter(s => s.status === 'Encaissé')
    .reduce((sum, s) => sum + s.amount, 0);

  const totalPending = schedules
    .filter(s => s.status === 'En attente')
    .reduce((sum, s) => sum + s.amount, 0);

  // Le reste à payer est calculé ici pour être synchrone avec l'affichage "Encaissé"
  // On utilise Math.max(0, ...) pour éviter les négatifs flottants type -0.00001
  const calculatedRemaining = Math.max(0, totalAmount - totalEncashed);

  const getStatusBadge = (status: PaymentScheduleStatus) => {
    const badges = {
      'En attente': 'bg-yellow-100 text-yellow-800',
      Encaissé: 'bg-green-100 text-green-800',
      Rejeté: 'bg-red-100 text-red-800',
      Annulé: 'bg-gray-100 text-gray-800',
    };
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${badges[status]}`}
      >
        {status}
      </span>
    );
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'Espèces':
        return <BanknotesIcon className="h-5 w-5 text-green-600" />;
      case 'Virement':
        return <CreditCardIcon className="h-5 w-5 text-blue-600" />;
      case 'Chèque':
      case 'Traite':
        return <DocumentTextIcon className="h-5 w-5 text-purple-600" />;
      default:
        return <BanknotesIcon className="h-5 w-5 text-gray-400" />;
    }
  };

  const isOverdue = (schedule: PaymentSchedule) => {
    return (
      schedule.status === 'En attente' &&
      new Date(schedule.dueDate) < new Date()
    );
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Paiements</h3>
          <p className="text-sm text-gray-500 mt-1">
            Gérez tous les règlements (Espèces, Chèques, Virements...)
          </p>
        </div>
        <button
          onClick={handleAddSchedule}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          Ajouter paiement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">Total Facture</p>
          <p className="text-2xl font-bold text-blue-600">
            {totalAmount.toFixed(2)} MAD
          </p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">Encaissé</p>
          <p className="text-2xl font-bold text-green-600">
            {totalEncashed.toFixed(2)} MAD
          </p>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">En Attente</p>
          <p className="text-2xl font-bold text-yellow-600">
            {totalPending.toFixed(2)} MAD
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">Reste à Payer</p>
          {/* Utilisation du calculatedRemaining au lieu de la prop pour garantir la cohérence */}
          <p
            className={`text-2xl font-bold ${calculatedRemaining > 0 ? 'text-red-600' : 'text-gray-600'}`}
          >
            {calculatedRemaining.toFixed(2)} MAD
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-4">Chargement...</p>
        </div>
      ) : schedules.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <BanknotesIcon className="h-12 w-12 text-gray-400 mx-auto" />
          <p className="text-gray-500 mt-4">Aucun paiement enregistré</p>
          <p className="text-sm text-gray-400 mt-2">
            Cliquez sur "Ajouter paiement" pour commencer
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {schedules.map(schedule => (
            <div
              key={schedule.id}
              className={`border rounded-lg p-4 ${
                isOverdue(schedule)
                  ? 'border-red-300 bg-red-50'
                  : 'border-gray-200 hover:border-blue-300'
              } transition-colors`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      {getMethodIcon(schedule.method)}
                      <span className="font-semibold text-lg">
                        {schedule.amount.toFixed(2)} MAD
                      </span>
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-sm font-medium text-gray-700">
                      {schedule.method}
                    </span>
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
                      <span className="text-gray-500">Date :</span>
                      <p className="font-medium">
                        {new Date(schedule.dueDate).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    {schedule.checkNumber && (
                      <div>
                        <span className="text-gray-500">
                          N°{' '}
                          {schedule.method === 'Traite' ? 'Traite' : 'Chèque'} :
                        </span>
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
                        <span className="text-gray-500">Encaissé le :</span>
                        <p className="font-medium text-green-600">
                          {new Date(schedule.encashmentDate).toLocaleDateString(
                            'fr-FR'
                          )}
                        </p>
                      </div>
                    )}
                    {schedule.rejectionReason && (
                      <div className="col-span-2">
                        <span className="text-gray-500">Motif rejet :</span>
                        <p className="font-medium text-red-600">
                          {schedule.rejectionReason}
                        </p>
                      </div>
                    )}
                  </div>

                  {schedule.notes && (
                    <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                      <p className="text-xs font-medium text-yellow-800 mb-1">
                        Notes :
                      </p>
                      <p className="text-sm text-gray-700">{schedule.notes}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  {schedule.status === 'En attente' && (
                    <>
                      <button
                        onClick={() =>
                          handleMarkAsEncashed(String(schedule.id))
                        }
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                        Encaisser
                      </button>
                      <button
                        onClick={() =>
                          handleMarkAsRejected(String(schedule.id))
                        }
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                      >
                        <XCircleIcon className="h-4 w-4" />
                        Rejeter
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => handleEditSchedule(schedule)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    <PencilIcon className="h-4 w-4" />
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDeleteSchedule(String(schedule.id))}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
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
