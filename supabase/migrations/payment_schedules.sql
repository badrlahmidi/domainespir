-- =====================================================
-- Table: payment_schedules
-- Description: Gestion des échéances de paiement (chèques et traites)
-- =====================================================

-- Création de la table payment_schedules
CREATE TABLE IF NOT EXISTS payment_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id TEXT NOT NULL,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('Chèque', 'Traite')),
  status TEXT NOT NULL DEFAULT 'En attente' CHECK (status IN ('En attente', 'Encaissé', 'Rejeté', 'Annulé')),
  
  -- Informations du chèque/traite
  check_number TEXT,
  bank_name TEXT,
  account_number TEXT,
  
  -- Notes et observations
  notes TEXT,
  
  -- Suivi
  encashment_date TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  
  -- Métadonnées
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  
  -- Index pour optimiser les requêtes
  CONSTRAINT fk_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_payment_schedules_invoice ON payment_schedules(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payment_schedules_due_date ON payment_schedules(due_date);
CREATE INDEX IF NOT EXISTS idx_payment_schedules_status ON payment_schedules(status);
CREATE INDEX IF NOT EXISTS idx_payment_schedules_method ON payment_schedules(method);

-- Fonction pour mettre à jour automatically updated_at
CREATE OR REPLACE FUNCTION update_payment_schedules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour updated_at
CREATE OR REPLACE TRIGGER trigger_update_payment_schedules_updated_at
  BEFORE UPDATE ON payment_schedules
  FOR EACH ROW
  EXECUTE FUNCTION update_payment_schedules_updated_at();

-- Ajouter les colonnes à la table payments pour le lien avec payment_schedules
ALTER TABLE payments ADD COLUMN IF NOT EXISTS schedule_id UUID REFERENCES payment_schedules(id) ON DELETE SET NULL;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS check_number TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS bank_name TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS account_number TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id);

-- Commentaires pour documentation
COMMENT ON TABLE payment_schedules IS 'Table de gestion des échéances de paiement (chèques et traites) avec notes et suivi';
COMMENT ON COLUMN payment_schedules.invoice_id IS 'Référence à la facture concernée';
COMMENT ON COLUMN payment_schedules.due_date IS 'Date d''échéance du paiement';
COMMENT ON COLUMN payment_schedules.amount IS 'Montant de l''échéance';
COMMENT ON COLUMN payment_schedules.method IS 'Méthode de paiement (Chèque ou Traite)';
COMMENT ON COLUMN payment_schedules.status IS 'Statut de l''échéance';
COMMENT ON COLUMN payment_schedules.notes IS 'Notes importantes sur l''échéance';
COMMENT ON COLUMN payment_schedules.encashment_date IS 'Date effective d''échéance';

-- RLS (Row Level Security) Policies
ALTER TABLE payment_schedules ENABLE ROW LEVEL SECURITY;

-- Policy: Les utilisateurs authentifiés peuvent lire toutes les échéances
CREATE POLICY "Users can view all payment schedules"
  ON payment_schedules FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Les utilisateurs authentifiés peuvent créer des échéances
CREATE POLICY "Users can create payment schedules"
  ON payment_schedules FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Les utilisateurs authentifiés peuvent mettre à jour les échéances
CREATE POLICY "Users can update payment schedules"
  ON payment_schedules FOR UPDATE
  TO authenticated
  USING (true);

-- Policy: Les utilisateurs authentifiés peuvent supprimer les échéances
CREATE POLICY "Users can delete payment schedules"
  ON payment_schedules FOR DELETE
  TO authenticated
  USING (true);