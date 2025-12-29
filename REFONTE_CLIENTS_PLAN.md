# 🔄 Plan de Refonte Complète: Système Clients Aligné avec Visites

**Date**: 29/12/2025  
**Objectif**: Recréer le système de gestion des clients pour qu'il soit identique au système des visites

---

## 🎯 Objectifs

1. ✅ **Aligner la structure clients avec les visites**
2. ✅ **Refaire tous les formulaires clients**
3. ✅ **Simplifier la conversion visite → client**
4. ✅ **Nettoyer les notes générées automatiquement**
5. ✅ **Vider la base de données clients existante**

---

## 📋 Comparaison des Structures

### Structure Visite (ACTUELLE)

```typescript
interface MedicalVisit {
  // === PV Information ===
  pv_name: string;              // Nom du point de vente
  pv_type: 'Pharmacie' | 'Parapharmacie';
  pv_status: 'Nouveau' | 'Actif' | 'Dormant' | 'Sans stock';
  pv_address?: string;          // Adresse
  pv_quarter?: string;          // Quartier
  city?: string;                // Ville
  phone?: string;               // Téléphone
  
  // === Acheteur Information ===
  buyer_name?: string;          // Nom acheteur
  buyer_function?: string;      // Fonction
  buyer_availability?: 'Immédiate' | 'Occupé(e)' | 'Absent(e)';
  buyer_present?: boolean;
  
  // === Dealer Information ===
  dealer_name?: string;         // Nom dealer
  dealer_phone?: string;        // Téléphone dealer
  dealer_influence?: 'Forte' | 'Moyenne' | 'Faible';
  dealer_motivation?: 'Chaude' | 'Tiède' | 'Froide';
  dealer_has_contract?: boolean;
  dealer_schedule?: string[];   // Horaires
  
  // === Stock et Activation ===
  current_stock: '0' | '1-5' | '5-10' | '10+';
  photo_taken?: boolean;
  activation_type?: 'Pack vendu' | 'Mise en place via grossiste' | 'Dealer obtenu';
  wholesaler_name?: string;
  selected_pack?: object;
  
  // === Notes ===
  notes?: string;               // Notes libres
  
  // === Métadonnées ===
  visit_date: string;
  delegate_id: string;
  converted_to_client?: boolean;
  client_id?: number;
}
```

### Structure Client (ACTUELLE - À REFONDRE)

```typescript
interface Client {
  id: number;
  name: string;
  email?: string;
  phone: string;
  address: string;
  type: ClientType;             // Déconnecté de la visite
  city: string;
  latitude?: number;
  longitude?: number;
  contactPerson?: string;
  notes?: string;
  creationDate: string;
  managerName?: string;         // Pas dans visite
  managerPhone?: string;        // Pas dans visite
  buyer1Name?: string;          // Mappé depuis dealer
  buyer1Phone?: string;
  buyer2Name?: string;          // Pas dans visite
  buyer2Phone?: string;
}
```

### Nouvelle Structure Client (CIBLE)

```typescript
interface Client {
  // === Identifiants ===
  id: number;
  creation_date: string;
  origin_visit_id?: string;      // ✅ NOUVEAU: Lien vers visite d'origine
  
  // === PV Information (identique visite) ===
  pv_name: string;
  pv_type: 'Pharmacie' | 'Parapharmacie';
  pv_status: 'Nouveau' | 'Actif' | 'Dormant' | 'Sans stock';
  pv_address?: string;
  pv_quarter?: string;
  city?: string;
  phone?: string;
  
  // === Acheteur Information (identique visite) ===
  buyer_name?: string;
  buyer_function?: string;
  buyer_availability?: 'Immédiate' | 'Occupé(e)' | 'Absent(e)';
  buyer_present?: boolean;
  
  // === Dealer Information (identique visite) ===
  dealer_name?: string;
  dealer_phone?: string;
  dealer_influence?: 'Forte' | 'Moyenne' | 'Faible';
  dealer_motivation?: 'Chaude' | 'Tiède' | 'Froide';
  dealer_has_contract?: boolean;
  dealer_schedule?: string[];
  
  // === Stock et Activation (identique visite) ===
  current_stock: '0' | '1-5' | '5-10' | '10+';
  photo_taken?: boolean;
  activation_type?: 'Pack vendu' | 'Mise en place via grossiste' | 'Dealer obtenu';
  wholesaler_name?: string;
  selected_pack?: object;
  
  // === Notes (simplifiées) ===
  notes?: string;                // Notes UNIQUEMENT saisies, pas d'auto-génération
  
  // === Géolocalisation (optionnel) ===
  latitude?: number;
  longitude?: number;
}
```

---

## 🛠️ Étapes de Réalisation

### Étape 1: Migration Base de Données

**Fichier**: `supabase_migrations/refonte_clients_schema.sql`

```sql
-- ❗ ATTENTION: Cette migration va supprimer TOUTES les données clients existantes

-- 1. Sauvegarder la structure actuelle (backup)
CREATE TABLE clients_backup AS SELECT * FROM clients;

-- 2. Supprimer la table clients actuelle
DROP TABLE IF EXISTS clients CASCADE;

-- 3. Créer la nouvelle structure alignée avec visites
CREATE TABLE clients (
  -- Identifiants
  id SERIAL PRIMARY KEY,
  creation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  origin_visit_id UUID REFERENCES medical_visits(id),
  
  -- PV Information (identique visites)
  pv_name TEXT NOT NULL,
  pv_type TEXT NOT NULL CHECK (pv_type IN ('Pharmacie', 'Parapharmacie')),
  pv_status TEXT NOT NULL CHECK (pv_status IN ('Nouveau', 'Actif', 'Dormant', 'Sans stock')),
  pv_address TEXT,
  pv_quarter TEXT,
  city TEXT,
  phone TEXT,
  
  -- Acheteur Information
  buyer_name TEXT,
  buyer_function TEXT,
  buyer_availability TEXT CHECK (buyer_availability IN ('Immédiate', 'Occupé(e)', 'Absent(e)')),
  buyer_present BOOLEAN DEFAULT false,
  
  -- Dealer Information
  dealer_name TEXT,
  dealer_phone TEXT,
  dealer_influence TEXT CHECK (dealer_influence IN ('Forte', 'Moyenne', 'Faible')),
  dealer_motivation TEXT CHECK (dealer_motivation IN ('Chaude', 'Tiède', 'Froide')),
  dealer_has_contract BOOLEAN DEFAULT false,
  dealer_schedule TEXT[],
  
  -- Stock et Activation
  current_stock TEXT NOT NULL CHECK (current_stock IN ('0', '1-5', '5-10', '10+')),
  photo_taken BOOLEAN DEFAULT false,
  activation_type TEXT CHECK (activation_type IN ('Pack vendu', 'Mise en place via grossiste', 'Dealer obtenu')),
  wholesaler_name TEXT,
  selected_pack JSONB,
  
  -- Notes simplifiées
  notes TEXT,
  
  -- Géolocalisation optionnelle
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  
  -- Timestamps
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour performance
CREATE INDEX idx_clients_pv_name ON clients(pv_name);
CREATE INDEX idx_clients_city ON clients(city);
CREATE INDEX idx_clients_pv_type ON clients(pv_type);
CREATE INDEX idx_clients_origin_visit ON clients(origin_visit_id);

-- 4. Mettre à jour la fonction de conversion
CREATE OR REPLACE FUNCTION convert_visit_to_client(visit_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  visit_record medical_visits%ROWTYPE;
  new_client_id integer;
  result json;
BEGIN
  -- Vérifier permissions
  IF NOT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('Admin', 'Gérant')
  ) THEN
    RAISE EXCEPTION 'Permission refusée.';
  END IF;

  -- Récupérer la visite
  SELECT * INTO visit_record FROM medical_visits WHERE id = visit_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Visite non trouvée';
  END IF;

  -- Vérifier si déjà converti
  IF visit_record.converted_to_client THEN
    RAISE EXCEPTION 'Cette visite a déjà été convertie';
  END IF;

  -- ✅ CONVERSION DIRECTE: Copier tous les champs identiques
  INSERT INTO clients (
    origin_visit_id,
    pv_name,
    pv_type,
    pv_status,
    pv_address,
    pv_quarter,
    city,
    phone,
    buyer_name,
    buyer_function,
    buyer_availability,
    buyer_present,
    dealer_name,
    dealer_phone,
    dealer_influence,
    dealer_motivation,
    dealer_has_contract,
    dealer_schedule,
    current_stock,
    photo_taken,
    activation_type,
    wholesaler_name,
    selected_pack,
    notes,  -- ✅ Copier uniquement les notes saisies
    creation_date
  )
  VALUES (
    visit_record.id,
    visit_record.pv_name,
    visit_record.pv_type,
    visit_record.pv_status,
    visit_record.pv_address,
    visit_record.pv_quarter,
    visit_record.city,
    visit_record.phone,
    visit_record.buyer_name,
    visit_record.buyer_function,
    visit_record.buyer_availability,
    visit_record.buyer_present,
    visit_record.dealer_name,
    visit_record.dealer_phone,
    visit_record.dealer_influence,
    visit_record.dealer_motivation,
    visit_record.dealer_has_contract,
    visit_record.dealer_schedule,
    visit_record.current_stock,
    visit_record.photo_taken,
    visit_record.activation_type,
    visit_record.wholesaler_name,
    visit_record.selected_pack,
    visit_record.notes,  -- ✅ Notes originales uniquement
    NOW()
  )
  RETURNING id INTO new_client_id;

  -- Marquer la visite comme convertie
  UPDATE medical_visits
  SET 
    converted_to_client = true,
    converted_at = NOW(),
    client_id = new_client_id
  WHERE id = visit_id;

  -- Retourner le résultat
  SELECT json_build_object(
    'success', true,
    'client_id', new_client_id,
    'client_name', visit_record.pv_name,
    'message', 'Client créé avec succès avec les mêmes données que la visite.'
  ) INTO result;

  RETURN result;
END;
$$;

-- 5. Permissions RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read for authenticated users" ON clients
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Enable insert for authenticated users" ON clients
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users" ON clients
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Enable delete for Admin and Gérant" ON clients
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('Admin', 'Gérant')
    )
  );
```

### Étape 2: Nouveau Type TypeScript

**Fichier**: `types.ts`

```typescript
// Nouvelle interface Client alignée avec MedicalVisit
export interface Client {
  // Identifiants
  id: number;
  creationDate: string;
  originVisitId?: string;
  
  // PV Information
  pvName: string;
  pvType: 'Pharmacie' | 'Parapharmacie';
  pvStatus: 'Nouveau' | 'Actif' | 'Dormant' | 'Sans stock';
  pvAddress?: string;
  pvQuarter?: string;
  city?: string;
  phone?: string;
  
  // Acheteur
  buyerName?: string;
  buyerFunction?: string;
  buyerAvailability?: 'Immédiate' | 'Occupé(e)' | 'Absent(e)';
  buyerPresent?: boolean;
  
  // Dealer
  dealerName?: string;
  dealerPhone?: string;
  dealerInfluence?: 'Forte' | 'Moyenne' | 'Faible';
  dealerMotivation?: 'Chaude' | 'Tiède' | 'Froide';
  dealerHasContract?: boolean;
  dealerSchedule?: string[];
  
  // Stock
  currentStock: '0' | '1-5' | '5-10' | '10+';
  photoTaken?: boolean;
  activationType?: 'Pack vendu' | 'Mise en place via grossiste' | 'Dealer obtenu';
  wholesalerName?: string;
  selectedPack?: object;
  
  // Notes
  notes?: string;
  
  // Géolocalisation
  latitude?: number;
  longitude?: number;
}
```

### Étape 3: Nouveau Formulaire Client

**Fichier**: `pages/clients/components/ClientForm.tsx`

- ✅ Réutiliser exactement la même structure que `VisitForm.tsx`
- ✅ Mêmes sections (PV, Acheteur, Dealer, Stock, Notes)
- ✅ Mêmes champs et validations
- ✅ Même UI/UX

### Étape 4: Mise à jour ClientContext

**Fichier**: `context/ClientContext.tsx`

- ✅ Nouveau mapping `mapDbClientToAppClient()` aligné avec nouvelle structure
- ✅ Nouveau mapping `mapAppClientToDbClient()` aligné avec nouvelle structure

### Étape 5: Mise à jour des Pages

- ✅ `pages/clients/AddClient.tsx` - Nouveau formulaire
- ✅ `pages/clients/EditClient.tsx` - Nouveau formulaire
- ✅ `pages/clients/ClientList.tsx` - Adapter colonnes
- ✅ `pages/clients/ClientDetail.tsx` - Adapter affichage

---

## ✅ Checklist de Migration

- [ ] 1. **Backup**: Exporter les clients existants (si nécessaire)
- [ ] 2. **Migration SQL**: Exécuter `refonte_clients_schema.sql`
- [ ] 3. **Types**: Mettre à jour `types.ts`
- [ ] 4. **Context**: Mettre à jour `ClientContext.tsx`
- [ ] 5. **Formulaire**: Créer `ClientForm.tsx` (copie de `VisitForm.tsx`)
- [ ] 6. **Pages**: Mettre à jour toutes les pages clients
- [ ] 7. **Tests**: Tester création, modification, suppression
- [ ] 8. **Conversion**: Tester conversion visite → client
- [ ] 9. **Déploiement**: Push sur GitHub et déployer

---

## 💡 Avantages de la Refonte

1. **Cohérence**: Structure identique entre visites et clients
2. **Simplicité**: Conversion directe sans mapping complexe
3. **Maintenabilité**: Un seul modèle de données à maintenir
4. **Traçabilité**: Lien `origin_visit_id` pour retrouver la visite d'origine
5. **Notes propres**: Plus d'auto-génération, uniquement ce qui est saisi

---

**Prêt à commencer la migration ?**