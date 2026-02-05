# Laboratoire NUTRILAIR - Application de Gestion Commerciale

🏭 **Application web complète de gestion commerciale** - Une solution moderne et intuitive développée avec React, TypeScript et Supabase.

[![Netlify Status](https://api.netlify.com/api/v1/badges/placeholder/deploy-status)](https://domaine-spiruline.netlify.app)

## 🌐 Production

**URL**: [https://domaine-spiruline.netlify.app](https://domaine-spiruline.netlify.app)

---

## ✨ Fonctionnalités Principales

### 👥 Gestion des Clients

- Liste complète avec recherche et filtres avancés
- Ajout, modification et consultation détaillée
- Historique des commandes et suivi personnalisé
- Import/Export Excel
- Géolocalisation et carte interactive Google Maps
- Système de rappels et suivis commerciaux
- Gestion des types de points de vente (Pharmacie, Parapharmacie, etc.)

### 📦 Gestion des Produits & Stock

- Catalogue produits avec catégories hiérarchiques
- Gestion des stocks en temps réel
- Ajustements et mouvements de stock traçables
- Import/Export des données Excel
- Alertes de stock faible configurables
- Gestion des taux de TVA par produit

### 🛒 Point de Vente (POS)

- Interface tactile intuitive
- Gestion des commandes rapide
- Calculs automatiques (taxes, remises)
- Sélection client intégrée
- Notes de commande et instructions de livraison

### 📋 Gestion Commerciale

- **Commandes** : Création, suivi, validation, modifications
- **Bons de Livraison** : Génération automatique depuis les commandes
- **Factures** : Facturation avec numérotation automatique
- **Avoirs** : Gestion des retours et remboursements
- **Échéanciers de paiement** : Suivi des paiements échelonnés

### 📊 Rapports & Analyses

- Dashboard avec KPIs temps réel
- Rapports de ventes détaillés
- Suivi des paiements et impayés
- Analyses de stock et rotations
- Graphiques et visualisations interactives
- Export PDF/Excel

### 🔒 Sécurité & Administration

- Authentification sécurisée via Supabase Auth
- Système RBAC (Role-Based Access Control)
- 9 rôles utilisateur : Admin, Gérant, Commercial, Livreur, Validateur, Délégué, Reception, Logistique, Responsable
- Permissions granulaires par module
- Row Level Security (RLS) sur la base de données
- Edge Functions sécurisées avec vérification de rôle

---

## 🛠️ Technologies Utilisées

| Catégorie            | Technologies                                           |
| -------------------- | ------------------------------------------------------ |
| **Frontend**         | React 18, TypeScript, Vite                             |
| **Backend**          | Supabase (PostgreSQL, Auth, Edge Functions)            |
| **Styling**          | Tailwind CSS, clsx, tailwind-merge                     |
| **State Management** | React Context API (optimisé avec useMemo/useCallback)  |
| **Charts**           | Recharts                                               |
| **Maps**             | @vis.gl/react-google-maps, @googlemaps/markerclusterer |
| **PDF/Export**       | jsPDF, html2canvas, exceljs                            |
| **Icons**            | Lucide React, Heroicons                                |
| **Routing**          | React Router DOM v6                                    |
| **Validation**       | Custom validation utilities                            |
| **Accessibility**    | focus-trap-react                                       |

---

## 🚀 Installation et Configuration

### Prérequis

- **Node.js** 20.11.0+ (voir `.nvmrc`)
- **npm** 10+
- **Compte Supabase** configuré

### Installation

```bash
# 1. Cloner le repository
git clone https://github.com/your-repo/domaine-spiruline.git
cd domaine-spiruline

# 2. Utiliser la bonne version de Node (si nvm installé)
nvm use

# 3. Installer les dépendances
npm install

# 4. Copier le fichier d'environnement
cp .env.example .env

# 5. Configurer les variables d'environnement dans .env
```

### Variables d'Environnement

| Variable                   | Description                   | Requis |
| -------------------------- | ----------------------------- | ------ |
| `VITE_SUPABASE_URL`        | URL de votre projet Supabase  | ✅     |
| `VITE_SUPABASE_ANON_KEY`   | Clé publique (anon) Supabase  | ✅     |
| `VITE_GOOGLE_MAPS_API_KEY` | Clé API Google Maps           | ❌     |
| `VITE_GEMINI_API_KEY`      | Clé API Google Gemini         | ❌     |
| `VITE_APP_URL`             | URL de production (pour CORS) | ❌     |

### Scripts NPM

```bash
# Développement
npm run dev          # Serveur de développement (port 5173)
npm run build        # Build de production
npm run preview      # Prévisualisation du build (port 4173)

# Qualité de code
npm run lint         # Vérification ESLint
npm run lint:fix     # Correction automatique ESLint
npm run format       # Formatage Prettier
npm run format:check # Vérification formatage
npm run type-check   # Vérification TypeScript

# Tests
npm run test         # Lancer Vitest (mode watch)
npm run test:run     # Exécuter les tests une fois
npm run test:coverage # Couverture de tests
```

---

## 🏗️ Architecture

### Structure du Projet

```
├── components/           # Composants réutilisables
│   ├── ui/              # Composants UI de base (Button, Modal, Input, etc.)
│   ├── forms/           # Composants de formulaire
│   ├── document/        # Composants pour documents (PDF)
│   └── icons/           # Icônes personnalisées
├── context/             # Providers React Context (17 contexts)
├── hooks/               # Custom hooks (useDebounce, useFilters, usePermissions)
├── pages/               # Pages de l'application
│   ├── auth/            # Authentification (Login)
│   ├── clients/         # Gestion clients
│   ├── products/        # Gestion produits
│   ├── orders/          # Commandes et POS
│   ├── invoices/        # Facturation
│   ├── bl/              # Bons de livraison
│   ├── credit-notes/    # Avoirs
│   ├── stock/           # Gestion de stock
│   ├── visits/          # Visites médicales
│   ├── reports/         # Rapports et analyses
│   └── settings/        # Configuration et administration
├── providers/           # Composition des providers React
├── types/               # Types TypeScript centralisés
│   ├── auth.types.ts    # Types d'authentification
│   ├── client.types.ts  # Types clients
│   ├── product.types.ts # Types produits
│   ├── order.types.ts   # Types commandes
│   ├── invoice.types.ts # Types factures
│   ├── common.types.ts  # Types partagés
│   └── index.ts         # Export central
├── utils/               # Utilitaires
│   ├── cn.ts            # Merge classes Tailwind
│   ├── validation.ts    # Validation de formulaires
│   ├── mappers.ts       # Mappers DB ↔ App (clients, produits)
│   └── index.ts         # Export central
├── styles/              # Styles CSS
│   └── index.css        # Tailwind directives + custom styles
├── supabase/            # Configuration Supabase
│   └── functions/       # Edge Functions
│       ├── _shared/     # Utilitaires partagés (security.ts)
│       ├── create-user/ # Création d'utilisateur
│       └── reset-user-password/ # Reset mot de passe
└── supabase_migrations/ # Scripts de migration SQL
```

### Contexts React

L'application utilise 17 contexts React pour la gestion d'état, optimisés avec `useMemo` et `useCallback` :

| Context                   | Responsabilité                          |
| ------------------------- | --------------------------------------- |
| AuthContext               | Authentification et session utilisateur |
| PermissionsContext        | Gestion des permissions RBAC            |
| ThemeContext              | Thème clair/sombre                      |
| NotificationContext       | Notifications locales                   |
| GlobalNotificationContext | Alertes globales (stock, rappels)       |
| SettingsContext           | Configuration de l'entreprise           |
| ClientContext             | Gestion des clients                     |
| ProductContext            | Gestion des produits                    |
| CategoryContext           | Catégories de produits                  |
| TaxContext                | Taux de TVA                             |
| StockContext              | Mouvements de stock                     |
| OrderContext              | Commandes                               |
| InvoiceContext            | Factures                                |
| CreditNoteContext         | Avoirs                                  |
| DeliveryNoteContext       | Bons de livraison                       |
| PaymentScheduleContext    | Échéanciers de paiement                 |
| FollowUpContext           | Suivis et rappels                       |

### Base de Données (Supabase)

#### Tables Principales

- `profiles` - Utilisateurs et rôles
- `clients` - Clients et points de vente
- `products` - Catalogue produits
- `categories` - Catégories de produits
- `orders` - Commandes
- `invoices` - Factures
- `delivery_notes` - Bons de livraison
- `credit_notes` - Avoirs
- `stock_movements` - Mouvements de stock
- `follow_ups` - Suivis et rappels
- `payment_schedules` - Échéanciers
- `medical_visits` - Visites médicales

#### Sécurité

- **Row Level Security (RLS)** activé sur toutes les tables
- Politiques basées sur les rôles utilisateur
- Edge Functions protégées par vérification de token et rôle Admin

---

## 🔐 Sécurité

### Edge Functions

Les Edge Functions (`create-user`, `reset-user-password`) implémentent :

- Vérification du token JWT
- Validation du rôle Admin
- Validation forte des mots de passe (12+ caractères, majuscules, minuscules, chiffres, caractères spéciaux)
- Rate limiting
- Audit logging
- CORS restreint au domaine de production

### Politiques de Mots de Passe

- Minimum 12 caractères
- Au moins une majuscule
- Au moins une minuscule
- Au moins un chiffre
- Au moins un caractère spécial

---

## 🎨 Composants UI

L'application inclut une bibliothèque de composants UI réutilisables et accessibles :

```typescript
import {
  Button,
  Input,
  Select,
  Textarea,
  Modal,
  Card,
  Badge,
  Spinner,
  Alert,
} from '@/components/ui';

import { FormField, FormError } from '@/components/forms';
```

Tous les composants :

- Supportent le thème clair/sombre
- Sont accessibles (ARIA labels, focus management)
- Utilisent TypeScript pour la sécurité des types
- Suivent les conventions de design du projet

---

## 🚀 Déploiement

### Netlify (Production)

L'application est configurée pour déploiement automatique sur Netlify :

1. Connecter le repository GitHub à Netlify
2. Configurer les variables d'environnement dans les settings Netlify
3. Les déploiements sont automatiques sur chaque push vers `main`

Configuration Netlify (voir `netlify.toml`) :

- Build command: `npm run build`
- Publish directory: `dist`
- Redirects configurés pour SPA

### Supabase Edge Functions

```bash
# Login Supabase CLI
npx supabase login

# Déployer les Edge Functions
npx supabase functions deploy create-user --project-ref YOUR_PROJECT_REF
npx supabase functions deploy reset-user-password --project-ref YOUR_PROJECT_REF
```

---

## 🧪 Tests

```bash
# Vérification des types TypeScript
npm run type-check

# Linting
npm run lint
```

---

## 📝 Conventions de Code

- **TypeScript** strict mode progressif
- **camelCase** pour le code frontend
- **snake_case** pour les colonnes de base de données
- **Mappers** pour convertir entre les formats DB et App
- **ESLint** + **Prettier** pour la qualité du code

---

## 📄 Licence

Ce projet est privé et destiné à un usage spécifique pour le Laboratoire NUTRILAIR.

---

**Développé avec ❤️ pour optimiser la gestion commerciale** 🏭
