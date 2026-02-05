import React, { useMemo, useState, useEffect } from 'react';
import { useClients } from '../../context/ClientContext';
import type { ClientType } from '@/types';
import { useAuth, User, UserRole } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  PencilSquareIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  KeyIcon,
  MagnifyingGlassIcon,
} from '../../components/icons/Icons';
import ConfirmationModal from '../../components/ConfirmationModal';
import MultiSelectDropdown from '../../components/MultiSelectDropdown';
import CitySelectorModal from '../../components/CitySelectorModal';
import PasswordResetModal from '../../components/PasswordResetModal';

const PAGE_SIZE = 10;

const UserManagementPage: React.FC = () => {
  const {
    users,
    addUser,
    updateUser,
    deleteUser,
    currentUser,
    resetUserPassword,
  } = useAuth();
  const { clients } = useClients();

  const allCities = useMemo(
    () => [...new Set(clients.map(c => c.city))].sort(),
    [clients]
  );
  // Utiliser CLIENT_TYPES depuis les types pour cohérence
  const allClientTypes: ClientType[] = [
    'Pharmacie',
    'Pharmacie 1',
    'Pharmacie 2',
    'Pharmacie 3',
    'Parapharmacie',
    'Parapharmacie 1',
    'Parapharmacie 2',
    'Grossiste Pharmacie',
    'Grossiste Parapharmacie',
    'Divers',
  ];

  const { showNotification } = useNotification();

  const initialNewUserState = {
    name: '',
    password: '',
    role: 'Commercial' as UserRole,
    email: '',
  };
  const [newUser, setNewUser] = useState(initialNewUserState);
  const [isAdding, setIsAdding] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<UserRole | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [userForPasswordReset, setUserForPasswordReset] = useState<User | null>(
    null
  );
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterRole]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newUser.name || !newUser.password || !newUser.email) {
      showNotification(
        "Le nom, l'email et le mot de passe sont requis.",
        'error'
      );
      return;
    }

    const password = newUser.password;
    if (password.length < 12) {
      showNotification(
        'Le mot de passe doit contenir au moins 12 caractères.',
        'error'
      );
      return;
    }
    if (!/[A-Z]/.test(password)) {
      showNotification(
        'Le mot de passe doit contenir au moins une majuscule.',
        'error'
      );
      return;
    }
    if (!/[a-z]/.test(password)) {
      showNotification(
        'Le mot de passe doit contenir au moins une minuscule.',
        'error'
      );
      return;
    }
    if (!/[0-9]/.test(password)) {
      showNotification(
        'Le mot de passe doit contenir au moins un chiffre.',
        'error'
      );
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/.test(password)) {
      showNotification(
        'Le mot de passe doit contenir au moins un caractère spécial (!@#$%...).',
        'error'
      );
      return;
    }

    setIsAdding(true);
    try {
      await addUser(newUser);
      setNewUser(initialNewUserState);
    } finally {
      setIsAdding(false);
    }
  };

  const handleUpdateUser = () => {
    if (editingUser) {
      updateUser(editingUser);
      setEditingUser(null);
    }
  };

  const handlePasswordReset = async () => {
    // Validation basique côté client (validation complète côté serveur)
    if (newPassword !== confirmPassword) {
      showNotification('Les mots de passe ne correspondent pas.', 'error');
      return;
    }

    // Validation complète du mot de passe (12 caractères, majuscule, minuscule, chiffre, spécial)
    if (newPassword.length < 12) {
      showNotification(
        'Le mot de passe doit contenir au moins 12 caractères.',
        'error'
      );
      return;
    }

    if (
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword) ||
      !/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/.test(newPassword)
    ) {
      showNotification(
        'Le mot de passe doit contenir une majuscule, une minuscule, un chiffre et un caractère spécial.',
        'error'
      );
      return;
    }

    if (userForPasswordReset) {
      const success = await resetUserPassword(
        userForPasswordReset.id,
        newPassword
      );
      if (success) {
        setPasswordModalOpen(false);
        setUserForPasswordReset(null);
        setNewPassword('');
        setConfirmPassword('');
      }
    }
  };

  const roles: UserRole[] = [
    'Admin',
    'Gérant',
    'Responsable',
    'Commercial',
    'Délégué',
    'Validateur',
    'Livreur',
    'Reception',
    'Logistique',
  ];

  const filteredUsers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return users.filter(u => {
      const matchSearch =
        !term ||
        u.name?.toLowerCase().includes(term) ||
        (u.email ?? '').toLowerCase().includes(term);
      const matchRole = filterRole === 'all' || u.role === filterRole;
      return matchSearch && matchRole;
    });
  }, [users, searchTerm, filterRole]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, currentPage]);

  const inputClass =
    'block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-lime-500 focus:border-lime-500';

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            Liste des Utilisateurs
          </h2>

          {users.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-4">
              <div className="relative flex-1 min-w-[180px]">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Rechercher par nom ou email..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-lime-500 focus:border-lime-500"
                  aria-label="Rechercher par nom ou email"
                />
              </div>
              <select
                value={filterRole}
                onChange={e =>
                  setFilterRole(e.target.value as UserRole | 'all')
                }
                className="px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-lime-500 min-w-[160px]"
                aria-label="Filtrer par rôle"
              >
                <option value="all">Tous les rôles</option>
                {roles.map(r => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          )}

          {users.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 py-8 text-center">
              Aucun utilisateur pour le moment. Ajoutez-en un via le formulaire
              ci-contre.
            </p>
          ) : filteredUsers.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 py-8 text-center">
              Aucun utilisateur ne correspond à la recherche ou au filtre.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-2">Nom</th>
                    <th className="px-4 py-2">Email</th>
                    <th className="px-4 py-2">Rôle</th>
                    <th className="px-4 py-2">Villes Assignées</th>
                    <th className="px-4 py-2">Types de clients Assignés</th>
                    <th className="px-4 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map(user => (
                    <tr key={user.id} className="border-b dark:border-gray-700">
                      {editingUser?.id === user.id ? (
                        <>
                          <td className="px-2 py-2 align-top">
                            <input
                              type="text"
                              value={editingUser.name}
                              onChange={e =>
                                setEditingUser({
                                  ...editingUser,
                                  name: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </td>
                          <td className="px-2 py-2 align-top text-gray-500 dark:text-gray-400 text-xs">
                            {editingUser.email || '—'}
                          </td>
                          <td className="px-2 py-2 align-top">
                            <select
                              value={editingUser.role}
                              onChange={e =>
                                setEditingUser({
                                  ...editingUser,
                                  role: e.target.value as UserRole,
                                })
                              }
                              className={inputClass}
                            >
                              {roles.map(r => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-2 py-2 align-top min-w-[220px]">
                            <button
                              onClick={() => setCityModalOpen(true)}
                              className="w-full px-3 py-2 text-left bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
                            >
                              {editingUser.assignedCities?.length
                                ? `${editingUser.assignedCities.length}/${allCities.length} sélectionnée(s)`
                                : 'Sélectionner des villes'}
                            </button>
                          </td>
                          <td className="px-2 py-2 align-top min-w-[220px]">
                            <MultiSelectDropdown
                              label="Types"
                              options={allClientTypes}
                              selectedOptions={
                                editingUser.assignedClientTypes || []
                              }
                              onChange={selected =>
                                setEditingUser({
                                  ...editingUser,
                                  assignedClientTypes: selected as ClientType[],
                                })
                              }
                            />
                          </td>
                          <td className="px-4 py-2 text-right align-top">
                            <div className="flex gap-2 justify-end">
                              <button
                                onClick={handleUpdateUser}
                                className="text-lime-500 hover:text-lime-700"
                                title="Enregistrer"
                                aria-label="Enregistrer les modifications"
                              >
                                <CheckIcon className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => setEditingUser(null)}
                                className="text-red-500 hover:text-red-700"
                                title="Annuler"
                                aria-label="Annuler l'édition"
                              >
                                <XMarkIcon className="h-5 w-5" />
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-4 py-2 font-medium text-gray-900 dark:text-white">
                            {user.name}
                          </td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-300">
                            {user.email || '—'}
                          </td>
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
                                aria-label="Modifier l'utilisateur"
                              >
                                <PencilSquareIcon className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => {
                                  setUserForPasswordReset(user);
                                  setPasswordModalOpen(true);
                                }}
                                className="text-orange-500 hover:text-orange-700"
                                title="Réinitialiser mot de passe"
                                aria-label="Réinitialiser le mot de passe"
                              >
                                <KeyIcon className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => setUserToDelete(user)}
                                disabled={currentUser?.id === user.id}
                                className="text-red-500 hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed"
                                title="Supprimer"
                                aria-label="Supprimer l'utilisateur"
                              >
                                <TrashIcon className="h-5 w-5" />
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
          )}

          {filteredUsers.length > 0 && totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Affichage {(currentPage - 1) * PAGE_SIZE + 1}-
                {Math.min(currentPage * PAGE_SIZE, filteredUsers.length)} sur{' '}
                {filteredUsers.length}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  Précédent
                </button>
                <span className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300">
                  Page {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage(p => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-fit">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            Ajouter un Utilisateur
          </h2>
          <form onSubmit={handleAddUser} className="space-y-4">
            <div>
              <label
                htmlFor="new-user-name"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Nom d'utilisateur
              </label>
              <input
                id="new-user-name"
                type="text"
                value={newUser.name}
                onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                className={inputClass}
                required
                aria-required="true"
              />
            </div>
            <div>
              <label
                htmlFor="new-user-email"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Email
              </label>
              <input
                id="new-user-email"
                type="email"
                value={newUser.email}
                onChange={e =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
                className={inputClass}
                required
                aria-required="true"
              />
            </div>
            <div>
              <label
                htmlFor="new-user-password"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Mot de passe
              </label>
              <input
                id="new-user-password"
                type="password"
                value={newUser.password}
                onChange={e =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
                className={inputClass}
                required
                aria-required="true"
                aria-describedby="new-user-password-hint"
              />
              <p
                id="new-user-password-hint"
                className="mt-1 text-xs text-gray-500 dark:text-gray-400"
              >
                12 caractères min., une majuscule, une minuscule, un chiffre, un
                caractère spécial (!@#$%...)
              </p>
            </div>
            <div>
              <label
                htmlFor="new-user-role"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Rôle
              </label>
              <select
                id="new-user-role"
                value={newUser.role}
                onChange={e =>
                  setNewUser({ ...newUser, role: e.target.value as UserRole })
                }
                className={inputClass}
              >
                {roles.map(r => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={isAdding}
              className="w-full bg-lime-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-lime-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAdding ? 'Ajout en cours…' : 'Ajouter'}
            </button>
          </form>
        </div>
      </div>

      <CitySelectorModal
        isOpen={cityModalOpen}
        onClose={() => setCityModalOpen(false)}
        allCities={allCities}
        selected={editingUser?.assignedCities || []}
        onApply={next =>
          editingUser &&
          setEditingUser({ ...editingUser, assignedCities: next })
        }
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
