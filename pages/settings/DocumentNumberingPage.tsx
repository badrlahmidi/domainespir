import React, { useState, useEffect } from 'react';
import { useSettings, Settings, DocumentSettings } from '../../context/SettingsContext';

const DocumentNumberingPage: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const [formData, setFormData] = useState<Settings>(settings);

    useEffect(() => {
        setFormData(settings);
    }, [settings]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>, docType: keyof Pick<Settings, 'order' | 'deliveryNote' | 'invoice' | 'creditNote'>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [docType]: {
                ...prev[docType],
                [name]: name === 'counter' ? (value === '' ? 0 : parseInt(value, 10)) : value,
            },
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateSettings(formData);
    };
    
    const inputClass = "block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-lime-500 focus:border-lime-500";
    const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300";

    const DocumentTypeSettings: React.FC<{ docType: keyof Pick<Settings, 'order' | 'deliveryNote' | 'invoice' | 'creditNote'>, title: string }> = ({ docType, title }) => (
        <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">{title}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor={`${docType}-prefix`} className={labelClass}>Préfixe</label>
                    <input
                        type="text"
                        name="prefix"
                        id={`${docType}-prefix`}
                        value={formData[docType].prefix}
                        onChange={(e) => handleChange(e, docType)}
                        className={inputClass}
                    />
                </div>
                 <div>
                    <label htmlFor={`${docType}-counter`} className={labelClass}>Prochain numéro</label>
                    <input
                        type="number"
                        name="counter"
                        id={`${docType}-counter`}
                        value={formData[docType].counter}
                        onChange={(e) => handleChange(e, docType)}
                        className={inputClass}
                        min="1"
                    />
                </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Exemple: {formData[docType].prefix}{String(formData[docType].counter).padStart(4, '0')}</p>
        </div>
    );

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
                <div>
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">Numérotation des Documents</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Personnalisez les préfixes et les compteurs pour chaque type de document. Le système incrémentera automatiquement le numéro à chaque nouvelle création.</p>
                    <div className="space-y-6">
                        <DocumentTypeSettings docType="order" title="Commandes" />
                        <DocumentTypeSettings docType="deliveryNote" title="Bons de Livraison" />
                        <DocumentTypeSettings docType="invoice" title="Factures" />
                        <DocumentTypeSettings docType="creditNote" title="Avoirs" />
                    </div>
                </div>
                
                <div className="flex justify-end pt-4">
                     <button type="submit" className="bg-lime-600 hover:bg-lime-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300">
                        Enregistrer les modifications
                     </button>
                </div>
            </form>
        </div>
    );
};

export default DocumentNumberingPage;