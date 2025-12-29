# Guide de mise à jour des pages Clients

Ce document liste toutes les modifications nécessaires pour finaliser la refonte du module clients.

## ✅ Fichiers déjà mis à jour

### 1. `types.ts` ✅
- Nouvelle interface `Client` créée avec tous les champs alignés sur `MedicalVisit`

### 2. `ClientForm.tsx` ✅
- Formulaire complet créé (copie de VisitForm.tsx adaptée)
- Tous les champs de la nouvelle structure Client

### 3. `ClientContext.tsx` ✅  
- Fonctions `mapDbClientToAppClient()` et `mapAppClientToDbClient()` créées
- Logique CRUD mise à jour pour nouvelle structure

### 4. `EditClient.tsx` ✅
- Mapping database mis à jour vers nouvelle structure
- Affichage de `pvName` au lieu de `name`

### 5. `AddClient.tsx` ✅
- Déjà simple, utilise ClientForm (pas de modifications nécessaires)

## 🔄 Fichiers restants à mettre à jour

### 6. `ClientList.tsx` ⚠️  
**Modifications nécessaires:**

#### Colonnes du tableau à changer:
```typescript
// AVANT
{ name, type, city, phone, contactPerson }

// APRÈS
{ pvName, pvType, city, phone, dealerName, pvStatus }
```

#### Filtres à adapter:
```typescript
// Remplacer "type" par "pvType"
const [selectedType, setSelectedType] = useState<ClientType | 'all'>('all');

// Ajouter filtre par pvStatus
const [selectedStatus, setSelectedStatus] = useState<string | 'all'>('all');
```

#### Fonction de filtrage:
```typescript
const filteredClients = listClients.filter(client => {
  // Filtre par recherche (pvName au lieu de name)
  const matchesSearch = client.pvName.toLowerCase().includes(searchTerm.toLowerCase())
    || client.city.toLowerCase().includes(searchTerm.toLowerCase())
    || (client.dealerName && client.dealerName.toLowerCase().includes(searchTerm.toLowerCase()));
  
  // Filtre par type PV
  const matchesType = selectedType === 'all' || client.pvType === selectedType;
  
  // Filtre par statut PV  
  const matchesStatus = selectedStatus === 'all' || client.pvStatus === selectedStatus;
  
  return matchesSearch && matchesType && matchesStatus;
});
```

#### Rendu des cellules du tableau:
```tsx
// Colonne Nom
<td className="px-6 py-4">
  <div className="font-medium text-gray-900 dark:text-white">
    {client.pvName}
  </div>
  <div className="text-sm text-gray-500">{client.pvQuarter}</div>
</td>

// Colonne Type
<td className="px-6 py-4">
  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
    client.pvType === 'Pharmacie' ? 'bg-blue-100 text-blue-800' :
    client.pvType === 'Parapharmacie' ? 'bg-purple-100 text-purple-800' :
    'bg-gray-100 text-gray-800'
  }`}>
    {client.pvType}
  </span>
</td>

// Colonne Dealer  
<td className="px-6 py-4">
  <div className="text-sm text-gray-900 dark:text-white">
    {client.dealerName || '-'}
  </div>
  <div className="text-xs text-gray-500">{client.dealerPhone || ''}</div>
</td>

// Colonne Statut
<td className="px-6 py-4">
  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
    client.pvStatus === 'Actif' ? 'bg-green-100 text-green-800' :
    client.pvStatus === 'En attente' ? 'bg-yellow-100 text-yellow-800' :
    client.pvStatus === 'Inactif' ? 'bg-red-100 text-red-800' :
    'bg-gray-100 text-gray-800'
  }`}>
    {client.pvStatus}
  </span>
</td>
```

---

### 7. `ClientDetail.tsx` ⚠️
**Modifications majeures nécessaires:**

#### Remplacer les sections actuelles par:

```tsx
// Section 1: Informations PV
<div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
  <h2 className="text-xl font-bold mb-4">Informations Point de Vente</h2>
  <div className="grid grid-cols-2 gap-4">
    <InfoField label="Nom PV" value={client.pvName} />
    <InfoField label="Type" value={client.pvType} />
    <InfoField label="Statut" value={client.pvStatus} />
    <InfoField label="Adresse" value={client.pvAddress} />
    <InfoField label="Quartier" value={client.pvQuarter} />
    <InfoField label="Ville" value={client.city} />
    <InfoField label="Téléphone" value={client.phone} />
  </div>
</div>

// Section 2: Informations Acheteur
<div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
  <h2 className="text-xl font-bold mb-4">Informations Acheteur</h2>
  <div className="grid grid-cols-2 gap-4">
    <InfoField label="Nom" value={client.buyerName} />
    <InfoField label="Fonction" value={client.buyerFunction} />
    <InfoField label="Disponibilité" value={client.buyerAvailability} />
  </div>
</div>

// Section 3: Informations Dealer
<div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
  <h2 className="text-xl font-bold mb-4">Informations Dealer</h2>
  <div className="grid grid-cols-2 gap-4">
    <InfoField label="Nom" value={client.dealerName} />
    <InfoField label="Téléphone" value={client.dealerPhone} />
    <InfoField label="Influence" value={client.dealerInfluence} />
    <InfoField label="Motivation" value={client.dealerMotivation} />
    <InfoField label="Horaires" value={client.dealerSchedule} />
    <InfoField label="Contrat" value={client.dealerContractInfo} />
  </div>
</div>

// Section 4: Stock et Activation
<div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
  <h2 className="text-xl font-bold mb-4">Stock et Activation</h2>
  <div className="grid grid-cols-2 gap-4">
    <InfoField label="Stock actuel" value={client.currentStock} />
    <InfoField label="Type d'activation" value={client.activationType} />
    <InfoField label="Grossiste" value={client.wholesalerName} />
    <InfoField label="Pack sélectionné" value={client.selectedPack} />
  </div>
</div>

// Section 5: Notes (uniquement contenu saisi, pas auto-généré)
<div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
  <h2 className="text-xl font-bold mb-4">Notes</h2>
  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
    {client.notes || 'Aucune note'}
  </p>
</div>
```

#### Composant InfoField helper:
```tsx
const InfoField: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <div>
    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
    <p className="text-gray-800 dark:text-white">{value || '-'}</p>
  </div>
);
```

---

### 8. `ImportClient.tsx` ⚠️
**Template CSV à mettre à jour:**

```typescript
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
```

#### Fonction de parsing CSV:
```typescript
const parseClientFromRow = (row: any): Partial<Client> => {
  return {
    pvName: row.pv_name || row['Nom PV'],
    pvType: row.pv_type || row['Type'],
    pvStatus: row.pv_status || row['Statut'] || 'En attente',
    pvAddress: row.pv_address || row['Adresse'],
    pvQuarter: row.pv_quarter || row['Quartier'],
    city: row.city || row['Ville'],
    phone: row.phone || row['Téléphone'],
    buyerName: row.buyer_name || row['Acheteur'],
    buyerFunction: row.buyer_function,
    buyerAvailability: row.buyer_availability,
    dealerName: row.dealer_name || row['Dealer'],
    dealerPhone: row.dealer_phone,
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
```

---

## 🎯 Priorité des modifications

1. **CRITIQUE** : `ClientDetail.tsx` - Page la plus visible pour l'utilisateur
2. **IMPORTANT** : `ClientList.tsx` - Navigation principale
3. **UTILE** : `ImportClient.tsx` - Import en masse

## 📝 Notes importantes

- **AddClient.tsx** n'a pas besoin de modifications (utilise déjà ClientForm)
- Les anciennes données clients ont été backupées dans `clients_backup_20251229`
- La fonction SQL `convert_visit_to_client()` a été mise à jour
- Le Context et les types sont à jour

## ✅ Test après modifications

1. Créer une nouvelle visite
2. Convertir en client
3. Vérifier que toutes les données apparaissent correctement dans ClientDetail
4. Modifier le client via EditClient
5. Vérifier que les modifications sont sauvegardées
6. Tester l'import CSV avec le nouveau template

---

**Date de création** : 29 décembre 2024  
**Auteur** : Migration automatisée du système clients
