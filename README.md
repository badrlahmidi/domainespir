# Domaine Spiruline - Système de Gestion

🌿 **Application web complète de gestion pour domaine de spiruline** - Une solution moderne et intuitive pour la gestion commerciale, développée avec React, TypeScript et Supabase.

## ✨ Fonctionnalités Principales

### 👥 Gestion des Clients
- Liste complète avec recherche et filtres
- Ajout, modification et consultation détaillée
- Historique des commandes et suivi personnalisé
- Import/Export Excel
- Géolocalisation et carte interactive
- Système de rappels et notifications

### 📦 Gestion des Produits & Stock
- Catalogue produits avec catégories
- Gestion des stocks en temps réel
- Ajustements et mouvements de stock
- Import/Export des données
- Alertes de stock faible

### 🛒 Point de Vente (POS)
- Interface tactile intuitive
- Gestion des commandes rapide
- Calculs automatiques (taxes, remises)
- Impression de tickets

### 📋 Gestion Commerciale
- **Commandes** : Création, suivi, modifications
- **Bons de Livraison** : Génération automatique depuis les commandes
- **Factures** : Facturation avec numérotation automatique
- **Avoirs** : Gestion des retours et remboursements

### 📊 Rapports & Analyses
- Dashboard avec KPIs temps réel
- Rapports de ventes détaillés
- Suivi des paiements
- Analyses de stock
- Graphiques et visualisations (Recharts)
- Export PDF/Excel

### ⚙️ Administration
- Gestion multi-utilisateurs avec rôles
- Système de permissions granulaires
- Configuration des taxes et moyens de paiement
- Personnalisation des documents (factures, BL)
- Numérotation automatique configurable

## 🛠️ Technologies Utilisées

- **Frontend** : React 18, TypeScript, Vite
- **Backend** : Supabase (PostgreSQL, Auth, Storage)
- **UI/UX** : Tailwind CSS, Heroicons
- **Charts** : Recharts
- **Maps** : Google Maps React
- **PDF** : jsPDF, html2canvas
- **Excel** : XLSX
- **Routing** : React Router DOM

## 🚀 Installation et Configuration

### Prérequis
- Node.js (v18 ou supérieur)
- npm ou yarn
- Compte Supabase configuré

### Installation Locale

1. **Cloner le repository**
```bash
git clone https://github.com/badrlahmidi/domainespir.git
cd domainespir
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configuration environnement**
Créer un fichier `.env.local` :
```env
VITE_SUPABASE_URL=votre_url_supabase
VITE_SUPABASE_ANON_KEY=votre_cle_anon_supabase
GEMINI_API_KEY=votre_cle_gemini_ai (optionnel)
```

4. **Lancement en développement**
```bash
npm run dev
```

### Scripts Disponibles

```bash
# Développement
npm run dev          # Serveur de développement
npm run build        # Build de production
npm run preview      # Prévisualisation du build

# Qualité de code
npm run lint         # Vérification ESLint
npm run lint:fix     # Correction automatique ESLint
npm run format       # Formatage Prettier
npm run format:check # Vérification formatage
npm run type-check   # Vérification TypeScript
```

## 🏗️ Architecture

### Structure du Projet
```
├── components/        # Composants réutilisables
│   ├── document/     # Composants pour documents (PDF)
│   └── icons/        # Icônes personnalisées
├── context/          # Providers React Context
├── hooks/            # Hooks personnalisés
├── pages/            # Pages de l'application
│   ├── auth/         # Authentification
│   ├── clients/      # Gestion clients
│   ├── products/     # Gestion produits
│   ├── orders/       # Commandes et POS
│   ├── invoices/     # Facturation
│   ├── reports/      # Rapports
│   └── settings/     # Configuration
└── types.ts          # Types TypeScript
```

### Base de Données (Supabase)
- Tables principales : clients, products, orders, invoices, delivery_notes
- Authentification intégrée avec RLS (Row Level Security)
- Storage pour les documents et attachements

## 🚀 Déploiement

L'application est configurée pour le déploiement automatique sur **Netlify** :
- Build automatique depuis GitHub
- Variables d'environnement gérées dans Netlify
- Domaine personnalisé supporté

## 🤝 Contribution

Ce projet utilise :
- ESLint pour la qualité du code
- Prettier pour le formatage
- TypeScript pour la sécurité des types

Avant de contribuer :
```bash
npm run lint         # Vérifier les erreurs
npm run format       # Formater le code
npm run type-check   # Vérifier TypeScript
```

## 📄 Licence

Ce projet est privé et destiné à un usage spécifique pour la gestion d'un domaine de spiruline.

---

**Développé avec ❤️ pour optimiser la gestion commerciale des producteurs de spiruline** 🌿