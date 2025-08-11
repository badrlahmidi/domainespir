
import React, { useState } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { useNotification } from '../../context/NotificationContext';
import { PencilSquareIcon, TrashIcon, CheckIcon, XMarkIcon, BanknotesIcon } from '../../components/icons/Icons';

const PaymentMethodsPage: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { showNotification } = useNotification();
    
    const [newMethod, setNewMethod] = useState('');
    const [editingMethod, setEditingMethod] = useState<{ oldName: string, newName: string } | null>(null);

    const handleAddMethod = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMethod.trim() && !settings.paymentMethods.includes(newMethod.trim())) {
            updateSettings({ paymentMethods: [...settings.paymentMethods, newMethod.trim()] });
            setNewMethod('');
        } else {
            showNotification("Cette méthode de paiement existe déjà ou est invalide.", "error");
        }
    };

    const handleUpdateMethod = () => {
        if (editingMethod && editingMethod.newName.trim() && !settings.paymentMethods.includes(editingMethod.newName.trim())) {
             updateSettings({ 
                paymentMethods: settings.paymentMethods.map(m => m === editingMethod.oldName ? editingMethod.newName.trim() : m) 
            });
            setEditingMethod(null);
        } else {
             showNotification("Cette méthode de paiement existe déjà ou le nom est invalide.", "error");
        }
    };
    
    const handleDeleteMethod = (methodToDelete: string) => {
        // Here you could add a check if the method is in use in any invoice, but for simplicity we omit it.
        updateSettings({
            paymentMethods: settings.paymentMethods.filter(m => m !== methodToDelete)
        });
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-fit">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Ajouter une méthode de paiement</h2>
                <form onSubmit={handleAddMethod} className="flex gap-2">
                    <input
                        type="text"
                        value={newMethod}
                        onChange={(e) => setNewMethod(e.target.value)}
                        placeholder="Ex: Virement, PayPal, Espèces..."
                        className="flex-grow p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                    <button type="submit" className="bg-lime-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-lime-700">
                        Ajouter
                    </button>
                </form>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Méthodes de paiement actuelles</h2>
                <ul className="space-y-3">
                {settings.paymentMethods.map(method => (
                    <li key={method} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    {editingMethod?.oldName === method ? (
                        <div className="flex-grow flex items-center gap-2">
                            <BanknotesIcon className="h-5 w-5 text-gray-500"/>
                            <input
                                type="text"
                                value={editingMethod.newName}
                                onChange={(e) => setEditingMethod({ ...editingMethod, newName: e.target.value })}
                                className="flex-grow p-1 border border-gray-300 rounded-md dark:bg-gray-600"
                                autoFocus
                            />
                        </div>
                    ) : (
                        <div className="flex items-center">
                            <BanknotesIcon className="h-5 w-5 mr-3 text-gray-500 dark:text-gray-400"/>
                            <span className="text-gray-800 dark:text-white font-medium">{method}</span>
                        </div>
                    )}

                    <div className="flex items-center gap-3">
                        {editingMethod?.oldName === method ? (
                        <>
                            <button onClick={handleUpdateMethod} className="text-lime-500 hover:text-lime-700" title="Enregistrer">
                            <CheckIcon className="h-5 w-5" />
                            </button>
                            <button onClick={() => setEditingMethod(null)} className="text-red-500 hover:text-red-700" title="Annuler">
                            <XMarkIcon className="h-5 w-5" />
                            </button>
                        </>
                        ) : (
                        <>
                            <button onClick={() => setEditingMethod({ oldName: method, newName: method })} className="text-blue-500 hover:text-blue-700" title="Modifier">
                            <PencilSquareIcon className="h-5 w-5" />
                            </button>
                            <button onClick={() => handleDeleteMethod(method)} className="text-red-500 hover:text-red-700" title="Supprimer">
                            <TrashIcon className="h-5 w-5" />
                            </button>
                        </>
                        )}
                    </div>
                    </li>
                ))}
                {settings.paymentMethods.length === 0 && (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-4">Aucune méthode de paiement définie.</p>
                )}
                </ul>
            </div>
        </div>
    );
};

export default PaymentMethodsPage;
