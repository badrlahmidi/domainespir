-- ========================================
-- MIGRATION: Ajouter le rôle "Délégué" et améliorer le module Visites
-- Date: 2025-12-25
-- Description: Ajoute le rôle Délégué, restructure medical_visits avec RLS
-- ========================================

-- Étape 1: Vérifier et mettre à jour les rôles dans la table profiles
-- Note: Exécuter cette requête dans l'éditeur SQL de Supabase

-- Si votre colonne 'role' est de type TEXT, vous pouvez l'utiliser directement
-- Sinon, créez d'abord un type ENUM

DO $$ 
BEGIN
    -- Essayer de créer le type ENUM s'il n'existe pas
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('Admin', 'Responsable', 'Commercial', 'Délégué', 'Logistique');
    END IF;
END $$;

-- Étape 2: Si la colonne role est déjà TEXT, pas besoin de changer
-- Sinon, convertir en ENUM:
-- ALTER TABLE profiles ALTER COLUMN role TYPE user_role USING role::user_role;

-- Étape 3: Supprimer l'ancienne table medical_visits si elle existe (ATTENTION: perte de données)
-- Commentez cette ligne si vous voulez conserver les données existantes
DROP TABLE IF EXISTS medical_visits CASCADE;

-- Étape 4: Créer la nouvelle table medical_visits
CREATE TABLE medical_visits (
    -- Identifiant unique
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Relation avec le délégué (FK vers profiles)
    delegate_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    
    -- Date de la visite
    visit_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- ===== INFORMATIONS POINT DE VENTE =====
    pv_name TEXT NOT NULL,
    pv_address TEXT,
    pv_quarter TEXT,
    pv_phone TEXT,
    pv_city TEXT,
    pv_type TEXT CHECK (pv_type IN ('Pharmacie', 'Parapharmacie')),
    pv_status TEXT CHECK (pv_status IN ('Nouveau', 'Actif', 'Dormant', 'Sans stock')),
    
    -- ===== INFORMATIONS ACHETEUR =====
    buyer_name TEXT,
    buyer_function TEXT,
    buyer_present BOOLEAN DEFAULT false,
    buyer_availability TEXT CHECK (buyer_availability IN ('Immédiate', 'Occupé(e)', 'Absent(e)')),
    
    -- ===== INFORMATIONS DEALER/VENDEUR =====
    dealer_name TEXT,
    dealer_phone TEXT,
    dealer_schedule TEXT[], -- Array: ['Matin', 'Après-midi', 'Journée']
    dealer_influence TEXT CHECK (dealer_influence IN ('Forte', 'Moyenne', 'Faible')),
    dealer_motivation TEXT CHECK (dealer_motivation IN ('Chaude', 'Tiède', 'Froide')),
    dealer_has_contract BOOLEAN DEFAULT false,
    
    -- ===== STOCK ET ACTIVATION =====
    current_stock TEXT CHECK (current_stock IN ('0', '1-5', '5-10', '10+')),
    photo_taken BOOLEAN DEFAULT false,
    activation_type TEXT CHECK (activation_type IN ('Pack vendu', 'Mise en place via grossiste', 'Dealer obtenu')),
    wholesaler_name TEXT,
    selected_pack JSONB, -- Structure: {packName, products[], totalValue}
    
    -- ===== NOTES ET CONVERSION =====
    notes TEXT,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    is_converted BOOLEAN DEFAULT false,
    converted_at TIMESTAMP WITH TIME ZONE,
    converted_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    
    -- ===== METADATA =====
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Étape 5: Créer les index pour optimiser les performances
CREATE INDEX idx_medical_visits_delegate_id ON medical_visits(delegate_id);
CREATE INDEX idx_medical_visits_visit_date ON medical_visits(visit_date DESC);
CREATE INDEX idx_medical_visits_client_id ON medical_visits(client_id);
CREATE INDEX idx_medical_visits_is_converted ON medical_visits(is_converted);
CREATE INDEX idx_medical_visits_pv_name ON medical_visits(pv_name);
CREATE INDEX idx_medical_visits_pv_city ON medical_visits(pv_city);

-- Étape 6: Trigger pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_medical_visits_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER medical_visits_updated_at_trigger
    BEFORE UPDATE ON medical_visits
    FOR EACH ROW
    EXECUTE FUNCTION update_medical_visits_updated_at();

-- Étape 7: Activer Row Level Security (RLS)
ALTER TABLE medical_visits ENABLE ROW LEVEL SECURITY;

-- Étape 8: Créer les policies RLS

-- Policy 1: Admin et Responsable peuvent TOUT voir
CREATE POLICY "admin_responsable_view_all_visits"
    ON medical_visits FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role IN ('Admin', 'Responsable')
        )
    );

-- Policy 2: Délégué peut voir UNIQUEMENT ses propres visites
CREATE POLICY "delegate_view_own_visits"
    ON medical_visits FOR SELECT
    USING (delegate_id = auth.uid());

-- Policy 3: Délégué peut CRÉER des visites
CREATE POLICY "delegate_create_visits"
    ON medical_visits FOR INSERT
    WITH CHECK (
        delegate_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'Délégué'
        )
    );

-- Policy 4: Délégué peut MODIFIER ses propres visites (non converties)
CREATE POLICY "delegate_update_own_visits"
    ON medical_visits FOR UPDATE
    USING (
        delegate_id = auth.uid()
        AND is_converted = false  -- Ne peut pas modifier une visite déjà convertie
    )
    WITH CHECK (delegate_id = auth.uid());

-- Policy 5: Admin et Responsable peuvent TOUT modifier
CREATE POLICY "admin_responsable_update_all_visits"
    ON medical_visits FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role IN ('Admin', 'Responsable')
        )
    );

-- Policy 6: Seul Admin peut SUPPRIMER
CREATE POLICY "admin_delete_visits"
    ON medical_visits FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'Admin'
        )
    );

-- Étape 9: Créer une table pour l'historique des conversions
CREATE TABLE IF NOT EXISTS visit_conversion_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visit_id UUID NOT NULL REFERENCES medical_visits(id) ON DELETE CASCADE,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    converted_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    converted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    notes TEXT
);

CREATE INDEX idx_visit_conversion_history_visit_id ON visit_conversion_history(visit_id);
CREATE INDEX idx_visit_conversion_history_client_id ON visit_conversion_history(client_id);

ALTER TABLE visit_conversion_history ENABLE ROW LEVEL SECURITY;

-- Policy pour l'historique
CREATE POLICY "admin_responsable_view_conversion_history"
    ON visit_conversion_history FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role IN ('Admin', 'Responsable')
        )
    );

-- Étape 10: Fonction utilitaire pour obtenir le rôle
CREATE OR REPLACE FUNCTION get_user_role(user_id UUID)
RETURNS TEXT AS $$
    SELECT role::TEXT FROM profiles WHERE id = user_id;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Étape 11: Vue pour faciliter les requêtes avec les noms des délégués
CREATE OR REPLACE VIEW medical_visits_with_delegate AS
SELECT 
    mv.*,
    p.name as delegate_name,
    p.role as delegate_role
FROM medical_visits mv
INNER JOIN profiles p ON mv.delegate_id = p.id;

-- Accorder les permissions sur la vue
GRANT SELECT ON medical_visits_with_delegate TO authenticated;

-- ========================================
-- INSTRUCTIONS D'EXÉCUTION
-- ========================================
-- 1. Ouvrez Supabase Dashboard
-- 2. Allez dans SQL Editor
-- 3. Copiez-collez ce script complet
-- 4. Exécutez le script
-- 5. Vérifiez que toutes les tables et policies sont créées
-- ========================================
