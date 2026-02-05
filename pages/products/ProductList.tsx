import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Product } from '@/types';
import { useProducts } from '../../context/ProductContext';
import { useOrders } from '../../context/OrderContext';
import { useNotification } from '../../context/NotificationContext';
import { usePermissions } from '../../hooks/usePermissions';
import ConfirmationModal from '../../components/ConfirmationModal';
import {
  PencilSquareIcon,
  TrashIcon,
  DocumentArrowDownIcon,
} from '../../components/icons/Icons';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { createAndDownloadExcel } from '@/utils/excel';

const ProductList: React.FC = () => {
  const { products, deleteProduct } = useProducts();
  const { orders } = useOrders();
  const { showNotification } = useNotification();
  const { can } = usePermissions();
  const navigate = useNavigate();
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Permissions CRUD granulaires
  const canCreateProduct = can('products.create');
  const canEditProduct = can('products.edit');
  const canDeleteProduct = can('products.delete');
  const canExportProducts = can('products.export');

  const handleDeleteClick = (product: Product) => {
    const isProductInUse = orders.some(order =>
      order.items.some(item => item.id === product.id)
    );
    if (isProductInUse) {
      showNotification(
        `Impossible de supprimer "${product.name}". Il est inclus dans des commandes existantes.`,
        'error'
      );
      return;
    }
    setProductToDelete(product);
  };

  const confirmDelete = () => {
    if (productToDelete) {
      deleteProduct(Number(productToDelete.id));
      showNotification(
        `Produit "${productToDelete.name}" supprimé avec succès.`,
        'success'
      );
      setProductToDelete(null);
    }
  };

  const getStockStatusClass = (product: Product) => {
    if (product.stock === 0) {
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    }
    if (product.stockThreshold && product.stock <= product.stockThreshold) {
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    }
    return 'bg-lime-100 text-lime-800 dark:bg-lime-900 dark:text-lime-200';
  };

  const exportToPDF = () => {
    setIsExporting(true);
    showNotification("Préparation de l'export PDF...", 'info');
    setTimeout(() => {
      const doc = new jsPDF();
      doc.text('Liste des Produits', 14, 15);
      autoTable(doc, {
        head: [['ID', 'Nom', 'Catégorie', 'Prix (MAD)', 'Stock', 'Seuil']],
        body: products.map(p => [
          p.id,
          p.name,
          p.category,
          p.price.toFixed(2),
          p.stock,
          p.stockThreshold ?? '-',
        ]),
        startY: 20,
      });
      doc.save('liste_produits.pdf');
      setIsExporting(false);
      showNotification('Export PDF généré avec succès.', 'success');
    }, 100);
  };

  const exportToXLSX = async () => {
    setIsExporting(true);
    showNotification("Préparation de l'export Excel...", 'info');
    try {
      const data = products.map(p => ({
        ID: p.id,
        Nom: p.name,
        Catégorie: p.category,
        Prix_MAD: p.price,
        Stock: p.stock,
        'Seuil de Stock': p.stockThreshold ?? '',
      }));
      await createAndDownloadExcel('Produits', 'liste_produits.xlsx', data);
      showNotification('Export Excel généré avec succès.', 'success');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <div className="container mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Liste des Produits
          </h1>
          <div className="flex gap-2">
            <button
              onClick={exportToXLSX}
              disabled={isExporting}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 flex items-center gap-2 disabled:bg-gray-400"
            >
              <DocumentArrowDownIcon className="h-5 w-5" />{' '}
              {isExporting ? 'Export...' : 'Excel'}
            </button>
            <button
              onClick={exportToPDF}
              disabled={isExporting}
              className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center gap-2 disabled:bg-gray-400"
            >
              <DocumentArrowDownIcon className="h-5 w-5" />{' '}
              {isExporting ? 'Export...' : 'PDF'}
            </button>
            {canCreateProduct && (
              <button
                onClick={() => navigate('/articles/ajouter')}
                className="bg-lime-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-lime-700"
              >
                Ajouter un Produit
              </button>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-6 py-3">
                    Produit
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Catégorie
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Prix
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Stock
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Seuil
                  </th>
                  <th scope="col" className="px-6 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr
                    key={product.id}
                    className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                  >
                    <th
                      scope="row"
                      className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white"
                    >
                      <div className="flex items-center">
                        <img
                          src={
                            product.imageUrl ||
                            'https://picsum.photos/seed/default/80/80'
                          }
                          alt={product.name}
                          className="w-10 h-10 rounded-md mr-4 object-cover"
                        />
                        <span>{product.name}</span>
                      </div>
                    </th>
                    <td className="px-6 py-4">{product.category}</td>
                    <td className="px-6 py-4">
                      {product.price.toFixed(2)} MAD
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStockStatusClass(product)}`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {product.stockThreshold ?? '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end items-center gap-3">
                        {canEditProduct && (
                          <button
                            onClick={() =>
                              navigate(`/articles/modifier/${product.id}`)
                            }
                            className="font-medium text-blue-600 dark:text-blue-500 hover:underline"
                            title="Modifier"
                          >
                            <PencilSquareIcon className="h-5 w-5" />
                          </button>
                        )}
                        {canDeleteProduct && (
                          <button
                            onClick={() => handleDeleteClick(product)}
                            className="font-medium text-red-600 dark:text-red-500 hover:underline"
                            title="Supprimer"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-gray-500 dark:text-gray-400"
                    >
                      Aucun produit trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <ConfirmationModal
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer le produit "${productToDelete?.name}" ? Cette action est irréversible.`}
      />
    </>
  );
};

export default ProductList;
