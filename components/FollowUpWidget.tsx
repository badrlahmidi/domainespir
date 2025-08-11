
import React, { useMemo } from 'react';
import { useFollowUp } from '../context/FollowUpContext';
import { useAuth } from '../context/AuthContext';
import { BoltIcon, CheckIcon, XMarkIcon } from './icons/Icons';

const FollowUpWidget: React.FC = () => {
    const { followUps, updateFollowUp } = useFollowUp();
    const { currentUser } = useAuth();

    const pendingReminders = useMemo(() => {
        const today = new Date();
        const reminderWindow = new Date();
        reminderWindow.setDate(today.getDate() + 7); // Show reminders for dates in the next 7 days

        return followUps
            .filter(f => f.status === 'En attente')
            .filter(f => {
                if (!currentUser) return false;
                if (currentUser.role === 'Commercial') {
                    return f.salesperson === currentUser.name;
                }
                return ['Gérant', 'Admin'].includes(currentUser.role);
            })
            .filter(f => {
                const reminderDate = new Date(f.reminderDate);
                return reminderDate <= reminderWindow && reminderDate >= today;
            })
            .sort((a,b) => new Date(a.reminderDate).getTime() - new Date(b.reminderDate).getTime());
    }, [followUps, currentUser]);

    if (!currentUser || !['Gérant', 'Admin', 'Commercial'].includes(currentUser.role)) {
        return null;
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-full flex flex-col">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-white mb-4 flex items-center">
                <BoltIcon className="h-6 w-6 mr-3 text-yellow-500"/>
                Opportunités de Suivi Client
            </h2>
            <div className="flex-grow overflow-y-auto pr-2 -mr-2">
            {pendingReminders.length > 0 ? (
                <ul className="space-y-4">
                    {pendingReminders.map(reminder => (
                        <li key={reminder.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center justify-between">
                            <div>
                                <p className="font-bold text-gray-800 dark:text-white">{reminder.clientName}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    Contacter pour <span className="font-semibold">{reminder.productName}</span>.
                                </p>
                                <p className="text-xs text-lime-600 dark:text-lime-400 font-semibold">
                                    Date de rappel: {new Date(reminder.reminderDate).toLocaleDateString('fr-FR')}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Commercial: {reminder.salesperson}
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2">
                                <button
                                    onClick={() => updateFollowUp(reminder.id, { status: 'Contacté' })}
                                    className="p-2 bg-lime-100 dark:bg-lime-900 text-lime-600 dark:text-lime-400 rounded-full hover:bg-lime-200"
                                    title="Marquer comme contacté"
                                >
                                    <CheckIcon className="h-5 w-5" />
                                </button>
                                <button
                                    onClick={() => updateFollowUp(reminder.id, { status: 'Annulé' })}
                                    className="p-2 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 rounded-full hover:bg-red-200"
                                    title="Ignorer"
                                >
                                    <XMarkIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center py-8 flex-grow flex flex-col justify-center items-center">
                    <p className="text-gray-500 dark:text-gray-400">Aucune opportunité de suivi pour le moment.</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">Excellent travail !</p>
                </div>
            )}
            </div>
        </div>
    );
};

export default FollowUpWidget;