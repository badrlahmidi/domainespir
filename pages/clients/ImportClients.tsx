import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  loadWorkbookFromBuffer,
  getFirstSheetAsJson,
  createAndDownloadExcel,
} from '@/utils/excel';
import { useClients, NewClient } from '../../context/ClientContext';
import { useNotification } from '../../context/NotificationContext';
import { DocumentArrowUpIcon } from '../../components/icons/Icons';
import type {
  PVType,
  PVStatus,
  BuyerAvailability,
  DealerInfluence,
  DealerMotivation,
  CurrentStock,
  ActivationType,
} from '@/types';

const normalizePVType = (raw: any): PVType => {
  const v = String(raw || '')
    .trim()
    .toLowerCase();
  // Pharmacie
  if (v === 'pharmacie' || v === 'pharmacy') return 'Pharmacie';
  // Parapharmacie
  if (v === 'parapharmacie') return 'Parapharmacie';
  // Grossiste Pharmacie
  if (
    v === 'grossiste pharmacie' ||
    (v.includes('grossiste') && v.includes('pharmaci'))
  )
    return 'Grossiste Pharmacie';
  // Grossiste Parapharmacie
  if (
    v === 'grossiste parapharmacie' ||
    (v.includes('grossiste') && v.includes('parapharma'))
  )
    return 'Grossiste Parapharmacie';
  // Divers / Autre
  if (v === 'divers' || v === 'autre' || v === 'others') return 'Divers';
  // Par défaut: Pharmacie
  return 'Pharmacie';
};

const normalizePVStatus = (raw: any): PVStatus => {
  const v = String(raw || '')
    .trim()
    .toLowerCase();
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
  'Téléphone',
  'Nom Acheteur',
  'Fonction Acheteur',
  'Nom Dealer',
  'Téléphone Dealer',
  'Stock Actuel',
  'Notes',
];

const parseClientFromRow = (
  row: Record<string, unknown>
): Partial<NewClient> => {
  // Support des colonnes en français ET techniques
  return {
    pvName: (row['Nom PV'] ?? row.pv_name ?? row['Nom'] ?? row.nom) as string,
    pvType: normalizePVType(row['Type'] ?? row.pv_type ?? row.categorie),
    pvStatus: normalizePVStatus(row['Statut'] ?? row.pv_status) ?? 'Nouveau',
    pvAddress: (row['Adresse'] ?? row.pv_address ?? row.adresse) as string,
    city: (row['Ville'] ?? row.city ?? row.ville) as string,
    phone: String(row['Téléphone'] ?? row.phone ?? row.telephone ?? ''),
    buyerName: (row['Nom Acheteur'] ??
      row.buyer_name ??
      row['Acheteur'] ??
      row.contact_principal) as string,
    buyerFunction: (row['Fonction Acheteur'] ?? row.buyer_function) as string,
    buyerAvailability: row.buyer_availability as BuyerAvailability,
    dealerName: (row['Nom Dealer'] ??
      row.dealer_name ??
      row['Dealer'] ??
      row.nom_gerant) as string,
    dealerPhone: String(
      row['Téléphone Dealer'] ?? row.dealer_phone ?? row.telephone_gerant ?? ''
    ),
    dealerInfluence: row.dealer_influence as DealerInfluence,
    dealerMotivation: row.dealer_motivation as DealerMotivation,
    dealerSchedule: Array.isArray(row.dealer_schedule)
      ? (row.dealer_schedule as string[])
      : [],
    dealerContractInfo: (row.dealer_contract_info ?? row['Dealer']) as string,
    currentStock: (row["D' Stock Actuel"] ??
      row.current_stock ??
      '0') as CurrentStock,
    activationType: row.activation_type as ActivationType,
    wholesalerName: (row.wholesaler_name ?? row['Grossiste']) as string,
    selectedPack: (row.selected_pack ?? row['Pack']) as string | object,
    notes: (row['Notes'] ?? row.notes) as string,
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

    reader.onload = async e => {
      try {
        const data = e.target?.result as ArrayBuffer;
        if (!data) throw new Error('Fichier vide.');
        const workbook = await loadWorkbookFromBuffer(data);
        const json = getFirstSheetAsJson(workbook) as Record<string, unknown>[];

        const clientsData: NewClient[] = json.map((row, index) => {
          // Vérifier les champs obligatoires
          const pvName = row['Nom PV'] || row.pv_name || row['Nom'] || row.nom;
          const pvType = row['Type'] || row.pv_type || row.categorie;
          const city = row['Ville'] || row.city || row.ville;

          if (!pvName || String(pvName).trim() === '') {
            throw new Error(
              `Champ obligatoire manquant 'Nom PV' à la ligne ${index + 2}`
            );
          }

          if (!pvType || String(pvType).trim() === '') {
            throw new Error(
              `Champ obligatoire manquant 'Type' à la ligne ${index + 2}`
            );
          }

          if (!city || String(city).trim() === '') {
            throw new Error(
              `Champ obligatoire manquant 'Ville' à la ligne ${index + 2}`
            );
          }

          return parseClientFromRow(
            row as Record<string, unknown>
          ) as NewClient;
        });

        setImportedClients(clientsData);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Erreur lors de la lecture du fichier.'
        );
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
      showNotification(
        `${importedClients.length} clients importés avec succès !`,
        'success'
      );
      navigate('/clients/liste');
    }
  };

  const downloadTemplate = () => {
    const templateData = [
      {
        'Nom PV': 'Pharmacie Exemple',
        Type: 'Pharmacie',
        Statut: 'Nouveau',
        Adresse: '123 Rue de la Liberté',
        Quartier: 'Quartier Liberté',
        Ville: 'Casablanca',
        Téléphone: '0522000000',
        'Nom Acheteur': 'Dr. Dupont',
        'Fonction Acheteur': 'Pharmacien titulaire',
        'Nom Dealer': 'Mr. Martin',
        'Téléphone Dealer': '0661000000',
        'Stock Actuel': '50 boites',
        Notes: 'Informations additionnelles ici',
      },
    ];
    createAndDownloadExcel(
      'Clients',
      'template_import_clients.xlsx',
      templateData
    );
  };

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
        Importer des clients depuis Excel
      </h1>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">
          Étape 1: Télécharger le modèle
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Téléchargez le modèle Excel avec les colonnes en français (identique à
          l'export). Les colonnes obligatoires sont : Nom PV, Type et Ville.
          Toutes les autres colonnes sont optionnelles.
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

      {importedClients.length > 0 && (
        <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            Aperçu des données à importer ({importedClients.length})
          </h2>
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
