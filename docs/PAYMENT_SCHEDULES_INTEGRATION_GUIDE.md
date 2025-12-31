# Guide d'Intégration des Échéanciers de Paiement

## Résumé de l'Intégration

Le module de gestion des échéanciers de paiement a été complètement intégré dans l'application Domaine Spiruline. Ce module permet de gérer les paiements par chèques et traites avec un système d'échéances.

## Étapes Réalisées

### 1. ✅ Base de Données
- Création de la table `payment_schedules` dans Supabase
- Migration SQL corrigée (suppression des références à la table `payments` inexistante)
- Les paiements réels restent stockés en JSON dans la colonne `payments` de la table `invoices`

**Fichier :** `supabase/migrations/payment_schedules.sql`

### 2. ✅ Types TypeScript
- Ajout des types `PaymentSchedule`, `PaymentScheduleStatus`, `PaymentScheduleMethod`
- Extension du type `Payment` avec champs optionnels (`scheduleId`, `checkNumber`, `notes`)

**Fichier :** `types.ts`

### 3. ✅ Context API
- Création du `PaymentScheduleContext` avec toutes les opérations CRUD
- Intégration du `PaymentScheduleProvider` dans `App.tsx`

**Fichier :** `context/PaymentScheduleContext.tsx`

### 4. ✅ Composants UI
- `PaymentScheduleModal` : Modal pour créer/éditer une échéance
- `PaymentScheduleManager` : Gestionnaire principal avec liste et actions

**Fichiers :**
- `components/PaymentScheduleModal.tsx`
- `components/PaymentScheduleManager.tsx`

### 5. ✅ Intégration dans les Pages
- Ajout du composant `PaymentScheduleManager` dans `ViewInvoice.tsx`
- Affichage en dessous de l'historique des paiements

**Fichier :** `pages/invoices/ViewInvoice.tsx`

## Fonctionnalités Disponibles

### Gestion des Échéances
1. **Créer une échéance** : Chèque ou Traite avec date, montant, et détails bancaires
2. **Modifier une échéance** : Mettre à jour les informations
3. **Supprimer une échéance** : Avec confirmation
4. **Encaisser une échéance** : Marquer comme "Encaissé" avec date d'encaissement
5. **Rejeter une échéance** : Marquer comme "Rejeté" avec raison

### Statuts d'Échéance
- 🟡 **En attente** : Échéance non encore encaissée
- 🟢 **Encaissé** : Paiement reçu avec succès
- 🔴 **Rejeté** : Chèque/traite rejeté(e)
- ⚪ **Annulé** : Échéance annulée

### Alertes Automatiques
- ⚠️ Indicateur "En retard" pour les échéances passées non encaissées
- Carte de statut rouge pour une meilleure visibilité

## Tests à Effectuer

### 1. Migration de la Base de Données

**Dans Supabase Dashboard :**

1. Aller dans **SQL Editor**
2. Exécuter le fichier `supabase/migrations/payment_schedules.sql`
3. Vérifier que la table `payment_schedules` est créée

```sql
-- Vérifier la structure de la table
SELECT * FROM payment_schedules LIMIT 1;

-- Vérifier les policies RLS
SELECT * FROM pg_policies WHERE tablename = 'payment_schedules';
```

### 2. Test de Création d'Échéance

**Dans l'application :**

1. Naviguer vers une facture : `/factures/consulter/{id}`
2. Scroller jusqu'à la section "Échéancier de Paiement"
3. Cliquer sur "Ajouter une échéance"
4. Remplir le formulaire :
   - Méthode : Chèque
   - Montant : 5000 MAD
   - Date d'échéance : Dans 30 jours
   - Numéro de chèque : 123456
   - Banque : Attijariwafa Bank
   - Notes : "Premier versement"
5. Cliquer sur "Enregistrer"

**Résultat attendu :**
- Une carte d'échéance apparaît avec badge jaune "En attente"
- Le montant est visible dans le résumé en haut

### 3. Test d'Encaissement

1. Sur une échéance "En attente"
2. Cliquer sur "Encaisser"
3. Saisir la date d'encaissement (aujourd'hui)
4. Confirmer

**Résultat attendu :**
- Badge passe au vert "Encaissé"
- Date d'encaissement affichée
- Total "Encaissé" mis à jour dans le résumé

### 4. Test de Rejet

1. Sur une échéance "En attente"
2. Cliquer sur "Rejeter"
3. Saisir la raison : "Provision insuffisante"
4. Confirmer

**Résultat attendu :**
- Badge passe au rouge "Rejeté"
- Raison affichée en rouge

### 5. Test de Modification

1. Cliquer sur "Modifier" sur une échéance
2. Changer le montant ou la date
3. Enregistrer

**Résultat attendu :**
- Les modifications sont immédiatement visibles
- Le résumé est mis à jour

### 6. Test de Suppression

1. Cliquer sur "Supprimer" sur une échéance
2. Confirmer la suppression

**Résultat attendu :**
- L'échéance disparaît
- Le résumé est recalculé

### 7. Test des Alertes de Retard

1. Créer une échéance avec une date passée (ex: hier)
2. Observer l'affichage

**Résultat attendu :**
- Carte avec bordure rouge
- Icone ⚠️ avec texte "En retard"

## Architecture Technique

### Structure des Données

**Table `payment_schedules` :**
```typescript
{
  id: UUID,
  invoice_id: string,
  due_date: timestamp,
  amount: decimal,
  method: 'Chèque' | 'Traite',
  status: 'En attente' | 'Encaissé' | 'Rejeté' | 'Annulé',
  check_number: string?,
  bank_name: string?,
  account_number: string?,
  notes: string?,
  encashment_date: timestamp?,
  rejection_reason: string?,
  created_at: timestamp,
  updated_at: timestamp
}
```

**Colonne JSON `payments` dans `invoices` :**
```typescript
[
  {
    id: number,
    date: string,
    amount: number,
    method: string,
    scheduleId?: string,     // Nouveau champ optionnel
    checkNumber?: string,    // Nouveau champ optionnel
    notes?: string           // Nouveau champ optionnel
  }
]
```

### Flux de Données

1. **Création d'échéance** → Insert dans `payment_schedules`
2. **Encaissement** → Update `payment_schedules` + Insert dans `invoices.payments` (JSON)
3. **Affichage** → Fetch depuis `payment_schedules` + Parse `invoices.payments`

## Dépannage

### Erreur "relation payments does not exist"

**Cause :** Script SQL référençant une table `payments` inexistante.

**Solution :** Utiliser le script corrigé `payment_schedules.sql` (déjà mis à jour).

### Échéances non affichées

**Vérifications :**
1. Confirmer que la table existe : `SELECT * FROM payment_schedules;`
2. Vérifier les policies RLS : `SELECT * FROM pg_policies WHERE tablename = 'payment_schedules';`
3. Vérifier la console du navigateur pour les erreurs

### Context not found

**Cause :** `PaymentScheduleProvider` non ajouté dans `App.tsx`.

**Solution :** Vérifier que le provider entoure bien les autres providers (déjà fait).

## Prochaines Évolutions Possibles

1. **Export PDF** : Générer un PDF de l'échéancier
2. **Notifications** : Alertes email/SMS avant échéance
3. **Rappels automatiques** : Relances pour chèques non encaissés
4. **Dashboard** : Vue globale des échéances à venir
5. **Statistiques** : Taux de rejet, délais moyens d'encaissement

## Support

Pour toute question ou problème, vérifier :
1. Les logs du navigateur (Console)
2. Les logs Supabase (Dashboard > Logs)
3. La structure de la base de données (SQL Editor)

---

**Date de dernière mise à jour :** 31 décembre 2025

**Version :** 1.0.0

**Auteur :** Badr Lahmidi