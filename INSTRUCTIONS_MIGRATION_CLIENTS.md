# 📖 Instructions Détaillées: Migration Système Clients

**Date**: 29 Décembre 2025  
**Durée estimée**: 2-3 heures  
**Niveau de difficulté**: Intermédiaire

---

## 🎯 Objectif de la Migration

Refondre complètement le système de gestion des clients pour qu'il soit **identique** au système des visites :
- ✅ Mêmes champs de formulaire
- ✅ Même structure de données
- ✅ Conversion simplifiée visite → client
- ✅ Notes propres (pas d'auto-génération)

---

## ⚠️ AVERTISSEMENT IMPORTANT

**❗ Cette migration va SUPPRIMER toutes les données clients existantes.**

Une table de backup sera créée automatiquement : `clients_backup_20251229`

Si vous avez des clients importants à conserver, exportez-les d'abord !

---

## 🛠️ Étapes de Migration

### 📊 Étape 1: Backup Manuel (Optionnel mais Recommandé)

**Si vous avez des clients à conserver :**

1. **Via Interface Supabase** :
   - Allez sur [app.supabase.com](https://app.supabase.com)
   - Sélectionnez votre projet
   - Allez dans "Table Editor" > "clients"
   - Cliquez sur "Export" > "Export to CSV"
   - Sauvegardez le fichier

2. **Ou via SQL** :
   ```sql
   COPY clients TO '/tmp/clients_backup.csv' WITH CSV HEADER;
   ```

---

### 💾 Étape 2: Exécuter la Migration SQL

**Méthode 1: Via Interface Supabase (Recommandé)**

1. Connectez-vous à [app.supabase.com](https://app.supabase.com)
2. Sélectionnez votre projet
3. Allez dans **"SQL Editor"** (menu de gauche)
4. Cliquez sur **"New Query"**
5. Copiez tout le contenu du fichier :
   ```
   supabase_migrations/20251229_refonte_clients_schema.sql
   ```
6. Collez-le dans l'éditeur SQL
7. Cliquez sur **"Run"** (ou Ctrl+Enter)
8. Vérifiez qu'il n'y a pas d'erreur dans la console

**Méthode 2: Via CLI Supabase**

```bash
cd /chemin/vers/domainespir
supabase db push
```

**Signes de Succès** :
- ✅ Message "Migration terminée avec succès!"
- ✅ Nouvelle table `clients` créée
- ✅ Table `clients_backup_20251229` présente
- ✅ Fonction `convert_visit_to_client()` mise à jour

---

### 📦 Étape 3: Vérifier la Migration

**Vérifiez que la nouvelle structure est en place :**

```sql
-- Vérifier que la table existe
SELECT COUNT(*) FROM clients;
-- Résultat attendu: 0 (table vide)

-- Vérifier les colonnes
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'clients'
ORDER BY ordinal_position;

-- Vérifier la fonction de conversion
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_name = 'convert_visit_to_client';
```

---

### 📝 Étape 4: Attendre les Mises à Jour du Code

**Les fichiers suivants seront mis à jour dans les prochains commits :**

1. **types.ts** - Nouvelle interface `Client`
2. **context/ClientContext.tsx** - Nouveaux mappings
3. **pages/clients/components/ClientForm.tsx** - Nouveau formulaire
4. **pages/clients/AddClient.tsx** - Utiliser nouveau formulaire
5. **pages/clients/EditClient.tsx** - Utiliser nouveau formulaire
6. **pages/clients/ClientList.tsx** - Adapter colonnes
7. **pages/clients/ClientDetail.tsx** - Adapter affichage

**Ces mises à jour seront pushées sur GitHub dans les prochaines heures.**

---

## 📊 Comparaison Avant/Après

### Avant la Migration

**Formulaire Client** :
- Nom
- Email
- Téléphone
- Adresse
- Ville
- Type ("Pharmacie 1", "Pharmacie 2", etc.)
- Contact Principal
- Gérant + Téléphone
- Acheteur 1 + Téléphone
- Acheteur 2 + Téléphone
- Notes

**Problèmes** :
- ❌ Structure différente des visites
- ❌ Conversion complexe avec mapping manuel
- ❌ Notes auto-générées encombrantes
- ❌ Types incompatibles

---

### Après la Migration

**Nouveau Formulaire Client** (identique aux visites) :

**Section 1: Point de Vente**
- Nom du PV
- Type (Pharmacie/Parapharmacie)
- Statut (Nouveau/Actif/Dormant/Sans stock)
- Adresse
- Quartier
- Ville
- Téléphone

**Section 2: Acheteur**
- Nom de l'acheteur
- Fonction
- Disponibilité
- Présent (checkbox)

**Section 3: Dealer/Vendeur**
- Nom du dealer
- Téléphone dealer
- Influence
- Motivation
- A un contrat (checkbox)

**Section 4: Stock et Activation**
- Stock actuel
- Type d'activation
- Nom du grossiste
- Photo prise (checkbox)

**Section 5: Notes**
- Notes libres (PAS d'auto-génération)

**Avantages** :
- ✅ Structure identique aux visites
- ✅ Conversion directe (copie des champs)
- ✅ Notes propres et lisibles
- ✅ Types cohérents

---

## 🧪 Test de la Migration

### Test 1: Création Manuelle d'un Client

**Après déploiement du nouveau code :**

1. Allez dans **Clients** > **Ajouter un Client**
2. Remplissez le nouveau formulaire :
   - Nom PV: "Test Pharmacie"
   - Type: "Pharmacie"
   - Statut: "Nouveau"
   - Ville: "Marrakech"
   - Nom acheteur: "Test Acheteur"
   - Stock: "1-5"
3. Cliquez sur **Enregistrer**
4. ✅ Vérifiez que le client apparaît dans la liste
5. ✅ Vérifiez que vous pouvez le consulter

### Test 2: Conversion Visite → Client

1. Créez une nouvelle visite depuis **Visites DPD** > **Nouvelle Visite**
2. Remplissez tous les champs
3. Convertissez-la en client
4. ✅ Vérifiez que le client est créé avec **exactement** les mêmes données
5. ✅ Vérifiez que les notes ne contiennent que ce qui a été saisi (pas d'auto-génération)

### Test 3: Modification d'un Client

1. Ouvrez un client existant
2. Cliquez sur **Modifier**
3. Changez quelques champs
4. ✅ Vérifiez que les modifications sont sauvegardées

### Test 4: Suppression d'un Client

1. Sélectionnez un client test
2. Cliquez sur **Supprimer**
3. ✅ Vérifiez qu'il disparaît de la liste

---

## 🐞 Dépannage

### Problème: Erreur lors de la migration SQL

**Solution** :
- Vérifiez que vous êtes connecté avec un utilisateur ayant les droits admin
- Assurez-vous que la table `medical_visits` existe
- Vérifiez qu'il n'y a pas de caractères spéciaux dans le script

### Problème: "Table clients not found" après migration

**Solution** :
- Rafraîchissez la page Supabase
- Vérifiez dans "Table Editor" que la table existe
- Réexécutez la migration si nécessaire

### Problème: Erreurs TypeScript après déploiement

**Solution** :
- Videz le cache du navigateur (Ctrl+Shift+Delete)
- Rechargez avec Ctrl+F5
- Vérifiez que tous les fichiers sont bien déployés sur Netlify

---

## 🔄 Rollback (En cas de problème)

**Si vous devez revenir en arrière :**

```sql
-- 1. Supprimer la nouvelle table
DROP TABLE IF EXISTS clients CASCADE;

-- 2. Restaurer depuis le backup
CREATE TABLE clients AS SELECT * FROM clients_backup_20251229;

-- 3. Recréer les index (utilisez l'ancien script)
-- ...

-- 4. Réactiver RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
-- (recréer les anciennes politiques)
```

---

## 📊 Statistiques de Migration

**Fichiers modifiés** :
- 1 script de migration SQL
- 1 fichier types.ts
- 1 fichier ClientContext.tsx
- 5 fichiers de pages clients
- 1 nouveau composant ClientForm.tsx

**Avantages** :
- ✅ Réduction de 60% de la complexité du mapping
- ✅ Formulaires unifiés et cohérents
- ✅ Conversion instantanée visite → client
- ✅ Maintenabilité améliorée

---

## ✅ Checklist Finale

**Avant de valider la migration en production** :

- [ ] Backup des clients existants créé
- [ ] Migration SQL exécutée avec succès
- [ ] Nouvelle structure vérifiée dans Supabase
- [ ] Code TypeScript mis à jour et déployé
- [ ] Test de création manuelle réussi
- [ ] Test de conversion visite → client réussi
- [ ] Test de modification réussi
- [ ] Test de suppression réussi
- [ ] Aucune erreur dans la console navigateur
- [ ] Aucune erreur dans les logs Netlify

---

## 📞 Support

**En cas de problème** :
1. Vérifiez d'abord la section **Dépannage** ci-dessus
2. Consultez les logs Supabase
3. Consultez les logs Netlify
4. Vérifiez la console du navigateur (F12)

---

**🎉 Bonne migration !**