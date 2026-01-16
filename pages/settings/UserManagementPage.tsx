import React, { useMemo, useState } from 'react';
import { useClients } from '../../context/ClientContext';
import type { ClientType } from '../../types';
import { useAuth, User, UserRole } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { PencilSquareIcon, TrashIcon, CheckIcon, XMarkIcon, KeyIcon } from '../../components/icons/Icons';
import ConfirmationModal from '../../components/ConfirmationModal';
import MultiSelectDropdown from '../../components/MultiSelectDropdown';
import CitySelectorModal from '../../components/CitySelectorModal';
import PasswordResetModal from '../../components/PasswordResetModal';

const UserManagementPage: React.FC = () => {
  const { users, addUser, updateUser, deleteUser, currentUser, resetUserPassword } = useAuth();
  const { clients } = useClients();
  
  const allCities = useMemo(() => [...new Set(clients.map(c => c.city))].sort(), [clients]);
  const allClientTypes: ClientType[] = ['Pharmacie 1', 'Pharmacie 2', 'Pharmacie 3', 'Parapharmacie 1', 'Parapharmacie 2', 'Grossiste Pharmacie', 'Grossiste Parapharmacie', 'Divers'];
  
  const { showNotification } = useNotification();
  
  const initialNewUserState = { name: '', password: '', role: 'Commercial' as UserRole, email: '' };
  const [newUser, setNewUser] = useState(initialNewUserState);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [cityModalOpen, setCityModalOpen] = useState(false);

  // États pour le modal de réinitialisation de mot de passe
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [userForPasswordReset, setUserForPasswordReset] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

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

  const handlePasswordReset = async () => {
    if (newPassword !== confirmPassword) {
      showNotification('Les mots de passe ne correspondent pas.', 'error');
      return;
    }
    
    if (newPassword.length < 6) {
      showNotification('Le mot de passe doit contenir au moins 6 caractères.', 'error');
      return;
    }
    
    if (userForPasswordReset) {
      const success = await resetUserPassword(userForPasswordReset.id, newPassword);
      if (success) {
        setPasswordModalOpen(false);
        setUserForPasswordReset(null);
        setNewPassword('');
        setConfirmPassword('');
      }
    }
  };

  // Tous les rôles disponibles incluant Délégué
  const roles: UserRole[] = ['Commercial', 'Délégué', 'Reception', 'Logistique', 'Gérant', 'Admin'];
  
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
                        <td className="px-2 py-2 align-top">
                          <input 
                            type="text" 
                            value={editingUser.name} 
                            onChange={e => setEditingUser({...editingUser, name: e.target.value})} 
                            className={inputClass} 
                          />
                        </td>
                        <td className="px-2 py-2 align-top">
                          <select 
                            value={editingUser.role} 
                            onChange={e => setEditingUser({...editingUser, role: e.target.value as UserRole})} 
                            className={inputClass}
                          >
                            {roles.map(r => <option key={r} value={r}>{r}</option>)}
                          </select>
                        </td>
                        <td className="px-2 py-2 align-top min-w-[220px]">
                          <button
                            onClick={() => setCityModalOpen(true)}
                            className="w-full px-3 py-2 text-left bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
                          >
                            {editingUser.assignedCities?.length ? `${editingUser.assignedCities.length}/${allCities.length} sélectionnée(s)` : 'Sélectionner des villes'}
                          </button>
                        </td>
                        <td className="px-2 py-2 align-top min-w-[220px]">
                          <MultiSelectDropdown
                            label="Types"
                            options={allClientTypes}
                            selectedOptions={editingUser.assignedClientTypes || []}
                            onChange={(selected) => setEditingUser({...editingUser, assignedClientTypes: selected as ClientType[]})}
                          />
                        </td>
                        <td className="px-4 py-2 text-right align-top">
                          <div className="flex gap-2 justify-end">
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
                          <div className="flex gap-2 justify-end">
                            <button 
                              onClick={() => setEditingUser(user)} 
                              className="text-blue-500 hover:text-blue-700" 
                              title="Modifier"
                            >
                              <PencilSquareIcon className="h-5 w-5"/>
                            </button>
                            <button 
                              onClick={() => {
                                setUserForPasswordReset(user);
                                setPasswordModalOpen(true);
                              }} 
                              className="text-orange-500 hover:text-orange-700" 
                              title="Réinitialiser mot de passe"
                            >
                              <KeyIcon className="h-5 w-5"/>
                            </button>
                            <button 
                              onClick={() => setUserToDelete(user)} 
                              disabled={currentUser?.id === user.id} 
                              className="text-red-500 hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed" 
                              title="Supprimer"
                            >
                              <TrashIcon className="h-5 w-5"/>
                            </button>
                          </div>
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

      <CitySelectorModal
        isOpen={cityModalOpen}
        onClose={() => setCityModalOpen(false)}
        allCities={allCities}
        selected={editingUser?.assignedCities || []}
        onApply={(next)=> editingUser && setEditingUser({...editingUser, assignedCities: next})}
        title={`Villes assignées — ${editingUser?.name || ''}`}
      />

      <PasswordResetModal
        isOpen={passwordModalOpen}
        onClose={() => {
          setPasswordModalOpen(false);
          setUserForPasswordReset(null);
          setNewPassword('');
          setConfirmPassword('');
        }}
        onConfirm={handlePasswordReset}
        userName={userForPasswordReset?.name || ''}
        newPassword={newPassword}
        confirmPassword={confirmPassword}
        onPasswordChange={setNewPassword}
        onConfirmPasswordChange={setConfirmPassword}
      />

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