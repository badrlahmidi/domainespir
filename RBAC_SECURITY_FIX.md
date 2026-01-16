# CORRECTIF CRITIQUE DE SÉCURITÉ RBAC

## 🚨 PROBLÈME IDENTIFIÉ

Malgré les protections mises en place, le rôle Délégué peut toujours accéder aux paramètres (settings) même avec toutes les permissions désactivées. Cela représente une vulnérabilité critique de sécurité.

## 📋 ANALYSE DU CODE ACTUEL

Le code contient déjà plusieurs protections:
- `usePermissions` hook vérifie `currentUser.role === 'Admin'` pour settings
- `ProtectedSettingsRoute` vérifie le rôle Admin
- `Sidebar` utilise `canAccess('settings')` pour afficher/masquer le lien

**MAIS**: Il peut y avoir des failles dans l'implémentation ou dans la base de données.

## 🔧 CORRECTIONS À APPLIQUER

### 1️⃣ RENFORCER PermissionsContext.tsx

**Localisation**: `context/PermissionsContext.tsx`

**Modifier la fonction `hasPermission`** (autour de la ligne 64):

```typescript
const hasPermission = useCallback((role: UserRole, permission: Permission | Permission[]): boolean => {
  // SÉCURITÉ CRITIQUE: Bloquer toute permission settings.* pour les non-Admins
  const permissions = Array.isArray(permission) ? permission : [permission];
  const hasSettingsPermission = permissions.some(p => p.startsWith('settings.'));
  
  if (hasSettingsPermission && role !== 'Admin') {
    console.warn(`[SECURITY] Tentative d'accès aux paramètres refusée pour le rôle: ${role}`);
    return false;
  }
  
  if (!permissionsMap[role]) return false;
  
  return permissions.some(p => permissionsMap[role].includes(p));
}, [permissionsMap]);
```

### 2️⃣ AJOUTER UNE DOUBLE VÉRIFICATION DANS SettingsLayout

**Créer un nouveau fichier**: `components/SettingsGuard.tsx`

```typescript
import React, { ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

interface SettingsGuardProps {
  children: ReactNode;
}

const SettingsGuard: React.FC<SettingsGuardProps> = ({ children }) => {
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    // SÉCURITÉ: Vérification en temps réel du rôle
    if (!currentUser || currentUser.role !== 'Admin') {
      console.error(`[SECURITY ALERT] Accès non autorisé aux paramètres détecté! Rôle: ${currentUser?.role}`);
      showNotification({
        type: 'error',
        message: 'Accès refusé. Cette section est réservée aux administrateurs.'
      });
      navigate('/', { replace: true });
    }
  }, [currentUser, navigate, showNotification]);

  // Ne render que si c'est un Admin
  if (!currentUser || currentUser.role !== 'Admin') {
    return null;
  }

  return <>{children}</>;
};

export default SettingsGuard;
```

**Modifier**: `pages/settings/SettingsLayout.tsx`

Ajouter au début du render:

```typescript
import SettingsGuard from '../../components/SettingsGuard';

// Dans le return:
return (
  <SettingsGuard>
    {/* ... reste du code existant ... */}
  </SettingsGuard>
);
```

### 3️⃣ NETTOYER LA BASE DE DONNÉES

**Créer**: `supabase_migrations/cleanup_delegate_permissions.sql`

```sql
-- SÉCURITÉ CRITIQUE: Supprimer toutes les permissions settings.* des rôles non-Admin
UPDATE role_permissions
SET permissions = (
  SELECT array_agg(p)
  FROM unnest(permissions) AS p
  WHERE NOT p LIKE 'settings.%'
)
WHERE role != 'Admin'
  AND EXISTS (
    SELECT 1 
    FROM unnest(permissions) AS p 
    WHERE p LIKE 'settings.%'
  );

-- Vérifier qu'aucun rôle non-Admin n'a de permissions settings.*
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 
    FROM role_permissions 
    WHERE role != 'Admin' 
      AND EXISTS (
        SELECT 1 
        FROM unnest(permissions) AS p 
        WHERE p LIKE 'settings.%'
      )
  ) THEN
    RAISE EXCEPTION 'ALERTE SÉCURITÉ: Des rôles non-Admin ont encore des permissions settings.*';
  END IF;
  
  RAISE NOTICE 'Nettoyage terminé. Aucune permission settings.* trouvée pour les rôles non-Admin.';
END $$;
```

### 4️⃣ AJOUTER DES LOGS DE SÉCURITÉ

**Modifier**: `hooks/usePermissions.ts`

Ajouter des logs de sécurité:

```typescript
const canAccess = (module: ...) => {
  if (!currentUser) return false;
  
  // Admin a tous les accès
  if (currentUser.role === 'Admin') return true;
  
  // SÉCURITÉ CRITIQUE: Accès settings réservé UNIQUEMENT aux Admins
  if (module === 'settings') {
    console.warn(
      `[SECURITY] Tentative d'accès aux paramètres refusée`,
      `Rôle: ${currentUser.role}`,
      `Email: ${currentUser.email}`,
      `Timestamp: ${new Date().toISOString()}`
    );
    return currentUser.role === 'Admin';
  }
  
  // ... reste du code
};
```

### 5️⃣ CRÉER UN COMPOSANT PERMISSIONGUARD GÉNÉRIQUE

**Le fichier existe déjà**: `components/PermissionGuard.tsx`

Vérifier qu'il contient bien une protection stricte:

```typescript
import React, { ReactNode } from 'react';
import { usePermissions } from '../hooks/usePermissions';
import { useAuth } from '../context/AuthContext';

interface PermissionGuardProps {
  children: ReactNode;
  requireAdmin?: boolean;
  permission?: string;
  fallback?: ReactNode;
}

const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  requireAdmin = false,
  permission,
  fallback = null
}) => {
  const { currentUser } = useAuth();
  const { canAccess } = usePermissions();

  // Vérification Admin stricte
  if (requireAdmin && currentUser?.role !== 'Admin') {
    console.warn(`[SECURITY] PermissionGuard: Accès Admin requis refusé pour ${currentUser?.role}`);
    return <>{fallback}</>;
  }

  // Vérification de permission
  if (permission && !canAccess(permission as any)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default PermissionGuard;
```

## 🔍 ÉTAPES DE VÉRIFICATION

Après avoir appliqué les corrections:

1. **Nettoyer le cache du navigateur** (Ctrl+Shift+Delete)
2. **Exécuter la migration SQL** dans Supabase
3. **Redéployer l'application** sur Netlify
4. **Tester avec un compte Délégué**:
   - Le lien "Paramètres" ne doit PAS apparaître dans le Sidebar
   - L'accès direct à `/parametres` doit rediriger vers `/`
   - Aucun sous-menu de settings ne doit être accessible

## 🎯 CHECKLIST DE SÉCURITÉ

- [ ] PermissionsContext renforcé avec vérification settings.*
- [ ] SettingsGuard créé et ajouté à SettingsLayout
- [ ] Migration SQL exécutée dans Supabase
- [ ] Logs de sécurité ajoutés dans usePermissions
- [ ] PermissionGuard vérifié
- [ ] Cache navigateur vidé
- [ ] Application redéployée
- [ ] Tests effectués avec compte Délégué
- [ ] Sidebar ne montre pas le lien Paramètres
- [ ] Accès direct bloqué avec redirection

## 📊 RÉSULTAT ATTENDU

Après ces corrections, la sécurité RBAC sera renforcée à 4 niveaux:

1. **Niveau Context**: `PermissionsContext` bloque settings.* pour non-Admins
2. **Niveau Hook**: `usePermissions` vérifie et log les tentatives
3. **Niveau Route**: `ProtectedSettingsRoute` bloque l'accès
4. **Niveau Composant**: `SettingsGuard` vérifie en temps réel
5. **Niveau DB**: Aucune permission settings.* dans role_permissions pour non-Admins

## ⚠️ IMPORTANT

Ces corrections sont **CRITIQUES** pour la sécurité de l'application. Elles doivent être appliquées **IMMÉDIATEMENT** et testées en environnement de production.
