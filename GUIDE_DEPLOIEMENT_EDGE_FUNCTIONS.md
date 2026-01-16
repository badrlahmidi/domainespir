# Guide de Déploiement des Edge Functions

## 🎯 Vue d'ensemble

Ce guide décrit comment déployer les deux Edge Functions créées pour sécuriser la gestion des utilisateurs :

1. **`create-user`** : Création sécurisée d'utilisateurs via `service_role`
2. **`reset-user-password`** : Réinitialisation de mot de passe via `service_role`

## 🔒 Pourquoi ces Edge Functions ?

Avec les nouvelles policies RLS :
- Seul le rôle `service_role` peut insérer dans `public.profiles`
- Les tokens utilisateurs (même Admin) ne peuvent pas créer directement des profils
- Les Edge Functions exécutent ces opérations avec des privilèges élevés en toute sécurité

## 📦 Méthode 1 : Déploiement via CLI Supabase (Recommandé)

### Installation de Supabase CLI

```bash
# Installation globale
npm install -g supabase

# Vérification de l'installation
supabase --version
```

### Connexion et Liaison du Projet

```bash
# 1. Se connecter à Supabase
supabase login

# 2. Lier le projet local au projet Supabase distant
# Project Ref : vbbafddtlycvyukwxqvr
supabase link --project-ref vbbafddtlycvyukwxqvr
```

### Déploiement des Fonctions

```bash
# Déployer la fonction create-user
supabase functions deploy create-user

# Déployer la fonction reset-user-password
supabase functions deploy reset-user-password

# Déployer les deux en une seule commande
supabase functions deploy create-user reset-user-password
```

### Tests des Fonctions

#### Test de create-user

```bash
supabase functions invoke create-user \
  --body '{"name":"Test User","email":"test@example.com","password":"password123","role":"Commercial"}'
```

Résultat attendu :
```json
{
  "success": true,
  "message": "Utilisateur \"Test User\" créé avec succès",
  "user": {
    "id": "...",
    "email": "test@example.com",
    "name": "Test User",
    "role": "Commercial"
  }
}
```

#### Test de reset-user-password

```bash
supabase functions invoke reset-user-password \
  --body '{"userId":"<user-id-here>","newPassword":"newpass123"}'
```

Résultat attendu :
```json
{
  "success": true,
  "message": "Mot de passe modifié avec succès"
}
```

## 📋 Méthode 2 : Déploiement Manuel via Dashboard

### 1. Accéder au Dashboard Supabase

- URL : [https://supabase.com/dashboard/project/vbbafddtlycvyukwxqvr](https://supabase.com/dashboard/project/vbbafddtlycvyukwxqvr)
- Allez dans **Edge Functions** dans le menu latéral

### 2. Déployer `create-user`

1. Cliquez sur **Create a new function**
2. Nom : `create-user`
3. Copiez le contenu de : `supabase/functions/create-user/index.ts`
4. Collez dans l'éditeur
5. Cliquez sur **Deploy function**

### 3. Déployer `reset-user-password`

1. Cliquez sur **Create a new function**
2. Nom : `reset-user-password`
3. Copiez le contenu de : `supabase/functions/reset-user-password/index.ts`
4. Collez dans l'éditeur
5. Cliquez sur **Deploy function**

## ✅ Vérification Post-Déploiement

### 1. Vérifier les Fonctions dans le Dashboard

Allez dans **Edge Functions** et confirmez que vous voyez :
- ✅ `create-user` - Status: Deployed
- ✅ `reset-user-password` - Status: Deployed

### 2. Tester depuis l'Application

#### Test de Création d'Utilisateur

1. Connectez-vous en tant qu'**Admin**
2. Allez dans **Paramètres > Utilisateurs**
3. Remplissez le formulaire "Ajouter un Utilisateur" :
   - Nom d'utilisateur : `Nouveau Test`
   - Email : `nouveau@test.com`
   - Mot de passe : `password123`
   - Rôle : `Commercial`
4. Cliquez sur **Ajouter**

Résultat attendu : ✅ **"Utilisateur "Nouveau Test" ajouté avec succès."**

#### Test de Réinitialisation de Mot de Passe

1. Dans la liste des utilisateurs
2. Cliquez sur l'icône 🔑 (clé) à côté d'un utilisateur
3. Entrez un nouveau mot de passe : `newpassword123`
4. Confirmez le mot de passe
5. Cliquez sur **Réinitialiser**

Résultat attendu : ✅ **"Mot de passe modifié avec succès."**

### 3. Vérifier les Logs

En cas d'erreur, consultez les logs dans le Dashboard :
- **Edge Functions** > Sélectionnez la fonction > Onglet **Logs**

## 🛑 Dépannage

### Erreur : "Function not found"

**Cause** : La fonction n'est pas déployée ou le nom est incorrect

**Solution** :
```bash
# Lister les fonctions déployées
supabase functions list

# Redéployer si nécessaire
supabase functions deploy create-user
supabase functions deploy reset-user-password
```

### Erreur : "Unauthorized"

**Cause** : La clé `SUPABASE_SERVICE_ROLE_KEY` n'est pas configurée

**Solution** : Vérifiez dans le Dashboard > **Settings** > **API** que la clé service_role est active

### Erreur : "Email already registered"

**Cause** : L'email existe déjà dans `auth.users`

**Solution** : Utilisez un autre email ou supprimez l'utilisateur existant depuis le Dashboard > **Authentication** > **Users**

### Erreur : "Policy violation" ou "RLS policy"

**Cause** : Les policies RLS ne sont pas correctement configurées

**Solution** : Vérifiez que vous avez bien exécuté les commandes SQL suivantes :

```sql
-- Vérifier la fonction is_admin()
SELECT proname, prosecdef 
FROM pg_proc 
WHERE proname = 'is_admin';

-- Vérifier les policies sur profiles
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'profiles';
```

Policies attendues :
- ✅ `admins_full_access_on_profiles` (FOR ALL TO authenticated)
- ✅ `users_read_own_profile` (FOR SELECT TO authenticated)
- ✅ `users_update_own_profile` (FOR UPDATE TO authenticated)
- ✅ `only_service_role_can_insert_profiles` (FOR INSERT TO service_role)

## 📊 Monitoring

### Métriques à Surveiller

1. **Nombre d'invocations** : Dashboard > Edge Functions > Métriques
2. **Taux d'erreur** : Doit rester < 5%
3. **Temps de réponse** : Doit être < 2s

### Logs à Surveiller

```bash
# Suivre les logs en temps réel
supabase functions logs create-user --tail
supabase functions logs reset-user-password --tail
```

## 🔐 Sécurité - Points de Contrôle

✅ **Les Edge Functions utilisent `SUPABASE_SERVICE_ROLE_KEY`** : Oui  
✅ **Les validations sont effectuées côté serveur** : Oui  
✅ **Les erreurs sont logées** : Oui  
✅ **Les mots de passe ne sont jamais logés** : Oui  
✅ **CORS est correctement configuré** : Oui  
✅ **Les rôles sont validés** : Oui  
✅ **Les emails sont validés** : Oui  

## 📢 Prochaines Étapes

1. Déployer les deux Edge Functions
2. Tester la création d'utilisateur depuis l'UI
3. Tester la réinitialisation de mot de passe
4. Vérifier les logs pour détecter d'éventuelles erreurs
5. Monitorer les performances pendant 24-48h

## 📞 Support

En cas de problème :
1. Vérifiez les logs des Edge Functions
2. Vérifiez les policies RLS
3. Vérifiez la fonction `is_admin()`
4. Consultez la documentation Supabase : [https://supabase.com/docs/guides/functions](https://supabase.com/docs/guides/functions)

---

**Date de création** : 16 janvier 2026  
**Version** : 1.0  
**Projet** : Domaine Spiruline - Gestion Utilisateurs Sécurisée