import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, UserRole } from '../../types';
import { PlusIcon, TrashIcon, PencilIcon } from '@heroicons/react/24/outline';
import { useClients } from '../../context/ClientContext'; // Correction ici: useClients au lieu de useClient

const UserManagementPage: React.FC = () => {
  const { users, addUser, deleteUser, updateUser } = useAuth(); // Supposons que updateUser existe dans le contexte
  const { clients } = useClients(); // Correction ici: useClients()
  
  // États pour le formulaire
  const [formData, setFormData] = useState<Partial<User>>({
    role: 'Commercial',
    assignedCities: [],
    assignedClientTypes: []
  });
  const [password, setPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Liste des villes disponibles (extraites des clients existants pour l'exemple)
  // Idéalement, cela viendrait d'une liste de villes prédéfinie ou d'une API
  const availableCities = Array.from(new Set(clients.map(c => c.city).filter(Boolean))).sort();
  const availableClientTypes = ['Pharmacie', 'Parapharmacie', 'Grossiste', 'Autre'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.role) return;

    if (isEditing && formData.id) {
        // Logique de mise à jour (à implémenter dans AuthContext si pas déjà fait)
        // updateUser(formData.id, { ...formData, password: password || undefined });
        alert("Fonction de modification à venir");
    } else {
        addUser({
            username: formData.username,
            email: formData.email,
            role: formData.role as UserRole,
            assignedCities: formData.assignedCities,
            assignedClientTypes: formData.assignedClientTypes
        }, password);
    }
    
    // Reset
    setFormData({ role: 'Commercial', assignedCities: [], assignedClientTypes: [] });
    setPassword('');
    setIsEditing(false);
  };

  const handleEdit = (user: User) => {
      setFormData(user);
      setIsEditing(true);
      // Scroll vers le formulaire
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSelection = (list: string[] | undefined, item: string, field: 'assignedCities' | 'assignedClientTypes') => {
      const currentList = list || [];
      const newList = currentList.includes(item)
          ? currentList.filter(i => i !== item)
          : [...currentList, item];
      setFormData({ ...formData, [field]: newList });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Liste des Utilisateurs */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Liste des Utilisateurs</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs font-semibold text-gray-500 border-b border-gray-100 bg-gray-50">
                <th className="py-3 px-4">NOM D'UTILISATEUR</th>
                <th className="py-3 px-4">RÔLE</th>
                <th className="py-3 px-4">VILLES ASSIGNÉES</th>
                <th className="py-3 px-4">TYPES DE CLIENTS ASSIGNÉS</th>
                <th className="py-3 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {users.map(user => (
                <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 font-medium text-gray-900">{user.username}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold 
                        ${user.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 
                          user.role === 'Délégué' ? 'bg-blue-100 text-blue-700' :
                          user.role === 'Livreur' ? 'bg-orange-100 text-orange-700' :
                          'bg-green-100 text-green-700'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-500 max-w-xs truncate">
                    {user.assignedCities?.join(', ') || <span className="text-gray-300 italic">Toutes</span>}
                  </td>
                  <td className="py-3 px-4 text-gray-500">
                     {user.assignedClientTypes?.join(', ') || <span className="text-gray-300 italic">Tous</span>}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button onClick={() => handleEdit(user)} className="text-blue-600 hover:text-blue-800 p-1">
                        <PencilIcon className="h-4 w-4" />
                    </button>
                    {user.role !== 'Admin' && (
                        <button onClick={() => deleteUser(user.id)} className="text-red-500 hover:text-red-700 p-1">
                        <TrashIcon className="h-4 w-4" />
                        </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Formulaire Ajout/Modif */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-fit sticky top-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
            {isEditing ? 'Modifier Utilisateur' : 'Ajouter un Utilisateur'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom d'utilisateur</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-shadow"
              value={formData.username || ''}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-shadow"
              value={formData.email || ''}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <input
              type="password"
              required={!isEditing}
              placeholder={isEditing ? "Laisser vide pour ne pas changer" : ""}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-shadow"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
            <select
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-lime-500 focus:border-transparent bg-white"
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}
            >
              <option value="Commercial">Commercial</option>
              <option value="Délégué">Délégué</option>
              <option value="Livreur">Livreur</option>
              <option value="Admin">Admin</option>
              <option value="Validateur">Validateur</option>
            </select>
          </div>

          {/* Zones géographiques (Villes) */}
          {(formData.role === 'Commercial' || formData.role === 'Délégué' || formData.role === 'Livreur') && (
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Villes Assignées</label>
                  <div className="h-32 overflow-y-auto border border-gray-200 rounded-lg p-2 space-y-1 bg-gray-50">
                      {availableCities.map(city => (
                          <label key={city} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-100 p-1 rounded">
                              <input 
                                  type="checkbox" 
                                  checked={formData.assignedCities?.includes(city)}
                                  onChange={() => toggleSelection(formData.assignedCities, city, 'assignedCities')}
                                  className="rounded text-lime-600 focus:ring-lime-500"
                              />
                              <span className="text-sm text-gray-700">{city}</span>
                          </label>
                      ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Laissez vide pour accès global.</p>
              </div>
          )}

          {/* Types de clients */}
          {(formData.role === 'Commercial' || formData.role === 'Délégué') && (
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Types Clients Assignés</label>
                  <div className="flex flex-wrap gap-2">
                      {availableClientTypes.map(type => (
                          <button
                              key={type}
                              type="button"
                              onClick={() => toggleSelection(formData.assignedClientTypes, type, 'assignedClientTypes')}
                              className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                                  formData.assignedClientTypes?.includes(type)
                                  ? 'bg-lime-100 border-lime-500 text-lime-700'
                                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                              }`}
                          >
                              {type}
                          </button>
                      ))}
                  </div>
              </div>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 bg-lime-600 hover:bg-lime-700 text-white font-medium py-2 px-4 rounded-lg transition-colors shadow-sm mt-4"
          >
            {isEditing ? (
                <span>Mettre à jour</span>
            ) : (
                <>
                    <PlusIcon className="h-5 w-5" />
                    <span>Ajouter l'utilisateur</span>
                </>
            )}
          </button>
          
          {isEditing && (
              <button 
                type="button" 
                onClick={() => { setIsEditing(false); setFormData({ role: 'Commercial' }); setPassword(''); }}
                className="w-full text-center text-sm text-gray-500 hover:text-gray-700"
              >
                  Annuler
              </button>
          )}

        </form>
      </div>
    </div>
  );
};

export default UserManagementPage;