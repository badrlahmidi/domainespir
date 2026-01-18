# 🔐 Guide des Permissions - Domaine Spiruline

## Vue d'ensemble

Ce guide explique le système de permissions mis en place pour contrôler l'accès aux différents modules de l'application.

---

## 🎯 Matrice des Permissions

### 📄 Clients

| Permission | Admin | Gérant | Commercial | Délégué | Description |
|-----------|-------|--------|-----------|---------|-------------|
| `clients.view` | ✅ | ✅ | ✅ | ✅ | Voir la liste et les détails des clients |
| `clients.manage` | ✅ | ✅ | ❌ | ❌ | Modifier/Supprimer des clients |

**Comportement UI:**
- ✅ Si `clients.view` uniquement → Boutons "Éditer" et "Supprimer" **masqués**
- ✅ Si `clients.manage` → Boutons "Éditer" et "Supprimer" **visibles**

---

### 💰 Point de Vente (POS)

| Permission | Admin | Gérant | Commercial | Délégué | Description |
|-----------|-------|--------|-----------|---------|-------------|
| `pos.access` | ✅ | ✅ | ✅ | ❌ | Accéder au module POS |

**Comportement UI:**
- ✅ Accès → Menu "Point de Vente" **visible**
- ❌ Pas d'accès → Menu **masqué**

---

### 📝 Commandes

| Permission | Admin | Gérant | Commercial | Délégué | Description |
|-----------|-------|--------|-----------|---------|-------------|
| `orders.view.own` | ✅ | ✅ | ✅ | ❌ | Voir ses propres commandes |
| `orders.view.all` | ✅ | ✅ | ❌ | ❌ | Voir toutes les commandes |
| `orders.manage` | ✅ | ✅ | ❌ | ❌ | Modifier/Annuler des commandes |

---

### 🏥 Visites Médicales (DPD)

| Permission | Admin | Gérant | Commercial | Délégué | Description |
|-----------|-------|--------|-----------|---------|-------------|
| `visits.view` | ✅ | ✅ | ✅ | ✅ | Voir les visites |
| `visits.create` | ✅ | ✅ | ✅ | ✅ | Créer de nouvelles visites |
| `visits.edit` | ✅ | ✅ | ✅ | ✅ | Modifier les visites |
| `visits.manage` | ✅ | ✅ | ✅ | ✅ | Gestion complète |

---

### 📦 Produits & Stock

| Permission | Admin | Gérant | Commercial | Délégué | Description |
|-----------|-------|--------|-----------|---------|-------------|
| `products.view` | ✅ | ✅ | ❌ | ❌ | Voir les produits |
| `products.manage` | ✅ | ✅ | ❌ | ❌ | Modifier/Supprimer produits |
| `stock.view` | ✅ | ✅ | ❌ | ❌ | Voir le stock |
| `stock.manage` | ✅ | ✅ | ❌ | ❌ | Gérer le stock |

---

### 📈 Tableau de Bord

| Permission | Admin | Gérant | Commercial | Délégué | Description |
|-----------|-------|--------|-----------|---------|-------------|
| `dashboard.view` | ✅ | ✅ | ✅ | ✅ | Voir le tableau de bord |

---

### 📊 Rapports

| Permission | Admin | Gérant | Commercial | Délégué | Description |
|-----------|-------|--------|-----------|---------|-------------|
| `reports.view` | ✅ | ✅ | ❌ | ❌ | Accéder aux rapports |

---

### ⚙️ Paramètres

| Permission | Admin | Gérant | Commercial | Délégué | Description |
|-----------|-------|--------|-----------|---------|-------------|
| `settings.view.company` | ✅ | ❌ | ❌ | ❌ | Informations société |
| `settings.view.users` | ✅ | ❌ | ❌ | ❌ | Gestion utilisateurs |
| `settings.view.permissions` | ✅ | ❌ | ❌ | ❌ | Gestion permissions |

**⚠️ Accès aux paramètres réservé UNIQUEMENT aux Admins**

---

## 🛠️ Comment utiliser les permissions dans le code

### 1. Vérifier l'accès à un module

```typescript
import { usePermissions } from '../hooks/usePermissions';

const MyComponent = () => {
  const { canAccess } = usePermissions();
  
  if (!canAccess('clients')) {
    return <div>Accès refusé</div>;
  }
  
  return <div>Contenu du module clients</div>;
};
```

### 2. Vérifier une permission spécifique

```typescript
const ClientList = () => {
  const { can } = usePermissions();
  
  const canEdit = can('clients.manage');
  const canDelete = can('clients.manage');
  
  return (
    <div>
      {canEdit && <button>Modifier</button>}
      {canDelete && <button>Supprimer</button>}
    </div>
  );
};
```

### 3. Masquer des éléments du menu

```typescript
const Sidebar = () => {
  const { canAccess } = usePermissions();
  
  return (
    <nav>
      {canAccess('dashboard') && <MenuItem to="/">Dashboard</MenuItem>}
      {canAccess('clients') && <MenuItem to="/clients">Clients</MenuItem>}
      {canAccess('orders') && <MenuItem to="/commandes">Commandes</MenuItem>}
      {canAccess('visits') && <MenuItem to="/visits">Visites DPD</MenuItem>}
    </nav>
  );
};
```

---

## 📚 Référence des Hooks

### `usePermissions()`

Retourne:
```typescript
{
  canAccess: (module: string) => boolean,  // Vérifie l'accès à un module
  can: (permission: string) => boolean,     // Vérifie une permission spécifique
  isAdmin: boolean,                         // Est Admin?
  isManager: boolean,                       // Est Gérant?
  isDelegate: boolean,                      // Est Délégué?
  isCommercial: boolean,                    // Est Commercial?
  role: string | undefined                  // Rôle actuel
}
```

---

## 🔄 Mise à jour en temps réel

Le système utilise **Supabase Realtime** pour mettre à jour les permissions instantanément:

1. **Admin modifie les permissions** dans l'interface
2. **Supabase détecte le changement** dans la table `role_permissions`
3. **Tous les utilisateurs concernés** reçoivent la mise à jour
4. **Interface s'adapte automatiquement** (menus apparaissent/disparaissent)

---

## 👥 Cas d'Usage par Rôle

### 💼 Commercial

**Peut faire:**
- ✅ Consulter la liste des clients (lecture seule)
- ✅ Accéder au POS pour créer des commandes
- ✅ Voir ses propres commandes
- ✅ Créer et gérer ses visites médicales
- ✅ Voir le tableau de bord

**Ne peut PAS faire:**
- ❌ Modifier ou supprimer des clients
- ❌ Voir toutes les commandes (seulement les siennes)
- ❌ Accéder au stock ou aux produits
- ❌ Accéder aux paramètres

### 📄 Délégué

**Peut faire:**
- ✅ Consulter la liste des clients (lecture seule)
- ✅ Créer et gérer les visites médicales
- ✅ Voir le tableau de bord

**Ne peut PAS faire:**
- ❌ Accéder au POS
- ❌ Modifier ou supprimer des clients
- ❌ Voir les commandes

### 💼 Gérant

**Peut faire:**
- ✅ Tout sauf les paramètres système
- ✅ Modifier/Supprimer clients
- ✅ Gérer le stock et les produits
- ✅ Voir toutes les commandes
- ✅ Accéder aux rapports

**Ne peut PAS faire:**
- ❌ Accéder aux paramètres (réservé Admin)

### 🔑 Admin

**Peut tout faire:**
- ✅ Accès total sans restriction
- ✅ Gérer les permissions
- ✅ Gérer les utilisateurs
- ✅ Configurer le système

---

## 🔧 Migration SQL

Pour appliquer les permissions, exécutez:

```bash
# Dans Supabase SQL Editor
supabase/migrations/fix_commercial_permissions.sql
```

Ou directement dans l'interface Supabase → SQL Editor → Copier/Coller le contenu du fichier.

---

## ❓ FAQ

### Comment ajouter une nouvelle permission?

1. Ajouter la permission dans `role_permissions` (Supabase)
2. Mettre à jour le type `Permission` dans `types/index.ts`
3. Ajouter la vérification dans `usePermissions.ts`
4. Utiliser `can()` ou `canAccess()` dans les composants

### Comment tester les permissions?

1. Se connecter avec un utilisateur du rôle concerné
2. Vérifier que les menus/boutons s'affichent correctement
3. Essayer d'accéder directement aux URLs (doivent être bloquées)
4. Consulter la console pour les messages d'erreur

### Les permissions ne se mettent pas à jour?

1. Vérifier que Supabase Realtime est activé
2. Vider le cache du navigateur (Ctrl+Shift+R)
3. Se déconnecter et se reconnecter
4. Vérifier les logs dans `PermissionsContext.tsx`

---

**Dernière mise à jour:** 18 janvier 2026