import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  loadWorkbookFromBuffer,
  getFirstSheetAsJson,
  createAndDownloadExcel,
} from '@/utils/excel';
import { useProducts, NewProduct } from '../../context/ProductContext';
import { useNotification } from '../../context/NotificationContext';
import { DocumentArrowUpIcon } from '../../components/icons/Icons';

const ImportProducts: React.FC = () => {
  const [importedProducts, setImportedProducts] = useState<NewProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { importProducts } = useProducts();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const handleFileUpload = (file: File) => {
    setError(null);
    const reader = new FileReader();
    reader.onload = async e => {
      try {
        const data = e.target?.result as ArrayBuffer;
        if (!data) throw new Error('Fichier vide.');
        const workbook = await loadWorkbookFromBuffer(data);
        const json = getFirstSheetAsJson(workbook) as Record<string, unknown>[];

        const requiredFields = ['name', 'price', 'stock', 'category'];
        const productsData: NewProduct[] = json.map((row, index) => {
          for (const field of requiredFields) {
            if (row[field] === undefined || row[field] === null) {
              throw new Error(
                `Champ manquant '${field}' à la ligne ${index + 2}`
              );
            }
          }
          return {
            name: String(row.name),
            price: Number(row.price),
            stock: Number(row.stock),
            category: String(row.category),
            imageUrl: row.imageUrl != null ? String(row.imageUrl) : '',
            stockThreshold:
              row.stockThreshold != null
                ? Number(row.stockThreshold)
                : undefined,
          };
        });
        setImportedProducts(productsData);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Erreur lors de la lecture du fichier.'
        );
        setImportedProducts([]);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const onDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      handleFileUpload(event.dataTransfer.files[0]);
    }
  }, []);

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      handleFileUpload(event.target.files[0]);
    }
  };

  const handleImportConfirm = () => {
    if (importedProducts.length > 0) {
      importProducts(importedProducts);
      showNotification(
        `${importedProducts.length} produits importés avec succès !`,
        'success'
      );
      navigate('/articles/liste');
    }
  };

  const downloadTemplate = () => {
    const templateData = [
      {
        name: 'Exemple Produit',
        price: 25.5,
        stock: 100,
        category: 'Exemple Catégorie',
        imageUrl: 'https://example.com/image.png',
        stockThreshold: 10,
      },
    ];
    createAndDownloadExcel('Produits', 'template_produits.xlsx', templateData);
  };

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
        Importer des produits depuis Excel
      </h1>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">
          Étape 1: Télécharger le modèle
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Pour garantir que les données sont importées correctement, veuillez
          utiliser notre modèle Excel.
        </p>
        <button
          onClick={downloadTemplate}
          className="bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-700"
        >
          Télécharger le modèle
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">
          Étape 2: Charger votre fichier
        </h2>
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-10 text-center cursor-pointer hover:border-green-500"
          onClick={() => document.getElementById('file-upload')?.click()}
        >
          <DocumentArrowUpIcon className="h-12 w-12 mx-auto text-gray-400" />
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Glissez-déposez votre fichier ici, ou cliquez pour sélectionner un
            fichier.
          </p>
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept=".xlsx, .xls"
            onChange={onFileChange}
          />
        </div>
        {error && <p className="mt-4 text-red-500 text-center">{error}</p>}
      </div>

      {importedProducts.length > 0 && (
        <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            Aperçu des données à importer ({importedProducts.length})
          </h2>
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-2">Nom</th>
                  <th className="px-4 py-2">Prix</th>
                  <th className="px-4 py-2">Stock</th>
                  <th className="px-4 py-2">Catégorie</th>
                  <th className="px-4 py-2">Seuil</th>
                </tr>
              </thead>
              <tbody>
                {importedProducts.map((product, index) => (
                  <tr key={index} className="border-b dark:border-gray-700">
                    <td className="px-4 py-2">{product.name}</td>
                    <td className="px-4 py-2">{product.price.toFixed(2)}</td>
                    <td className="px-4 py-2">{product.stock}</td>
                    <td className="px-4 py-2">{product.category}</td>
                    <td className="px-4 py-2">
                      {product.stockThreshold ?? '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleImportConfirm}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg shadow-md"
            >
              Confirmer et Importer {importedProducts.length} produits
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportProducts;
