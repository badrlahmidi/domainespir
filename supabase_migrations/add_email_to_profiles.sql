-- Ajouter la colonne email à profiles (dénormalisation pour affichage liste utilisateurs)
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS email text;

COMMENT ON COLUMN public.profiles.email IS 'Email de l''utilisateur (copie depuis auth.users pour affichage)';
