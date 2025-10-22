import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { useClients, NewClient } from '../../context/ClientContext';
import { useNotification } from '../../context/NotificationContext';
import { DocumentArrowUpIcon } from '../../components/icons/Icons';
import type { ClientType } from '../../types';

const normalizeType = (raw: any): ClientType => {
  const v = String(raw || '').trim().toLowerCase();
  if (v === 'pharmacie' || v === 'pharmacy') return 'Pharmacie 1';
  if (v === 'pharmacie 1') return 'Pharmacie 1';
  if (v === 'pharmacie 2') return 'Pharmacie 2';
  if (v === 'pharmacie 3') return 'Pharmacie 3';
  if (v === 'parapharmacie') return 'Parapharmacie';
  if (v.includes('grossiste') && v.includes('paraph')) return 'Grossiste Parapharmacie';
  if (v.includes('grossiste')) return 'Grossiste Pharmacie';
  return 'Divers';
};

const ImportClients: React.FC = () => {
  const [importedClients, setImportedClients] = useState<NewClient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { importClients } = useClients();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const handleFileUpload = (file: File) => {
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json<any>(worksheet);

        const requiredFields = ['nom', 'ville'];
        const clientsData: NewClient[] = json.map((row, index) => {
            for(const field of requiredFields) {
                if(row[field] === undefined || row[field] === null || String(row[field]).trim() === '') {
                    throw new Error(`Champ obligatoire manquant '${field}' à la ligne ${index + 2}`);
                }
            }
            return {
                name: row.nom,
                type: normalizeType(row.categorie),
                city: row.ville,
                phone: String(row.telephone || ''),
                address: row.adresse || '',
                email: row.email || '',
                contactPerson: row.contact_principal,
                notes: row.notes,
                managerName: row.nom_gerant,
                managerPhone: String(row.telephone_gerant || ''),
                buyer1Name: row.nom_acheteur1,
                buyer1Phone: String(row.telephone_acheteur1 || ''),
                buyer2Name: row.nom_acheteur2,
                buyer2Phone: String(row.telephone_acheteur2 || ''),
            };
        });
        setImportedClients(clientsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la lecture du fichier.');
        setImportedClients([]);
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
    if (importedClients.length > 0) {
      importClients(importedClients);
      showNotification(`${importedClients.length} clients importés avec succès !`, 'success');
      navigate('/clients/liste');
    }
  };
  
  const downloadTemplate = () => {
    const templateData = [{
        nom: 'Pharmacie Exemple',
        categorie: 'Pharmacie 1',
        ville: 'Casablanca',
        telephone: '0522000000',
        adresse: '123 Rue de la Liberté, Casablanca',
        email: 'contact@pharmacie.ma',
        contact_principal: 'Dr. Dupont',
        nom_gerant: 'Mr. Martin',
        telephone_gerant: '0661000000',
        nom_acheteur1: 'Mme. Alaoui',
        telephone_acheteur1: '0662000000',
        nom_acheteur2: 'Mr. Bennis',
        telephone_acheteur2: '0663000000',
        notes: 'Informations additionnelles ici'
    }];
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Clients");
    XLSX.writeFile(workbook, "template_clients.xlsx");
  }

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Importer des clients depuis Excel</h1>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Étape 1: Télécharger le modèle</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-4">Assurez-vous que votre fichier Excel contient bien les colonnes obligatoires : <b>nom, ville</b>. Les autres colonnes sont optionnelles. La colonne <b>categorie</b> peut être "Pharmacie 1", "Pharmacie 2", "Pharmacie 3", "Parapharmacie", "Grossiste Pharmacie", "Grossiste Parapharmacie" ou sera mappée automatiquement.</p>
        <button onClick={downloadTemplate} className="bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-700">
            Télécharger le modèle
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Étape 2: Charger votre fichier</h2>
        <div 
            onDrop={onDrop}
            onDragOver={onDragOver}
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-10 text-center cursor-pointer hover:border-green-500"
            onClick={() => document.getElementById('file-upload')?.click()}
        >
          <DocumentArrowUpIcon className="h-12 w-12 mx-auto text-gray-400" />
          <p className="mt-2 text-gray-600 dark:text-gray-300">Glissez-déposez votre fichier ici, ou cliquez pour sélectionner un fichier.</p>
          <input type="file" id="file-upload" className="hidden" accept=".xlsx, .xls" onChange={onFileChange} />
        </div>
        {error && <p className="mt-4 text-red-500 text-center">{error}</p>}
      </div>

      {importedClients.length > 0 && (
        <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Aperçu des données à importer ({importedClients.length})</h2>
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-2">Nom</th>
                  <th className="px-4 py-2">Adresse</th>
                  <th className="px-4 py-2">Ville</th>
                  <th className="px-4 py-2">Type</th>
                  <th className="px-4 py-2">Gérant</th>
                </tr>
              </thead>
              <tbody>
                {importedClients.map((client, index) => (
                  <tr key={index} className="border-b dark:border-gray-700">
                    <td className="px-4 py-2">{client.name}</td>
                    <td className="px-4 py-2">{client.address}</td>
                    <td className="px-4 py-2">{client.city}</td>
                    <td className="px-4 py-2">{client.type}</td>
                    <td className="px-4 py-2">{client.managerName}</td>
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
              Confirmer et Importer {importedClients.length} clients
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportClients;
