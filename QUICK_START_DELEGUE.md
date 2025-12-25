# 🚀 Quick Start - Implémentation Rôle Délégué

## 📝 Ce qui a été fait automatiquement

✅ Migration SQL prête (`supabase_migrations/add_delegue_role_and_improve_visits.sql`)
✅ Types TypeScript mis à jour (`types.ts`)
✅ AuthContext mis à jour (`context/AuthContext.tsx`)
✅ CreateVisitPage mis à jour (`pages/visits/CreateVisitPage.tsx`)
✅ VisitForm mis à jour (`pages/visits/components/VisitForm.tsx`)
✅ MedicalVisitsPage mis à jour (`pages/visits/MedicalVisitsPage.tsx`)
✅ Documentation complète créée

---

## ⚡ Actions à Faire Maintenant

### 1️⃣ Supabase (5 minutes)

#### A. Exécuter la migration SQL

1. Ouvrir [Supabase Dashboard](https://supabase.com)
2. Sélectionner votre projet **domaine-spiruline**
3. Cliquer sur **SQL Editor** dans le menu gauche
4. Créer une nouvelle query
5. Copier-coller le contenu de `supabase_migrations/add_delegue_role_and_improve_visits.sql`
6. Cliquer sur **Run** (Exécuter)
7. Vérifier qu'il n'y a pas d'erreurs

#### B. Créer un utilisateur Délégué de test

1. Dans Supabase, aller à **Authentication > Users**
2. Cliquer sur **Add user** > **Create new user**
3. Remplir :
   - Email : `delegue@test.com`
   - Password : `Test123456!`
   - Auto Confirm User : **OUI** (cocher)
4. Copier l'UUID de l'utilisateur créé
5. Aller à **Table Editor** > Sélectionner **profiles**
6. Cliquer sur **Insert** > **Insert row**
7. Remplir :
   ```
   id: [coller l'UUID copié]
   name: Mohamed Alaoui
   role: Délégué
   ```
8. Cliquer sur **Save**

---

### 2️⃣ Frontend - Fichiers à Modifier (10 minutes)

#### A. Modifier `App.tsx`

Ajouter la logique de routing pour les délégués :

```typescript
import { useAuth } from './context/AuthContext';

function App() {
  const { currentUser } = useAuth();

  // Si délégué, rediriger uniquement vers les visites
  if (currentUser?.role === 'Délégué') {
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

#### B. Modifier votre composant Navigation

Adapter le menu selon le rôle :

```typescript
import { useAuth } from './context/AuthContext';

const Navigation = () => {
  const { currentUser, logout } = useAuth();

  // Menu simplifié pour les délégués
  if (currentUser?.role === 'Délégué') {
    return (
      <nav className="bg-white shadow">
        <div className="flex items-center justify-between p-4">
          <Link to="/visits" className="font-bold text-green-600">
            Mes Visites
          </Link>
          <button onClick={logout} className="text-red-600">
            Déconnexion
          </button>
        </div>
      </nav>
    );
  }

  // Menu complet pour Admin/Responsable/Commercial...
  return (
    <nav className="bg-white shadow">
      {/* Votre navigation existante */}
      {['Admin', 'Responsable'].includes(currentUser?.role || '') && (
        <Link to="/visits">Visites</Link>
      )}
    </nav>
  );
};
```

---

### 3️⃣ Test (5 minutes)

#### Test Délégué

1. **Déconnexion** si connecté
2. **Connexion** avec :
   - Email : `delegue@test.com`
   - Password : `Test123456!`
3. **Vérifier** :
   - ✅ Redirection automatique vers `/visits`
   - ✅ Titre affiche "Mes Visites"
   - ✅ Seul le menu "Visites" est visible
4. **Créer une visite** :
   - Cliquer sur "Nouvelle Visite"
   - Remplir le formulaire
   - Vérifier que le nom du délégué s'affiche en haut
   - Enregistrer
5. **Vérifier la liste** :
   - La visite apparaît dans la liste
   - Pas de colonne "Délégué" (car c'est ses propres visites)

#### Test Responsable

1. **Déconnexion**
2. **Connexion** avec un compte Admin ou Responsable
3. **Aller sur Visites**
4. **Vérifier** :
   - ✅ Voit toutes les visites (y compris celle du délégué)
   - ✅ Colonne "Délégué" affiche "Mohamed Alaoui"
   - ✅ Bouton "➡️" (Convertir) est visible
5. **Tester la conversion** :
   - Cliquer sur "➡️" pour une visite
   - Vérifier le message de succès
   - Vérifier que le statut devient "✅ Converti"
6. **Vérifier le client créé** :
   - Aller dans Clients
   - Le nouveau client doit apparaître

---

### 4️⃣ Déploiement (2 minutes)

#### Git Push

```bash
git add .
git commit -m "feat: Add Délégué role and improve visits module"
git push origin main
```

#### Netlify

Le déploiement se fait automatiquement dès le push sur GitHub.

**Vérifier** :
1. Aller sur [Netlify Dashboard](https://app.netlify.com)
2. Vérifier que le build réussit
3. Ouvrir l'application déployée
4. Tester la connexion

---

## 🔧 Troubleshooting

### Erreur : "Row Level Security policy violation"

**Cause** : Les policies RLS ne sont pas activées ou mal configurées

**Solution** :
1. Vérifier dans Supabase > Table Editor > `medical_visits`
2. Cliquer sur le bouton "RLS" en haut à droite
3. Vérifier que RLS est activé (vert)
4. Vérifier les policies avec :
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'medical_visits';
   ```

### Erreur : "delegate_id is null"

**Cause** : L'utilisateur n'a pas de profil dans la table `profiles`

**Solution** :
1. Vérifier que l'utilisateur existe dans `profiles`
2. Vérifier que le `role` est bien défini
3. Vérifier dans la console : `console.log(currentUser)`

### Erreur : "Function convert_visit_to_client does not exist"

**Cause** : La migration SQL n'a pas été exécutée complètement

**Solution** :
1. Ré-exécuter le script SQL
2. Vérifier avec :
   ```sql
   SELECT * FROM pg_proc WHERE proname = 'convert_visit_to_client';
   ```

### Les visites n'apparaissent pas

**Cause** : Problème de permissions ou de filtre

**Solution** :
1. Ouvrir la console du navigateur (F12)
2. Vérifier les erreurs dans l'onglet Console
3. Vérifier la requête dans l'onglet Network
4. Tester directement dans Supabase :
   ```sql
   SELECT * FROM medical_visits WHERE delegate_id = '[votre-uuid]';
   ```

---

## 📚 Documentation Complète

Pour plus de détails, consultez :

- 📘 **[IMPLEMENTATION_GUIDE_DELEGUE.md](./IMPLEMENTATION_GUIDE_DELEGUE.md)** - Guide complet avec exemples de code
- 📗 **[VISITS_MODULE_SUMMARY.md](./VISITS_MODULE_SUMMARY.md)** - Récapitulatif de toutes les modifications
- 📝 **[supabase_migrations/add_delegue_role_and_improve_visits.sql](./supabase_migrations/add_delegue_role_and_improve_visits.sql)** - Script SQL

---

## ✅ Checklist Finale

- [ ] Migration SQL exécutée sur Supabase
- [ ] Utilisateur Délégué de test créé
- [ ] `App.tsx` modifié (routing)
- [ ] Navigation modifiée (menu par rôle)
- [ ] Test connexion Délégué OK
- [ ] Test création visite OK
- [ ] Test conversion en client OK
- [ ] Git commit et push
- [ ] Déploiement Netlify OK
- [ ] Test en production OK

---

🎉 **C'est terminé ! Votre application est maintenant opérationnelle avec le nouveau système de visites !**

**Temps total estimé : 20-30 minutes** ⏱️
