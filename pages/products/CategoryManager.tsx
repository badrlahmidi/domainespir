import React, { useState } from 'react';
import { useCategories } from '../../context/CategoryContext';
import { useNotification } from '../../context/NotificationContext';
import ConfirmationModal from '../../components/ConfirmationModal';
import {
  PencilSquareIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  TagIcon,
} from '../../components/icons/Icons';

const CategoryManager: React.FC = () => {
  const {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    isCategoryInUse,
  } = useCategories();
  const { showNotification } = useNotification();
  const [newCategory, setNewCategory] = useState('');
  const [editingCategory, setEditingCategory] = useState<{
    oldName: string;
    newName: string;
  } | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategory.trim()) {
      addCategory(newCategory.trim());
      setNewCategory('');
    }
  };

  const handleUpdateCategory = () => {
    if (editingCategory && editingCategory.newName.trim()) {
      updateCategory(editingCategory.oldName, editingCategory.newName.trim());
      setEditingCategory(null);
    }
  };

  const handleDelete = (name: string) => {
    if (isCategoryInUse(name)) {
      showNotification(
        'Impossible de supprimer une catégorie utilisée par des produits.',
        'error'
      );
    } else {
      setCategoryToDelete(name);
    }
  };

  const confirmDelete = () => {
    if (categoryToDelete) {
      deleteCategory(categoryToDelete);
      showNotification(`Catégorie "${categoryToDelete}" supprimée.`, 'success');
      setCategoryToDelete(null);
    }
  };

  return (
    <>
      <div className="container mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
          Gestion des Catégories
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Add Category Form */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-fit">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
              Ajouter une catégorie
            </h2>
            <form onSubmit={handleAddCategory} className="flex gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value)}
                placeholder="Nom de la nouvelle catégorie"
                className="flex-grow p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700"
              >
                Ajouter
              </button>
            </form>
          </div>

          {/* Category List */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
              Liste des catégories
            </h2>
            <ul className="space-y-3">
              {categories.map(cat => (
                <li
                  key={cat}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  {editingCategory?.oldName === cat ? (
                    <div className="flex-grow flex items-center gap-2">
                      <TagIcon className="h-5 w-5 text-gray-500" />
                      <input
                        type="text"
                        value={editingCategory.newName}
                        onChange={e =>
                          setEditingCategory({
                            ...editingCategory,
                            newName: e.target.value,
                          })
                        }
                        className="flex-grow p-1 border border-gray-300 rounded-md dark:bg-gray-600"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <TagIcon className="h-5 w-5 mr-3 text-gray-500 dark:text-gray-400" />
                      <span className="text-gray-800 dark:text-white font-medium">
                        {cat}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    {editingCategory?.oldName === cat ? (
                      <>
                        <button
                          onClick={handleUpdateCategory}
                          className="text-green-500 hover:text-green-700"
                          title="Enregistrer"
                        >
                          <CheckIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => setEditingCategory(null)}
                          className="text-red-500 hover:text-red-700"
                          title="Annuler"
                        >
                          <XMarkIcon className="h-5 w-5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() =>
                            setEditingCategory({ oldName: cat, newName: cat })
                          }
                          className="text-blue-500 hover:text-blue-700"
                          title="Modifier"
                        >
                          <PencilSquareIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat)}
                          className="text-red-500 hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed"
                          title="Supprimer"
                          disabled={isCategoryInUse(cat)}
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
              {categories.length === 0 && (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  Aucune catégorie trouvée.
                </p>
              )}
            </ul>
          </div>
        </div>
      </div>
      <ConfirmationModal
        isOpen={!!categoryToDelete}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer la catégorie "${categoryToDelete}" ? Cette action est irréversible.`}
      />
    </>
  );
};

export default CategoryManager;
