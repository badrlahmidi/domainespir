# Plan d'Unification du Système de Permissions

**Objectif**: Centraliser toute la gestion des permissions dans la base de données pour permettre aux administrateurs de modifier les permissions via l'UI sans toucher au code.

## 📊 État Actuel

### ✅ Ce qui fonctionne bien

1. **PermissionsContext.tsx** (`context/PermissionsContext.tsx`)
   - ✓ Charge les permissions depuis la table `role_permissions`
   - ✓ Synchronisation en temps réel via Supabase Realtime
   - ✓ Fonction `updateRolePermissions()` pour mettre à jour la DB
   - ✓ Hook `usePermissions()` utilisable partout

2. **PermissionsPage.tsx** (`pages/settings/PermissionsPage.tsx`)
   - ✓ Interface complète pour modifier les permissions
   - ✓ Structure GROUPS qui organise les permissions par module
   - ✓ Sauvegarde en temps réel dans la base de données
   - ✓ Affichage des permissions pour chaque rôle

### ❌ Le Problème Principal

**RoleTemplatesModal.tsx** (`components/RoleTemplatesModal.tsx`)
- ❌ Contient des templates de rôles HARDCODÉS
- ❌ Les permissions des templates ne sont PAS synchronisées avec la DB
- ❌ Crée une confusion: deux sources de vérité
- ❌ Nécessite un redéploiement pour modifier les templates

## 🎯 Solution Proposée

### Option 1: Supprimer RoleTemplatesModal (Recommandé)

**Avantages**:
- Simplifie l'architecture
- Une seule source de vérité (la base de données)
- Plus de code hardcodé à maintenir

**Changements**:
1. Supprimer `components/RoleTemplatesModal.tsx`
2. Retirer le bouton "Modèles" de `PermissionsPage.tsx`
3. Les admins configurent directement les permissions via l'UI

### Option 2: Rendre RoleTemplatesModal Dynamique

**Avantages**:
- Garde la fonctionnalité de templates
- Templates toujours à jour avec la DB

**Changements**:
1. Modifier `RoleTemplatesModal.tsx` pour charger les templates depuis la DB
2. Créer une nouvelle table `role_templates` dans Supabase
3. Permettre aux admins de sauvegarder des configurations comme templates

## 📝 Plan d'Action (Option 1 - Recommandée)

### Étape 1: Vérifier la Table `role_permissions`

```sql
-- Vérifier la structure de la table
SELECT * FROM role_permissions;

-- Structure attendue:
-- role: text (Primary Key)
-- permissions: text[] (Array de permissions)
-- updated_at: timestamp
```

### Étape 2: S'assurer que tous les rôles ont des permissions initiales

**Créer/Mettre à jour**: `supabase/migrations/init_role_permissions.sql`

```sql
-- Initialiser les permissions pour tous les rôles si elles n'existent pas
INSERT INTO role_permissions (role, permissions, updated_at)
VALUES 
  ('Admin', ARRAY[
    'dashboard.view', 'clients.view', 'clients.manage', 'products.view', 'products.manage',
    'stock.view', 'stock.manage', 'pos.access', 'orders.view.all', 'orders.manage',
    'deliverynotes.view', 'deliverynotes.manage', 'invoices.view', 'invoices.manage',
    'creditnotes.view', 'creditnotes.manage', 'visits.view', 'visits.create', 'visits.edit', 
    'visits.delete', 'visits.manage', 'reports.view', 'settings.view.company', 
    'settings.view.documents', 'settings.view.users', 'settings.view.permissions'
  ], NOW()),
  
  ('Gérant', ARRAY[
    'dashboard.view', 'clients.view', 'clients.manage', 'products.view', 'products.manage',
    'stock.view', 'stock.manage', 'pos.access', 'orders.view.all', 'orders.manage',
    'deliverynotes.view', 'deliverynotes.manage', 'invoices.view', 'invoices.manage',
    'creditnotes.view', 'creditnotes.manage', 'visits.view', 'visits.create', 'visits.edit',
    'reports.view', 'settings.view.company'
  ], NOW()),
  
  ('Commercial', ARRAY[
    'dashboard.view', 'clients.view', 'clients.manage', 'products.view',
    'stock.view', 'pos.access', 'orders.view.own', 'orders.manage',
    'deliverynotes.view', 'invoices.view', 
    'visits.view', 'visits.create', 'visits.edit',
    'reports.view'
  ], NOW()),
  
  ('Reception', ARRAY[
    'dashboard.view', 'clients.view', 'products.view', 'stock.view',
    'pos.access', 'orders.view.all', 'orders.manage', 'deliverynotes.view'
  ], NOW()),
  
  ('Délégué', ARRAY[
    'dashboard.view', 'clients.view', 'clients.manage', 'products.view',
    'orders.view.own', 'visits.view', 'visits.create', 'visits.edit'
  ], NOW()),
  
  ('Logistique', ARRAY[
    'dashboard.view', 'stock.view', 'stock.manage', 'orders.view.all',
    'deliverynotes.view', 'deliverynotes.manage'
  ], NOW())

ON CONFLICT (role) DO NOTHING;
```

### Étape 3: Modifier PermissionsPage.tsx

**Fichier**: `pages/settings/PermissionsPage.tsx`

**Changements**:
```typescript
// SUPPRIMER ces lignes:
import RoleTemplatesModal from '../../components/RoleTemplatesModal';

// SUPPRIMER l'état:
const [showTemplateModal, setShowTemplateModal] = useState(false);

// SUPPRIMER le bouton "Modèles":
<button onClick={() => setShowTemplateModal(true)} ...>
  <TemplateIcon ... /> Modèles
</button>

// SUPPRIMER le modal:
<RoleTemplatesModal .../>
```

### Étape 4: Supprimer RoleTemplatesModal.tsx

**Fichier à supprimer**: `components/RoleTemplatesModal.tsx`

### Étape 5: Ajouter des permissions manquantes

**Vérifier**: `context/PermissionsContext.tsx` - Ligne 9-32

S'assurer que TOUTES les permissions utilisées dans l'application sont définies dans le type `Permission`.

**Permissions actuelles**:
- ✓ visits.view, visits.create, visits.edit, visits.delete, visits.manage

**À ajouter si manquantes**:
- Aucune pour l'instant

### Étape 6: Tests

1. ✅ Se connecter avec un compte Admin
2. ✅ Aller dans Paramètres > Rôles & Permissions
3. ✅ Modifier les permissions du rôle "Commercial"
4. ✅ Ajouter: visits.view, visits.create, visits.edit
5. ✅ Cliquer sur "Enregistrer"
6. ✅ Se déconnecter
7. ✅ Se connecter avec un compte Commercial
8. ✅ Vérifier que l'accès aux Visites DPD fonctionne
9. ✅ Vérifier que les permissions sont bien appliquées

## 🚀 Déploiement

### 1. Appliquer la migration SQL

```bash
# Sur Supabase Dashboard
# SQL Editor > New query
# Coller le contenu de init_role_permissions.sql
# Exécuter
```

### 2. Commit et Push

```bash
git add .
git commit -m "feat: Unify permissions system - remove hardcoded templates"
git push origin main
```

### 3. Déploiement Netlify

Le déploiement se fera automatiquement via Netlify.

## 📋 Checklist

- [ ] Créer migration SQL `init_role_permissions.sql`
- [ ] Appliquer la migration sur Supabase
- [ ] Modifier `PermissionsPage.tsx` (supprimer RoleTemplatesModal)
- [ ] Supprimer `RoleTemplatesModal.tsx`
- [ ] Tester avec compte Admin
- [ ] Tester avec compte Commercial
- [ ] Vérifier la synchronisation temps réel
- [ ] Commit et push
- [ ] Valider le déploiement Netlify

## 🎉 Résultat Final

✅ **UN SEUL système de gestion des permissions**
✅ **Modifications en temps réel via l'UI**
✅ **Plus besoin de toucher au code pour modifier les permissions**
✅ **Synchronisation automatique entre tous les utilisateurs**
✅ **Architecture simplifiée et maintenable**

---

**Créé le**: 17 janvier 2026, 22h00
**Auteur**: Comet AI
**Projet**: Domaine Spiruline CRM
