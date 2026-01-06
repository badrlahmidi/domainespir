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
  if (v === 'parapharmacie' || v === 'grossiste parapharmacie') return 'Parapharmacie';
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

// Template avec colonnes en français (comme l'export)
const templateHeaders = [
  'Nom PV',
  'Type',
  'Statut',
  'Adresse',
  'Quartier',
  'Ville',
  'T\u00e9l\u00e9phone',
  'Nom Acheteur',
  'Fonction Acheteur',
  'Nom Dealer',
  'T\u00e9l\u00e9phone Dealer',
  "D' Stock Actuel",
  'Notes'
];

const parseClientFromRow = (row: any): Partial<NewClient> => {
  // Support des colonnes en fran\u00e7ais ET techniques
  return {
    pvName: row['Nom PV'] || row.pv_name || row['Nom'] || row.nom,
    pvType: normalizePVType(row['Type'] || row.pv_type || row.categorie),
    pvStatus: normalizePVStatus(row['Statut'] || row.pv_status) || 'Nouveau',
    pvAddress: row['Adresse'] || row.pv_address || row.adresse,
    pvQuarter: row['Quartier'] || row.pv_quarter,
    city: row['Ville'] || row.city || row.ville,
    phone: String(row['T\u00e9l\u00e9phone'] || row.phone || row['T\u00e9l\u00e9phone'] || row.telephone || ''),
    buyerName: row['Nom Acheteur'] || row.buyer_name || row['Acheteur'] || row.contact_principal,
    buyerFunction: row['Fonction Acheteur'] || row.buyer_function,
    buyerAvailability: row.buyer_availability,
    dealerName: row['Nom Dealer'] || row.dealer_name || row['Dealer'] || row.nom_gerant,
    dealerPhone: String(row['T\u00e9l\u00e9phone Dealer'] || row.dealer_phone || row.telephone_gerant || ''),
    dealerInfluence: row.dealer_influence,
    dealerMotivation: row.dealer_motivation,
    dealerSchedule: row.dealer_schedule,
    dealerContractInfo: row.dealer_contract_info,
    currentStock: row["D' Stock Actuel"] || row.current_stock,
    activationType: row.activation_type,
    wholesalerName: row.wholesaler_name || row['Grossiste'],
    selectedPack: row.selected_pack || row['Pack'],
    notes: row['Notes'] || row.notes || row['Notes']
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

        const clientsData: NewClient[] = json.map((row, index) => {
          // V\u00e9rifier les champs obligatoires
          const pvName = row['Nom PV'] || row.pv_name || row['Nom'] || row.nom;
          const pvType = row['Type'] || row.pv_type || row.categorie;
                    const city = row['Ville'] || row.city || row.ville;
          
          if (!pvName || String(pvName).trim() === '') {
            throw new Error(`Champ obligatoire manquant 'Nom PV' \u00e0 la ligne ${index + 2}`);
          }
          
          if (!pvType || String(pvType).trim() === '') {
            throw new Error(`Champ obligatoire manquant 'Type' \u00e0 la ligne ${index + 2}`);
          }

                    if (!city || String(city).trim() === '') {
            throw new Error(`Champ obligatoire manquant 'Ville' \u00e0 la ligne ${index + 2}`);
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
      showNotification(`${importedClients.length} clients import\u00e9s avec succ\u00e8s !`, 'success');
      navigate('/clients/liste');
    }
  };
  
  const downloadTemplate = () => {
    const templateData = [{
      'Nom PV': 'Pharmacie Exemple',
      'Type': 'Pharmacie',
      'Statut': 'Nouveau',
      'Adresse': '123 Rue de la Libert\u00e9',
      'Quartier': 'Quartier Libert\u00e9',
      'Ville': 'Casablanca',
      'T\u00e9l\u00e9phone': '0522000000',
      'Nom Acheteur': 'Dr. Dupont',
      'Fonction Acheteur': 'Pharmacien titulaire',
      'Nom Dealer': 'Mr. Martin',
      'T\u00e9l\u00e9phone Dealer': '0661000000',
      "D' Stock Actuel": '50 boites',
      'Notes': 'Informations additionnelles ici'
    }];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Clients");
    XLSX.writeFile(workbook, "template_import_clients.xlsx");
  }

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Importer des clients depuis Excel</h1>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">\u00c9tape 1: T\u00e9l\u00e9charger le mod\u00e8le</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          T\u00e9l\u00e9chargez le mod\u00e8le Excel avec les colonnes en fran\u00e7ais (identique \u00e0 l'export).
          Les colonnes obligatoires sont : Nom PV, Type et Ville. Toutes les autres colonnes sont optionnelles.
        </p>
        <button
          onClick={downloadTemplate}
          className="bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-700"
        >
          T\u00e9l\u00e9charger le mod\u00e8le
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">\u00c9tape 2: Charger votre fichier</h2>
        <div 
          onDrop={onDrop}
          onDragOver={onDragOver}
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-10 text-center cursor-pointer hover:border-green-500"
          onClick={() => document.getElementById('file-upload')?.click()}
        >
          <DocumentArrowUpIcon className="h-12 w-12 mx-auto text-gray-400" />
          <p className="mt-2 text-gray-600 dark:text-gray-300">Glissez-d\u00e9posez votre fichier ici, ou cliquez pour s\u00e9lectionner un fichier.</p>
          <input type="file" id="file-upload" className="hidden" accept=".xlsx, .xls" onChange={onFileChange} />
        </div>

        {error && <p className="mt-4 text-red-500 text-center">{error}</p>}
      </div>

      {importedClients.length > 0 && (
        <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Aper\u00e7u des donn\u00e9es \u00e0 importer ({importedClients.length})</h2>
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
