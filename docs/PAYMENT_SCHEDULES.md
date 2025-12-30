# Système d'Échéancier de Paiement

## Vue d'ensemble

Le système d'échéancier permet de gérer les paiements par **Chèque** et **Traite** avec un suivi détaillé des échéances, leurs statuts, et des notes importantes.

## 🆕 Nouvelles Fonctionnalités

### 1. Mode de Paiement "Traite"
- Ajout de **Traite** comme nouvelle méthode de paiement
- Support complet identique aux chèques (numéro, banque, notes)

### 2. Gestion des Échéances
- Création d'échéances avec dates précises
- Suivi du statut : **En attente**, **Encaissé**, **Rejeté**, **Annulé**
- Notes personnalisées pour chaque échéance
- Alertes automatiques pour les échéances en retard

### 3. Informations Complètes
- Numéro de chèque/traite
- Nom de la banque
- Numéro de compte (optionnel)
- Date d'encaissement effective
- Raison du rejet si applicable

## 📚 Architecture Technique

### Fichiers Créés/Modifiés

1. **`types.ts`**
   - Nouveau type : `PaymentMethod` avec "Traite"
   - Nouvelle interface : `PaymentSchedule`
   - Interfaces `Payment` et `Invoice` améliorées

2. **`supabase/migrations/payment_schedules.sql`**
   - Table `payment_schedules` avec toutes les colonnes nécessaires
   - Index optimisés pour les performances
   - Triggers pour `updated_at`
   - Politiques RLS (Row Level Security)

3. **`context/PaymentScheduleContext.tsx`**
   - Context React pour la gestion des échéances
   - CRUD complet
   - Fonctions utilitaires (filtres, statistiques)

4. **`components/PaymentScheduleManager.tsx`**
   - Interface principale de gestion
   - Liste des échéances avec actions
   - Résumé des montants

5. **`components/PaymentScheduleModal.tsx`**
   - Formulaire de création/édition
   - Validation des données
   - Champs pour toutes les informations

## 🚀 Utilisation

### Installation

#### 1. Exécuter la migration Supabase

```sql
-- Dans votre console Supabase, exécutez le fichier :
supabase/migrations/payment_schedules.sql
```

#### 2. Ajouter le Provider dans App.tsx

```tsx
import { PaymentScheduleProvider } from './context/PaymentScheduleContext';

function App() {
  return (
    <AuthProvider>
      <PaymentScheduleProvider>
        {/* Votre application */}
      </PaymentScheduleProvider>
    </AuthProvider>
  );
}
```

### Intégration dans une Page de Facture

```tsx
import PaymentScheduleManager from '../components/PaymentScheduleManager';
import { useInvoice } from '../context/InvoiceContext';

function InvoiceDetailPage({ invoiceId }: { invoiceId: string }) {
  const { invoices } = useInvoice();
  const invoice = invoices.find(inv => inv.id === invoiceId);

  if (!invoice) return null;

  const remainingAmount = invoice.total - 
    invoice.payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      {/* Informations de la facture */}
      
      {/* Gestionnaire d'échéancier */}
      <PaymentScheduleManager
        invoiceId={invoice.id}
        totalAmount={invoice.total}
        remainingAmount={remainingAmount}
        onScheduleChange={() => {
          // Recharger les données si nécessaire
        }}
      />
    </div>
  );
}
```

## 📊 API du Context

### Utilisation du Context

```tsx
import { usePaymentSchedule } from '../context/PaymentScheduleContext';

function MyComponent() {
  const {
    schedules,
    loading,
    error,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    markAsEncashed,
    markAsRejected,
    getOverdueSchedules,
    getUpcomingSchedules,
    getTotalPendingAmount,
  } = usePaymentSchedule();

  // Votre logique
}
```

### Méthodes Disponibles

#### `fetchSchedulesByInvoice(invoiceId: string)`
Récupère toutes les échéances d'une facture.

```tsx
const schedules = await fetchSchedulesByInvoice('FAC-2025-001');
```

#### `createSchedule(schedule: Omit<PaymentSchedule, 'id' | 'createdAt' | 'updatedAt'>)`
Crée une nouvelle échéance.

```tsx
const newSchedule = await createSchedule({
  invoiceId: 'FAC-2025-001',
  dueDate: '2025-01-31',
  amount: 1500.00,
  method: 'Chèque',
  status: 'En attente',
  checkNumber: '1234567',
  bankName: 'Attijariwafa Bank',
  notes: 'Chèque à encaisser le 31 janvier',
});
```

#### `updateSchedule(id: string, updates: Partial<PaymentSchedule>)`
Met à jour une échéance existante.

```tsx
const success = await updateSchedule('uuid-123', {
  status: 'Encaissé',
  encashmentDate: '2025-01-31',
});
```

#### `markAsEncashed(id: string, encashmentDate: string)`
Marque une échéance comme encaissée.

```tsx
await markAsEncashed('uuid-123', '2025-01-31');
```

#### `markAsRejected(id: string, rejectionReason: string)`
Marque une échéance comme rejetée.

```tsx
await markAsRejected('uuid-123', 'Provision insuffisante');
```

#### `getOverdueSchedules()`
Récupère les échéances en retard.

```tsx
const overdueSchedules = getOverdueSchedules();
// Retourne les échéances avec status="En attente" et dueDate < aujourd'hui
```

#### `getUpcomingSchedules(days: number)`
Récupère les échéances à venir dans X jours.

```tsx
const upcomingSchedules = getUpcomingSchedules(7);
// Retourne les échéances des 7 prochains jours
```

#### `getTotalPendingAmount(invoiceId?: string)`
Calcule le montant total en attente.

```tsx
const totalPending = getTotalPendingAmount('FAC-2025-001');
// Ou pour toutes les factures :
const allPending = getTotalPendingAmount();
```

## 🔒 Sécurité (RLS)

Les politiques de sécurité Supabase sont configurées pour :
- Permettre la lecture à tous les utilisateurs authentifiés
- Permettre la création/modification/suppression aux utilisateurs authentifiés
- Tracking automatique de l'utilisateur créateur (`created_by`)

## 💡 Exemples d'Utilisation

### Créer un échéancier pour une facture

```tsx
const schedules = [
  {
    dueDate: '2025-01-31',
    amount: 1500.00,
    method: 'Chèque' as const,
    checkNumber: '1234567',
    bankName: 'Attijariwafa Bank',
    notes: 'Premier versement',
  },
  {
    dueDate: '2025-02-28',
    amount: 1500.00,
    method: 'Traite' as const,
    checkNumber: '7654321',
    bankName: 'BMCE Bank',
    notes: 'Deuxième versement',
  },
];

for (const schedule of schedules) {
  await createSchedule({
    invoiceId: 'FAC-2025-001',
    status: 'En attente',
    ...schedule,
  });
}
```

### Afficher un dashboard des échéances

```tsx
function PaymentsDashboard() {
  const { getOverdueSchedules, getUpcomingSchedules, getTotalPendingAmount } = usePaymentSchedule();

  const overdue = getOverdueSchedules();
  const upcoming = getUpcomingSchedules(7);
  const totalPending = getTotalPendingAmount();

  return (
    <div>
      <div className="alert alert-danger">
        <h3>Échéances en retard : {overdue.length}</h3>
        <p>Montant : {overdue.reduce((sum, s) => sum + s.amount, 0)} MAD</p>
      </div>
      
      <div className="alert alert-warning">
        <h3>Échéances des 7 prochains jours : {upcoming.length}</h3>
        <p>Montant : {upcoming.reduce((sum, s) => sum + s.amount, 0)} MAD</p>
      </div>
      
      <div className="alert alert-info">
        <h3>Total en attente : {totalPending.toFixed(2)} MAD</h3>
      </div>
    </div>
  );
}
```

## ✅ Checklist d'Intégration

- [ ] Exécuter la migration SQL dans Supabase
- [ ] Ajouter `PaymentScheduleProvider` dans `App.tsx`
- [ ] Intégrer `PaymentScheduleManager` dans les pages de factures
- [ ] Tester la création d'échéances
- [ ] Tester l'encaissement d'échéances
- [ ] Tester le rejet d'échéances
- [ ] Vérifier les alertes d'échéances en retard
- [ ] Ajouter des notifications pour les échéances à venir

## 🐛 Débogage

### Problèmes courants

1. **Erreur : Table payment_schedules does not exist**
   - Solution : Exécutez la migration SQL dans Supabase

2. **Erreur : usePaymentSchedule must be used within PaymentScheduleProvider**
   - Solution : Enveloppez votre application avec `<PaymentScheduleProvider>`

3. **Les échéances ne s'affichent pas**
   - Vérifiez les RLS policies dans Supabase
   - Vérifiez que l'utilisateur est authentifié

## 📝 Notes

- Les échéances sont liées aux factures via `invoiceId`
- Le champ `notes` accepte du texte long pour des observations détaillées
- Les dates sont stockées en ISO 8601 avec timezone
- Les montants sont en `DECIMAL(10,2)` pour une précision exacte

---

**Créé le 30 décembre 2025**