import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { useClients, NewClient } from '../../context/ClientContext';
import { useNotification } from '../../context/NotificationContext';
import { DocumentArrowUpIcon } from '../../components/icons/Icons';
import type { PVType, PVStatus } from '../../types';

const normalizePVType = (raw: any): PVType => {
  const v = String(raw || '').trim().toLowerCase();
  if (v === 'pharmacie' || v === 'pharmacy') return 'Pharmacie';
  if (v === 'parapharmacie') return 'Parapharmacie';
  return 'Pharmacie';
};

const normalizePVStatus = (raw: any): PVStatus => {
  const v = String(raw || '').trim().toLowerCase();
  if (v === 'actif') return 'Actif';
  if (v === 'nouveau') return 'Nouveau';
  if (v === 'dormant') return 'Dormant';
  if (v === 'sans stock') return 'Sans stock';
  return 'Nouveau';
};

const templateHeaders = [
  'pv_name',
  'pv_type',
  'pv_status',
  'pv_address',
  'pv_quarter',
  'city',
  'phone',
  'buyer_name',
  'buyer_function',
  'buyer_availability',
  'dealer_name',
  'dealer_phone',
  'dealer_influence',
  'dealer_motivation',
  'dealer_schedule',
  'dealer_contract_info',
  'current_stock',
  'activation_type',
  'wholesaler_name',
  'selected_pack',
  'notes'
];

const parseClientFromRow = (row: any): Partial<NewClient> => {
  return {
    pvName: row.pv_name || row['Nom PV'] || row.nom,
    pvType: normalizePVType(row.pv_type || row['Type'] || row.categorie),
    pvStatus: normalizePVStatus(row.pv_status || row['Statut']) || 'Nouveau',
    pvAddress: row.pv_address || row['Adresse'] || row.adresse,
    pvQuarter: row.pv_quarter || row['Quartier'],
    city: row.city || row['Ville'] || row.ville,
    phone: String(row.phone || row['Téléphone'] || row.telephone || ''),
    buyerName: row.buyer_name || row['Acheteur'] || row.contact_principal,
    buyerFunction: row.buyer_function,
    buyerAvailability: row.buyer_availability,
    dealerName: row.dealer_name || row['Dealer'] || row.nom_gerant,
    dealerPhone: String(row.dealer_phone || row.telephone_gerant || ''),
    dealerInfluence: row.dealer_influence,
    dealerMotivation: row.dealer_motivation,
    dealerSchedule: row.dealer_schedule,
    dealerContractInfo: row.dealer_contract_info,
    currentStock: row.current_stock,
    activationType: row.activation_type,
    wholesalerName: row.wholesaler_name || row['Grossiste'],
    selectedPack: row.selected_pack || row['Pack'],
    notes: row.notes || row['Notes']
  };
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

      const requiredFields = ['pv_name', 'pv_type'];        const clientsData: NewClient[] = json.map((row, index) => {
          // Vérifier les champs obligatoires (avec compatibilité ancienne structure)
          const pvName = row.pv_name || row['Nom PV'] || row.nom;
          const city = row.city || row['Ville'] || row.ville;
          
          if (!pvName || String(pvName).trim() === '') {
            throw new Error(`Champ obligatoire manquant 'pv_name' (ou 'nom') à la ligne ${index + 2}`);
          }
          if (!city || String(city).trim() === '') {
            throw new Error(`Champ obligatoire manquant 'city' (ou 'ville') à la ligne ${index + 2}`);
          }

                    // Vérifier pv_type obligatoire
            const pvType = row.pv_type || row['Type'] || row.categorie;
            if (!pvType || String(pvType).trim() === '') {
              throw new Error(`Champ obligatoire manquant 'pv_type' (ou 'Type') à la ligne ${index + 2}`);
            }

          return parseClientFromRow(row) as NewClient;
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
      pv_name: 'Pharmacie Exemple',
      pv_type: 'Pharmacie',
      pv_status: 'Nouveau',
      pv_address: '123 Rue de la Liberté',
      pv_quarter: 'Quartier Liberté',
      city: 'Casablanca',
      phone: '0522000000',
      buyer_name: 'Dr. Dupont',
      buyer_function: 'Pharmacien titulaire',
      buyer_availability: 'Matin 9h-12h',
      dealer_name: 'Mr. Martin',
      dealer_phone: '0661000000',
      dealer_influence: 'Forte',
      dealer_motivation: 'Intéressé par nouveaux produits',
      dealer_schedule: '10h-17h',
      dealer_contract_info: 'Contrat en cours',
      current_stock: '50 boites',
      activation_type: 'Activation standard',
      wholesaler_name: 'Grossiste ABC',
      selected_pack: 'Pack Premium',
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
        <p className="text-gray-600 dark:text-gray-300 mb-4">
        <p className="text-gray-600 dark:text-gray-300 mb-4">        <button 
                                                                                 Assurez-vous que votre fichier Excel contient bien les colonnes obligatoires : <b>pv_name, pv_type</b>. Les autres colonnes sont optionnelles. La colonne <b>pv_type</b> peut être "Pharmacie" ou "Parapharmacie".
          onClick={downloadTemplate}
          className="bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-700"
        >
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
                  <th className="px-4 py-2">Nom PV</th>
                  <th className="px-4 py-2">Type</th>
                  <th className="px-4 py-2">Statut</th>
                  <th className="px-4 py-2">Ville</th>
                  <th className="px-4 py-2">Acheteur</th>
                  <th className="px-4 py-2">Dealer</th>
                </tr>
              </thead>
              <tbody>
                {importedClients.map((client, index) => (
                  <tr key={index} className="border-b dark:border-gray-700">
                    <td className="px-4 py-2">{client.pvName}</td>
                    <td className="px-4 py-2">{client.pvType}</td>
                    <td className="px-4 py-2">{client.pvStatus}</td>
                    <td className="px-4 py-2">{client.city}</td>
                    <td className="px-4 py-2">{client.buyerName || '-'}</td>
                    <td className="px-4 py-2">{client.dealerName || '-'}</td>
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
