import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCreditNote } from '../../context/CreditNoteContext';
import { ArrowLeftIcon, PencilSquareIcon } from '@heroicons/react/24/outline';
import Breadcrumbs from '../../components/Breadcrumbs';
import type { CreditNote, CreditNoteStatus } from '@/types';
import { CREDIT_NOTE_STATUSES } from '@/types';

const EditCreditNote: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCreditNoteById, updateCreditNote } = useCreditNote();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<{
    date: string;
    reason: string;
    status: CreditNoteStatus;
    total: number;
  }>({
    date: '',
    reason: '',
    status: 'Ouvert',
    total: 0,
  });
  const [note, setNote] = useState<CreditNote | null>(null);

  useEffect(() => {
    if (id) {
      const data = getCreditNoteById(id);
      if (data) {
        setNote(data);
        setFormData({
          date: data.date?.split('T')[0] ?? data.date ?? '',
          reason: data.reason ?? '',
          status: (data.status as CreditNoteStatus) ?? 'Ouvert',
          total: data.total ?? 0,
        });
      } else {
        setError('Avoir introuvable');
      }
    }
  }, [id, getCreditNoteById]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'total' ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      await updateCreditNote(id, {
        date: formData.date,
        reason: formData.reason,
        status: formData.status,
        total: formData.total,
      });
      navigate('/avoirs/liste');
    } catch (err) {
      setError("Erreur lors de la mise à jour de l'avoir.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (error && !note) {
    return (
      <div className="p-6">
        <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg border border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-200">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/avoirs/liste')}
            className="mt-3 text-sm font-medium text-red-700 dark:text-red-300 hover:underline"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl p-4 md:p-6 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Avoirs', path: '/avoirs/liste' },
          { label: 'Modifier' },
        ]}
        className="mb-4"
      />
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/avoirs/liste')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
            aria-label="Retour à la liste des avoirs"
          >
            <ArrowLeftIcon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Modifier l'avoir
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {note?.id} — {note?.client?.pvName ?? 'Client'}
            </p>
          </div>
        </div>
        <PencilSquareIcon
          className="h-8 w-8 text-lime-600 dark:text-lime-400"
          aria-hidden
        />
      </header>

      {error && (
        <div
          className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg border border-red-200 dark:border-red-800"
          role="alert"
        >
          <p className="text-red-600 dark:text-red-200">{error}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
      >
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="edit-cn-date"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Date
              </label>
              <input
                id="edit-cn-date"
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
            <div>
              <label
                htmlFor="edit-cn-total"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Montant total (MAD)
              </label>
              <input
                id="edit-cn-total"
                type="number"
                name="total"
                value={formData.total}
                onChange={handleChange}
                step="0.01"
                min="0"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-cn-status"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Statut
            </label>
            <select
              id="edit-cn-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white"
              required
            >
              {CREDIT_NOTE_STATUSES.map(s => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-cn-reason"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Motif / Raison du retour
            </label>
            <textarea
              id="edit-cn-reason"
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/avoirs/liste')}
            className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-lime-600 text-white rounded-lg hover:bg-lime-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
          >
            {loading ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCreditNote;
