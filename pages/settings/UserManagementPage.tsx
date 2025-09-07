import React, { useState, useMemo } from 'react';
import { useClients } from '@/context/ClientContext';
import type { ClientType } from '@/types';
import { useAuth, User, UserRole } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { PencilSquareIcon, TrashIcon, CheckIcon, XMarkIcon } from '../../components/icons/Icons';
import ConfirmationModal from '../../components/ConfirmationModal';

const UserManagementPage: React.FC = () => {
    const { users, addUser, updateUser, deleteUser, currentUser } = useAuth();
	const { clients } = useClients(); 
	const allCities = useMemo(() => [...new Set(clients.map(c => c.city))], [clients]);
    const allClientTypes: ClientType[] = ['Pharmacie', 'Parapharmacie', 'Grossiste Pharmacie', 'Grossiste Parapharmacie'];

    const { showNotification } = useNotification();
    
    const initialNewUserState = { name: '', password: '', role: 'Commercial' as UserRole, email: '' };
    const [newUser, setNewUser] = useState(initialNewUserState);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);

    const handleAddUser = (e: React.FormEvent) => {
        e.preventDefault();
        if (newUser.name && newUser.password && newUser.email) {
            addUser(newUser);
            setNewUser(initialNewUserState);
        } else {
            showNotification("Le nom, l'email et le mot de passe sont requis.", "error");
        }
    };
    
    const handleUpdateUser = () => {
        if (editingUser) {
            updateUser(editingUser);
            setEditingUser(null);
        }
    };

    const roles: UserRole[] = ['Commercial', 'Reception', 'Gérant', 'Admin'];
    
    const inputClass = "block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-lime-500 focus:border-lime-500";

    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Liste des Utilisateurs</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                             <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th className="px-4 py-2">Nom d'utilisateur</th>
                                    <th className="px-4 py-2">Rôle</th>
                                    <th className="px-4 py-2">Villes Assignées</th>
                                    <th className="px-4 py-2">Types de clients Assignés</th>
                                    <th className="px-4 py-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.id} className="border-b dark:border-gray-700">
                                        {editingUser?.id === user.id ? (
                                            <>
                                                <td className="px-4 py-2 align-top">
                                                    <input 
                                                        type="text" 
                                                        value={editingUser.name} 
                                                        onChange={e => setEditingUser({...editingUser, name: e.target.value})} 
                                                        className={inputClass} 
                                                    />
                                                </td>
                                                <td className="px-4 py-2 align-top">
                                                    <select 
                                                        value={editingUser.role} 
                                                        onChange={e => setEditingUser({...editingUser, role: e.target.value as UserRole})} 
                                                        className={inputClass}
                                                    >
                                                        {roles.map(r => <option key={r} value={r}>{r}</option>)}
                                                    </select>
                                                </td>
                                                <td className="px-4 py-2 align-top">
                                                    <div>
                                                        <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Villes</label>
                                                        <select
                                                            multiple
                                                            value={editingUser.assignedCities || []}
                                                            onChange={(e) => {
                                                                const selected = Array.from(e.target.selectedOptions, option => option.value);
                                                                setEditingUser({...editingUser, assignedCities: selected});
                                                            }}
                                                            className={`${inputClass} h-24`}
                                                        >
                                                            {allCities.map(city => <option key={city} value={city}>{city}</option>)}
                                                        </select>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2 align-top">
                                                    <div>
                                                        <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Types</label>
                                                        <select
                                                            multiple
                                                            value={editingUser.assignedClientTypes || []}
                                                            onChange={(e) => {
                                                                const selected = Array.from(e.target.selectedOptions, option => option.value as ClientType);
                                                                setEditingUser({...editingUser, assignedClientTypes: selected});
                                                            }}
                                                            className={`${inputClass} h-24`}
                                                        >
                                                            {allClientTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                                        </select>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2 text-right align-top">
                                                    <div className="flex gap-2">
                                                        <button onClick={handleUpdateUser} className="text-lime-500 hover:text-lime-700" title="Enregistrer"><CheckIcon className="h-5 w-5"/></button>
                                                        <button onClick={() => setEditingUser(null)} className="text-red-500 hover:text-red-700" title="Annuler"><XMarkIcon className="h-5 w-5"/></button>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-4 py-2 font-medium text-gray-900 dark:text-white">{user.name}</td>
                                                <td className="px-4 py-2">{user.role}</td>
                                                <td className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400">
                                                    {user.assignedCities?.join(', ')}
                                                </td>
                                                <td className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400">
                                                    {user.assignedClientTypes?.join(', ')}
                                                </td>
                                                <td className="px-4 py-2 text-right">
                                                    <button onClick={() => setEditingUser({...user, password: ''})} className="text-blue-500 hover:text-blue-700 mr-4" title="Modifier"><PencilSquareIcon className="h-5 w-5"/></button>
                                                    <button onClick={() => setUserToDelete(user)} disabled={currentUser?.id === user.id} className="text-red-500 hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed" title="Supprimer"><TrashIcon className="h-5 w-5"/></button>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-fit">
                     <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Ajouter un Utilisateur</h2>
                     <form onSubmit={handleAddUser} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nom d'utilisateur</label>
                            <input type="text" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className={inputClass} required />
                        </div>
                         <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                            <input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className={inputClass} required />
                        </div>
                         <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Mot de passe</label>
                            <input type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className={inputClass} required />
                        </div>
                         <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Rôle</label>
                            <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as UserRole})} className={inputClass}>
                               {roles.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-lime-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-lime-700">Ajouter</button>
                     </form>
                </div>
            </div>
            <ConfirmationModal
                isOpen={!!userToDelete}
                onClose={() => setUserToDelete(null)}
                onConfirm={() => {
                    if (userToDelete) deleteUser(userToDelete.id);
                    setUserToDelete(null);
                }}
                title="Confirmer la suppression"
                message={`Êtes-vous sûr de vouloir supprimer le profil de "${userToDelete?.name}" ? L'utilisateur authentifié ne sera pas supprimé.`}
            />
        </>
    );
};

export default UserManagementPage;