# Guide d'Implémentation - Système de Visites avec Rôle Délégué

## Vue d'ensemble

Ce guide explique comment implémenter le nouveau système de gestion des visites avec le rôle "Délégué".

### Objectifs
1. Ajouter le rôle "Délégué" au système
2. Lier les visites aux profils des délégués
3. Permettre la conversion de visites en clients
4. Mettre en place les permissions par rôle

### Hiérarchie des Rôles

```
Admin (Accès complet)
  └─ Responsable (Voit toutes les visites, peut convertir en client)
       └─ Commercial (Point de vente, gestion clients)
       └─ Délégué (Uniquement visites)
```

## Étape 1: Migration Supabase

### 1.1 Exécuter la migration SQL

1. Ouvrez votre tableau de bord Supabase : https://supabase.com
2. Sélectionnez votre projet "domaine-spiruline"
3. Allez dans **SQL Editor**
4. Copiez le contenu du fichier `supabase_migrations/add_delegue_role_and_improve_visits.sql`
5. Exécutez le script SQL

### 1.2 Vérifications post-migration

Après l'exécution, vérifiez que :

```sql
-- Vérifier que la table medical_visits a les nouvelles colonnes
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'medical_visits';

-- Vérifier les policies RLS
SELECT * FROM pg_policies WHERE tablename = 'medical_visits';

-- Vérifier la vue
SELECT * FROM visits_with_delegate_info LIMIT 1;
```

### 1.3 Ajouter un utilisateur Délégué de test

1. Dans Supabase, allez dans **Authentication > Users**
2. Cliquez sur "Add user" et créez un compte email/password
3. Notez l'UUID de l'utilisateur créé
4. Dans **Table Editor**, ouvrez la table `profiles`
5. Insérez une nouvelle ligne :
   ```
   id: [UUID de l'utilisateur]
   name: "Mohamed Alaoui" (exemple)
   role: "Délégué"
   ```

### 1.4 Migrer les visites existantes (si nécessaire)

Si vous avez déjà des visites avec `delegate_name` (texte), vous devez les lier aux profils :

```sql
-- Exemple pour lier les visites existantes
UPDATE medical_visits
SET delegate_id = (
  SELECT id FROM profiles 
  WHERE name = medical_visits.delegate_name 
  AND role = 'Délégué'
  LIMIT 1
)
WHERE delegate_id IS NULL AND delegate_name IS NOT NULL;
```

## Étape 2: Modifications Frontend

### 2.1 Fichiers déjà mis à jour

✅ `types.ts` - Types mis à jour avec `delegate_id` et nouveau rôle
✅ `context/AuthContext.tsx` - Rôle "Délégué" ajouté

### 2.2 Fichiers à modifier

#### A. `App.tsx` - Ajouter les routes pour les délégués

Dans `App.tsx`, modifiez la logique de routing pour rediriger les délégués uniquement vers `/visits` :

```tsx
// Dans la fonction App, après la connexion
if (currentUser) {
  // Redirection selon le rôle
  if (currentUser.role === 'Délégué') {
    // Délégués ont accès uniquement aux visites
    return (
      <Routes>
        <Route path="/" element={<Navigate to="/visits" replace />} />
        <Route path="/visits" element={<MedicalVisitsPage />} />
        <Route path="/visits/create" element={<CreateVisitPage />} />
        <Route path="/visits/:id" element={<VisitDetailsPage />} />
        <Route path="/visits/edit/:id" element={<VisitEditPage />} />
        <Route path="*" element={<Navigate to="/visits" replace />} />
      </Routes>
    );
  }
  
  // Routes normales pour les autres rôles...
}
```

#### B. `pages/visits/CreateVisitPage.tsx` - Lier automatiquement au délégué

Modifiez la création de visite pour utiliser `delegate_id` :

```tsx
import { useAuth } from '../../context/AuthContext';

const CreateVisitPage: React.FC = () => {
  const { currentUser } = useAuth();
  
  const handleSubmit = async (formData: any) => {
    const visitData = {
      ...formData,
      delegate_id: currentUser?.id, // Lier automatiquement au profil
      visit_date: new Date().toISOString(),
      created_at: new Date().toISOString()
    };
    
    const { error } = await supabase
      .from('medical_visits')
      .insert([visitData]);
      
    if (error) {
      console.error('Erreur:', error);
    } else {
      navigate('/visits');
    }
  };
  
  // ... reste du code
};
```

#### C. `pages/visits/MedicalVisitsPage.tsx` - Améliorations

**Modifications nécessaires :**

1. **Filtrer les visites selon le rôle** :

```tsx
const { currentUser } = useAuth();

const fetchVisits = async () => {
  try {
    let query = supabase
      .from('medical_visits')
      .select(`
        *,
        delegate:profiles!delegate_id(name)
      `);
    
    // Si délégué, voir uniquement ses visites
    if (currentUser?.role === 'Délégué') {
      query = query.eq('delegate_id', currentUser.id);
    }
    
    const { data, error } = await query.order('visit_date', { ascending: false });
    
    if (error) throw error;
    setVisits(data || []);
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

2. **Afficher le nom du délégué** dans la liste :

```tsx
<td className="border border-gray-300 px-4 py-2">
  {visit.delegate?.name || visit.delegate_name}
</td>
```

3. **Bouton de conversion** (Admin/Responsable uniquement) :

```tsx
{['Admin', 'Responsable'].includes(currentUser?.role || '') && 
  !visit.converted_to_client && (
  <button
    onClick={() => handleConvertToClient(visit)}
    className="px-3 py-1 bg-purple-600 text-white rounded text-sm"
  >
    Convertir en Client
  </button>
)}
```

4. **Fonction de conversion améliorée** :

```tsx
const handleConvertToClient = async (visit: any) => {
  if (!['Admin', 'Responsable'].includes(currentUser?.role || '')) {
    alert('Vous n\'avez pas la permission de convertir des visites');
    return;
  }
  
  setConvertingId(visit.id);
  try {
    // Utiliser la fonction SQL pour convertir
    const { data, error } = await supabase
      .rpc('convert_visit_to_client', { visit_id: visit.id });
    
    if (error) throw error;
    
    alert('Client créé avec succès!');
    await fetchVisits();
  } catch (error: any) {
    console.error('Erreur:', error);
    alert(error.message || 'Erreur lors de la conversion');
  } finally {
    setConvertingId(null);
  }
};
```

## Étape 3: Navigation et Permissions

### 3.1 Composant de Navigation

Dans votre composant de navigation, masquez les liens selon le rôle :

```tsx
const Navigation: React.FC = () => {
  const { currentUser } = useAuth();
  
  // Pour les délégués, afficher uniquement "Visites"
  if (currentUser?.role === 'Délégué') {
    return (
      <nav>
        <Link to="/visits">Mes Visites</Link>
        <button onClick={logout}>Déconnexion</button>
      </nav>
    );
  }
  
  // Navigation complète pour les autres rôles
  return (
    <nav>
      <Link to="/dashboard">Tableau de bord</Link>
      {currentUser?.role === 'Commercial' && (
        <Link to="/pos">Point de Vente</Link>
      )}
      {['Admin', 'Responsable'].includes(currentUser?.role || '') && (
        <Link to="/visits">Visites</Link>
      )}
      {/* ... autres liens */}
    </nav>
  );
};
```

## Étape 4: Tests

### 4.1 Tests de Connexion

1. **Test Délégué** :
   - Connectez-vous avec un compte délégué
   - Vérifiez que vous êtes redirigé vers `/visits`
   - Vérifiez que vous ne voyez que vos visites
   - Essayez d'accéder à `/dashboard` → devrait être bloqué

2. **Test Responsable** :
   - Connectez-vous avec un compte responsable
   - Vérifiez que vous voyez toutes les visites
   - Vérifiez que le bouton "Convertir en Client" est visible
   - Convertissez une visite et vérifiez que le client est créé

3. **Test Admin** :
   - Même chose que Responsable + accès complet

### 4.2 Tests de Sécurité RLS

Dans le SQL Editor de Supabase :

```sql
-- Test 1: Un délégué ne voit que ses visites
SET LOCAL "request.jwt.claim.sub" = '[UUID_DU_DELEGUE]';
SELECT * FROM medical_visits;
-- Devrait retourner uniquement les visites de ce délégué

-- Test 2: Un admin voit tout
SET LOCAL "request.jwt.claim.sub" = '[UUID_DE_ADMIN]';
SELECT * FROM medical_visits;
-- Devrait retourner toutes les visites
```

## Étape 5: Documentation Utilisateur

### Pour les Délégués

**Créer une visite :**
1. Connexion avec vos identifiants
2. Cliquez sur "Nouvelle Visite"
3. Remplissez les informations de la pharmacie/parapharmacie
4. Ajoutez vos notes
5. Enregistrez

**Consulter vos visites :**
- Toutes vos visites sont listées sur la page principale
- Cliquez sur "Voir" pour les détails
- Cliquez sur "Modifier" pour corriger une visite

### Pour les Responsables/Admin

**Consulter toutes les visites :**
- Accédez à "Visites" dans le menu
- Filtrez par délégué ou recherchez

**Convertir une visite en client :**
1. Consultez une visite
2. Cliquez sur "Convertir en Client"
3. Un nouveau client est automatiquement créé avec les informations de la visite
4. La visite est marquée comme "Converti"

## Troubleshooting

### Problème : "Row Level Security policy violation"

**Solution** : Vérifiez que :
1. Les policies RLS sont bien activées
2. L'utilisateur a un profil dans la table `profiles`
3. Le rôle est correctement défini

### Problème : Les visites n'apparaissent pas

**Solution** :
1. Vérifiez que `delegate_id` est bien défini
2. Vérifiez les permissions dans Supabase
3. Consultez les logs dans la console du navigateur

### Problème : La conversion en client échoue

**Solution** :
1. Vérifiez que la fonction `convert_visit_to_client` existe
2. Vérifiez que l'utilisateur a le rôle Admin ou Responsable
3. Vérifiez que la visite n'a pas déjà été convertie

## Résumé des Changements

### Base de données
- ✅ Ajout de `delegate_id` dans `medical_visits`
- ✅ Ajout de colonnes de conversion (`converted_to_client`, `converted_at`, `client_id`)
- ✅ RLS configuré pour les permissions
- ✅ Fonction SQL `convert_visit_to_client`
- ✅ Vue `visits_with_delegate_info`

### Frontend
- ✅ Type `UserRole` mis à jour avec "Délégué"
- ✅ Interface `MedicalVisit` améliorée
- ✅ `AuthContext` mis à jour
- ⚠️ `App.tsx` - Routes à adapter
- ⚠️ `CreateVisitPage.tsx` - Lier au `delegate_id`
- ⚠️ `MedicalVisitsPage.tsx` - Filtres et conversion
- ⚠️ Navigation - Adapter selon le rôle

## Prochaines Étapes

1. Exécuter la migration SQL sur Supabase
2. Créer un utilisateur délégué de test
3. Modifier les fichiers frontend marqués ⚠️
4. Tester avec différents rôles
5. Déployer sur Netlify

---

**Besoin d'aide ?** Consultez la documentation ou demandez de l'assistance ! 🚀
