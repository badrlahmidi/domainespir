import React, { useState, useEffect } from 'react';
import { useSettings, Settings } from '../../context/SettingsContext';
import { useNotification } from '../../context/NotificationContext';
import { BanknotesIcon, TagIcon } from '../../components/icons/Icons';
import { ClientType } from '../../types';

const clientTypes: ClientType[] = ['Pharmacie', 'Parapharmacie', 'Grossiste Pharmacie', 'Grossiste Parapharmacie'];

const PaymentMethodsPage: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { showNotification } = useNotification();
    
    const [maxDiscounts, setMaxDiscounts] = useState(settings.maxDiscountsByCategory || {});

    useEffect(() => {
        setMaxDiscounts(settings.maxDiscountsByCategory || {});
    }, [settings.maxDiscountsByCategory]);

    const handleDiscountChange = (clientType: ClientType, value: string) => {
        const numValue = value === '' ? undefined : Math.max(0, Math.min(100, parseInt(value, 10)));
        setMaxDiscounts(prev => ({
            ...prev,
            [clientType]: numValue
        }));
    };
    
    const handleSaveDiscounts = () => {
        updateSettings({ maxDiscountsByCategory: maxDiscounts });
        showNotification("Plafonds de remise enregistrés.", "success");
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-fit">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                    <TagIcon className="h-6 w-6 text-lime-600" />
                    Plafonnement des Remises par Catégorie
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Définissez le pourcentage de remise maximum autorisé pour chaque catégorie de client. Cette limite sera appliquée sur chaque article lors de la création d'une commande.
                </p>
                <div className="space-y-4">
                    {clientTypes.map(type => (
                        <div key={type}>
                            <label htmlFor={`discount-${type}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{type}</label>
                            <input
                                type="number"
                                id={`discount-${type}`}
                                value={maxDiscounts[type] ?? ''}
                                onChange={(e) => handleDiscountChange(type, e.target.value)}
                                min="0"
                                max="100"
                                placeholder="Aucune limite"
                                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-lime-500 focus:border-lime-500"
                            />
                        </div>
                    ))}
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={handleSaveDiscounts} className="bg-lime-600 hover:bg-lime-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300">
                        Enregistrer les Remises
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PaymentMethodsPage;