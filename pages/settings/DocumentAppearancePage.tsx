import React, { useState, useEffect } from 'react';
import { useSettings, Settings } from '../../context/SettingsContext';

const DocumentAppearancePage: React.FC = () => {
  const { settings, updateSettings } = useSettings();
  const [formData, setFormData] = useState<Settings>(settings);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
  };

  const inputClass =
    'mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-lime-500 focus:border-lime-500';
  const labelClass =
    'block text-sm font-medium text-gray-700 dark:text-gray-300';
  const textareaClass = `${inputClass} min-h-[100px]`;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">
            Branding des documents
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 items-center">
            <div>
              <label htmlFor="companyLogoUrl" className={labelClass}>
                URL du Logo de l'entreprise
              </label>
              <input
                type="text"
                name="companyLogoUrl"
                id="companyLogoUrl"
                value={formData.companyLogoUrl}
                onChange={handleChange}
                className={inputClass}
                placeholder="https://example.com/logo.png"
              />
              {formData.companyLogoUrl && (
                <img
                  src={formData.companyLogoUrl}
                  alt="Aperçu du logo"
                  className="mt-2 h-16 bg-gray-100 p-2 rounded"
                />
              )}
            </div>
            <div>
              <label htmlFor="documentAccentColor" className={labelClass}>
                Couleur d'accentuation
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="color"
                  name="documentAccentColor"
                  id="documentAccentColor"
                  value={formData.documentAccentColor}
                  onChange={handleChange}
                  className="mt-1 h-12 w-24 p-1 border-gray-300 dark:border-gray-600 rounded-md cursor-pointer"
                />
                <div
                  className="w-full h-12 rounded-md"
                  style={{ backgroundColor: formData.documentAccentColor }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">
            Contenu des Pieds de Page
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div>
              <label htmlFor="deliveryNoteFooterText" className={labelClass}>
                Pied de page des Bons de Livraison
              </label>
              <textarea
                name="deliveryNoteFooterText"
                id="deliveryNoteFooterText"
                value={formData.deliveryNoteFooterText}
                onChange={handleChange}
                className={textareaClass}
              ></textarea>
            </div>
            <div>
              <label htmlFor="invoiceFooterText" className={labelClass}>
                Pied de page des Factures
              </label>
              <textarea
                name="invoiceFooterText"
                id="invoiceFooterText"
                value={formData.invoiceFooterText}
                onChange={handleChange}
                className={textareaClass}
              ></textarea>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="bankDetails" className={labelClass}>
                Informations Bancaires (pour les factures)
              </label>
              <textarea
                name="bankDetails"
                id="bankDetails"
                value={formData.bankDetails}
                onChange={handleChange}
                className={textareaClass}
                placeholder="Nom de la banque, RIB, SWIFT..."
              ></textarea>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="bg-lime-600 hover:bg-lime-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300"
          >
            Enregistrer les modifications
          </button>
        </div>
      </form>
    </div>
  );
};

export default DocumentAppearancePage;
