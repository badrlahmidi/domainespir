# 🔍 Diagnostic des Permissions - Visites DPD

## Problème
Le compte Commercial ne peut pas accéder à "Visites DPD" même si les permissions sont cochées dans l'UI.

## ✅ Checklist de Vérification

### 1. Vérifier la Base de Données

Allez sur **Supabase Dashboard** → **Table Editor** → **role_permissions**

Vérifiez que la ligne pour le rôle `Commercial` contient bien:

```json
{
  "role": "Commercial",
  "permissions": [
    "products.view",
    "pos.access",
    "orders.view.own",
    "visits.view",
    "visits.create",
    "visits.edit"
  ]
}
```

⚠️ **Si les permissions ne sont PAS là**, exécutez cette requête SQL:

```sql
UPDATE role_permissions 
SET permissions = ARRAY[
  'products.view',
  'pos.access', 
  'orders.view.own',
  'visits.view',
  'visits.create',
  'visits.edit'
]
WHERE role = 'Commercial';
```

### 2. Vérifier le Token JWT

Ouvrez la **Console du Navigateur** (F12) et tapez:

```javascript
// Voir l'utilisateur actuel
console.log(JSON.parse(localStorage.getItem('supabase.auth.token')));

// Voir les permissions en cache
console.log(localStorage);
```

### 3. Forcer le Rechargement

#### Option A: Vider le Cache (RECOMMANDÉ)
1. Ouvrir l'application
2. **Ctrl + Shift + Delete** (ou Cmd + Shift + Delete sur Mac)
3. Cocher "Cookies" et "Données en cache"
4. Cliquer sur "Effacer les données"
5. Fermer complètement le navigateur
6. Réouvrir et se reconnecter

#### Option B: Mode Navigation Privée
1. Ouvrir une fenêtre de navigation privée/incognito
2. Aller sur l'application
3. Se connecter avec `commercial@nutrilair.com`
4. Vérifier si "Visites DPD" apparaît

### 4. Vérifier les Logs Console

Après connexion, ouvrez la **Console** (F12) et cherchez:

```
[PERMISSIONS] Chargement des permissions...
[PERMISSIONS] Permissions chargées pour les rôles: ...
```

Vous devriez voir les permissions du rôle Commercial.

### 5. Test Manuel dans la Console

Après connexion en tant que Commercial, dans la console:

```javascript
// Vérifier le rôle
const user = JSON.parse(localStorage.getItem('supabase.auth.token'));
console.log('Rôle:', user?.user?.user_metadata?.role);

// Vérifier manuellement l'accès
fetch('https://your-supabase-url.supabase.co/rest/v1/role_permissions?role=eq.Commercial', {
  headers: {
    'apikey': 'YOUR_ANON_KEY',
    'Authorization': 'Bearer ' + user.access_token
  }
})
.then(r => r.json())
.then(data => console.log('Permissions DB:', data));
```

## 🔧 Solutions

### Solution 1: Réinitialiser les Permissions (BASE DE DONNÉES)

Exécutez cette requête SQL dans **Supabase Dashboard** → **SQL Editor**:

```sql
-- Supprimer les anciennes permissions
DELETE FROM role_permissions WHERE role = 'Commercial';

-- Insérer les nouvelles
INSERT INTO role_permissions (role, permissions)
VALUES (
  'Commercial',
  ARRAY[
    'products.view',
    'pos.access',
    'orders.view.own',
    'visits.view',
    'visits.create',
    'visits.edit'
  ]
);
```

### Solution 2: Forcer la Synchronisation (FRONTEND)

Dans la page **Paramètres → Permissions**:

1. Sélectionner le rôle **Commercial**
2. **Décocher** toutes les permissions Visites DPD
3. Cliquer sur **Enregistrer**
4. Attendre 2 secondes
5. **Re-cocher** les permissions Visites DPD:
   - ☑️ Consulter
   - ☑️ Créer
   - ☑️ Éditer
6. Cliquer sur **Enregistrer**
7. **Se déconnecter**
8. **Vider le cache du navigateur**
9. **Se reconnecter**

### Solution 3: Vérifier le compte utilisateur

Vérifiez dans **Supabase Dashboard** → **Authentication** → **Users**:

- L'email `commercial@nutrilair.com` existe
- Le champ `user_metadata` contient `{ "role": "Commercial" }`

⚠️ Si le rôle n'est pas défini, exécutez:

```sql
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'),
  '{role}',
  '"Commercial"'
)
WHERE email = 'commercial@nutrilair.com';
```

## 📢 Quand Tout Est Fixé

Vous devriez voir:

1. ✅ Dans la sidebar: **Visites DPD** visible
2. ✅ Cliquer dessus ouvre la page sans erreur
3. ✅ Dans la console: `[PERMISSIONS] Permissions chargées pour les rôles: Commercial`
4. ✅ Dans Supabase: La table `role_permissions` contient les bonnes données

## 🆘 Besoin d'Aide?

Si le problème persiste, fournissez:

1. Capture d'écran de la table `role_permissions` dans Supabase
2. Logs de la console (F12) après connexion
3. Le rôle affiché dans l'interface (coin supérieur droit)
