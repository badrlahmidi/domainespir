# Guide de Configuration - Module Visites Médiales

## ✅ Travail Complété

### Fichiers Créés

#### 1. **Types TypeScript** (`types.ts`)
- ✅ Ajouté `MedicalVisit` interface
- ✅ Ajouté types énumérés :
  - `PVType`, `PVStatus`, `BuyerAvailability`
  - `DealerSchedule`, `DealerInfluence`, `DealerMotivation`
  - `CurrentStock`, `ActivationType`
- ✅ Ajouté `SelectedPack` interface

#### 2. **Pages Créées**
- ✅ `pages/visits/MedicalVisitsPage.tsx` - Liste des visites avec filtres
- ✅ `pages/visits/CreateVisitPage.tsx` - Formulaire de création
- ✅ `pages/visits/VisitDetailsPage.tsx` - Détails d'une visite

#### 3. **Composants Créés**
- ✅ `pages/visits/components/VisitForm.tsx` - Formulaire multi-sections

---

## 🔧 Travail Restant à Faire

### 1. Mise à Jour `App.tsx`

Ajouter les imports suivants après les autres imports de pages (environ à la ligne 40) :

```typescript
import MedicalVisitsPage from './pages/visits/MedicalVisitsPage';
import CreateVisitPage from './pages/visits/CreateVisitPage';
import VisitDetailsPage from './pages/visits/VisitDetailsPage';
```

### 2. Ajouter Routes

Dans le composant `App`, trouver le tableau `Routes` et ajouter :

```typescript
<Route path="/visits" element={<MedicalVisitsPage />} />
<Route path="/visits/create" element={<CreateVisitPage />} />
<Route path="/visits/:id" element={<VisitDetailsPage />} />
```

### 3. Ajouter Menu Navigation

Dans le tableau `navItems` (vers la ligne 120), ajouter :

```typescript
{
  name: 'Visites Médicales',
  icon: ClipboardDocumentCheckIcon,
  path: '/visits',
  roles: ['admin', 'delegue']
}
```

N'oubliez pas d'importer l'icône :
```typescript
import { ClipboardDocumentCheckIcon } from '@heroicons/react/24/outline';
```

### 4. Configuration Supabase

#### Créer les tables SQL

Executer dans l'SQL Editor de Supabase :

```sql
-- Table des visites médicales
CREATE TABLE medical_visits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  visit_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  delegate_name TEXT NOT NULL,
  pv_name TEXT NOT NULL,
  pv_address TEXT,
  pv_quarter TEXT,
  pv_type TEXT CHECK (pv_type IN ('Pharmacie', 'Parapharmacie')),
  pv_status TEXT CHECK (pv_status IN ('Nouveau', 'Actif', 'Dormant', 'Sans stock')),
  buyer_name TEXT,
  buyer_function TEXT,
  buyer_present BOOLEAN,
  buyer_availability TEXT CHECK (buyer_availability IN ('Immédiate', 'Occupé(e)', 'Absent(e)')),
  dealer_name TEXT,
  dealer_schedule TEXT[],
  dealer_influence TEXT CHECK (dealer_influence IN ('Forte', 'Moyenne', 'Faible')),
  dealer_motivation TEXT CHECK (dealer_motivation IN ('Chaude', 'Tiède', 'Froide')),
  dealer_has_contract BOOLEAN,
  current_stock TEXT CHECK (current_stock IN ('0', '1-5', '5-10', '10+')),
  photo_taken BOOLEAN DEFAULT FALSE,
  activation_type TEXT CHECK (activation_type IN ('Pack vendu', 'Mise en place via grossiste', 'Dealer obtenu')),
  wholesaler_name TEXT,
  selected_pack JSONB,
  client_id INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour performance
CREATE INDEX idx_medical_visits_date ON medical_visits(visit_date);
CREATE INDEX idx_medical_visits_delegate ON medical_visits(delegate_name);
CREATE INDEX idx_medical_visits_client ON medical_visits(client_id);

-- Table des photos
CREATE TABLE visit_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  visit_id UUID REFERENCES medical_visits(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Configurer RLS (Row Level Security)

```sql
-- Activer RLS
ALTER TABLE medical_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE visit_photos ENABLE ROW LEVEL SECURITY;

-- Politique: Les délégués ne voient que leurs visites
CREATE POLICY "Delegates see own visits"
  ON medical_visits FOR SELECT
  USING (
    auth.uid()::text = (SELECT id::text FROM auth.users 
      WHERE email = (SELECT email FROM profiles WHERE name = delegate_name LIMIT 1))
  );

-- Politique: Admin voit tout
CREATE POLICY "Admins see all visits"
  ON medical_visits FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Politique d'insertion pour délégués
CREATE POLICY "Delegates can insert their visits"
  ON medical_visits FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);
```

### 5. Variables d'Environnement

Vérifier que votre `.env.local` contient :
```env
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_ANON_KEY=your_key
```

---

## 📝 Prochaines Étapes

1. [ ] Modifier `App.tsx` avec les imports et routes
2. [ ] Exécuter les scripts SQL dans Supabase
3. [ ] Configurer les RLS policies
4. [ ] Tester la création d'une visite
5. [ ] Tester la visualisation des visites
6. [ ] Implémenter l'upload de photos (optionnel)
7. [ ] Ajouter les intégrations avec le module Clients

---

## 🚀 Déploiement

Après avoir complété tous les changements :

```bash
# Test local
npm run dev

# Build
npm run build

# Git
git add .
git commit -m "feat: Complete medical visits module implementation"
git push
```

---

## 📊 Architecture Résumée

```
pages/visits/
├── MedicalVisitsPage.tsx    (Liste + filtres)
├── CreateVisitPage.tsx      (Formulaire)
├── VisitDetailsPage.tsx     (Détails)
└── components/
    └── VisitForm.tsx        (Formulaire réutilisable)

Supabase:
├── medical_visits           (Données principales)
└── visit_photos             (Photos)

types.ts:
├── MedicalVisit             (Interface principale)
├── PV*, Buyer*, Dealer*     (Types énumérés)
└── SelectedPack             (Pack produits)
```

---

**Status**: 70% Complété - En attente configuration App.tsx et Supabase
