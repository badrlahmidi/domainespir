import React, { useState, useEffect } from 'react';
import { useSettings, DiscountTier } from '../../context/SettingsContext';
import { useNotification } from '../../context/NotificationContext';
import { TagIcon, TrashIcon } from '../../components/icons/Icons';
import { ClientType } from '../../types';

const clientTypes: ClientType[] = ['Pharmacie', 'Parapharmacie', 'Grossiste Pharmacie', 'Grossiste Parapharmacie', 'Divers'];

const DiscountTierRow: React.FC<{
    tier: DiscountTier;
    onUpdate: (field: keyof DiscountTier, value: number) => void;
    onRemove: () => void;
}> = ({ tier, onUpdate, onRemove }) => {
    return (
        <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Si Qté &lt;=</span>
            <input
                type="number"
                value={tier.quantity}
                onChange={e => onUpdate('quantity', parseInt(e.target.value, 10) || 0)}
                className="w-20 p-1 border border-gray-300 rounded-md dark:bg-gray-600"
            />
            <span className="text-sm text-gray-500">alors Remise Max =</span>
            <input
                type="number"
                value={tier.discount}
                onChange={e => onUpdate('discount', parseInt(e.target.value, 10) || 0)}
                className="w-20 p-1 border border-gray-300 rounded-md dark:bg-gray-600"
            />
            <span className="text-sm text-gray-500">%</span>
            <button onClick={onRemove} className="text-red-500 hover:text-red-700">
                <TrashIcon className="h-5 w-5" />
            </button>
        </div>
    );
};

const PaymentMethodsPage: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { showNotification } = useNotification();
    
    const [discounts, setDiscounts] = useState(settings.maxDiscountsByCategory || {});

    useEffect(() => {
        setDiscounts(settings.maxDiscountsByCategory || {});
    }, [settings.maxDiscountsByCategory]);

    const handleTierUpdate = (type: ClientType, index: number, field: keyof DiscountTier, value: number) => {
        const newTiers = [...(discounts[type] || [])];
        newTiers[index] = { ...newTiers[index], [field]: value };
        setDiscounts(prev => ({ ...prev, [type]: newTiers }));
    };
    
    const addTier = (type: ClientType) => {
        const currentTiers = discounts[type] || [];
        const newTier: DiscountTier = { quantity: 0, discount: 0 };
        const updatedTiers = [...currentTiers, newTier].sort((a,b) => a.quantity - b.quantity);
        setDiscounts(prev => ({ ...prev, [type]: updatedTiers }));
    };

    const removeTier = (type: ClientType, index: number) => {
        const newTiers = [...(discounts[type] || [])];
        newTiers.splice(index, 1);
        setDiscounts(prev => ({ ...prev, [type]: newTiers }));
    };

    const handleSave = () => {
        updateSettings({ maxDiscountsByCategory: discounts });
        showNotification("Plafonds de remise enregistrés.", "success");
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-2 text-gray-800 dark:text-white flex items-center gap-2">
                <TagIcon className="h-6 w-6 text-lime-600" />
                Plafonnement des Remises par Paliers de Quantité
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Pour chaque catégorie, définissez des paliers. Le système appliquera la remise du premier palier dont la quantité est supérieure ou égale à la quantité de l'article.
            </p>

            <div className="space-y-6">
                {clientTypes.map(type => (
                    <div key={type} className="p-4 border rounded-lg dark:border-gray-700">
                        <h3 className="font-bold text-lg text-gray-700 dark:text-gray-200 mb-3">{type}</h3>
                        <div className="space-y-2">
                            {(discounts[type] || []).map((tier, index) => (
                                <DiscountTierRow
                                    key={index}
                                    tier={tier}
                                    onUpdate={(field, value) => handleTierUpdate(type, index, field, value)}
                                    onRemove={() => removeTier(type, index)}
                                />
                            ))}
                        </div>
                        <button onClick={() => addTier(type)} className="mt-3 text-sm bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-300 font-semibold py-1 px-3 rounded-lg">
                            + Ajouter un palier
                        </button>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex justify-end">
                <button onClick={handleSave} className="bg-lime-600 hover:bg-lime-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300">
                    Enregistrer les Modifications
                </button>
            </div>
        </div>
    );
};

export default PaymentMethodsPage;