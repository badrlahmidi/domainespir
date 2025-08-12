import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import type { AuthUser } from '@supabase/supabase-js';

export type UserRole = 'Commercial' | 'Gérant' | 'Reception' | 'Admin';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  currentUser: User | null;
  authUser: AuthUser | null;
  users: User[];
  loading: boolean;
  login: (username: string, pass: string) => Promise<boolean>;
  logout: () => void;
  addUser: (user: Omit<User, 'id'> & { password?: string, email?: string }) => Promise<void>;
  updateUser: (user: User) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  
  const fetchAllUsers = async () => {
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) {
        console.error("Error fetching user profiles:", error.message);
    } else {
        setUsers(data as User[]);
    }
  };

  useEffect(() => {
    // CORRECTION : Sépare la vérification de la session initiale de l'écoute des changements.
    // C'est plus fiable pour le premier chargement de la page.
    const initializeSession = async () => {
      try {
        // 1. On vérifie s'il y a déjà une session active
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
          const user = session.user;
          setAuthUser(user);

          // 2. On récupère le profil utilisateur associé
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (error || !profile) {
            // Si le profil n'est pas trouvé ou qu'il y a une erreur, on déconnecte
            showNotification("Impossible de récupérer le profil utilisateur.", 'error');
            await supabase.auth.signOut();
            setCurrentUser(null);
          } else {
            // Tout est bon, on définit l'utilisateur courant
            setCurrentUser(profile as User);
            if (['Admin', 'Gérant'].includes((profile as User).role)) {
                await fetchAllUsers();
            }
          }
        } else {
          // Pas de session, on s'assure que l'état est propre
          setCurrentUser(null);
          setUsers([]);
        }
      } catch (e) {
        console.error("Critical error during session initialization:", e);
        showNotification("Une erreur critique est survenue.", 'error');
        setCurrentUser(null);
      } finally {
        // 3. Quoi qu'il arrive, on arrête le chargement
        setLoading(false);
      }
    };

    initializeSession();

    // 4. On écoute les changements FUTURS (déconnexion, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setAuthUser(null);
        setUsers([]);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []); // Le hook ne s'exécute qu'une seule fois au montage

  const login = async (email: string, pass: string): Promise<boolean> => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
    
    if (error) {
      showNotification('Email ou mot de passe incorrect.', 'error');
      setLoading(false);
      return false;
    }
    
    // CORRECTION : On récupère manuellement le profil après la connexion pour assurer la cohérence de l'état
    setAuthUser(data.user);
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
    
    if (profileError || !profile) {
        showNotification('Profil utilisateur introuvable après connexion.', 'error');
        await supabase.auth.signOut();
        setCurrentUser(null);
        setLoading(false);
        return false;
    }

    setCurrentUser(profile as User);
    if (['Admin', 'Gérant'].includes(profile.role)) {
        await fetchAllUsers();
    }
    
    setLoading(false);
    showNotification('Connexion réussie !', 'success');
    return true;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      showNotification("Erreur lors de la déconnexion.", "error")
    }
    // L'écouteur onAuthStateChange s'occupera de nettoyer l'état (currentUser, etc.)
  };
  
  const addUser = async (userData: Omit<User, 'id'> & { password?: string, email?: string }) => {
     if (!userData.email || !userData.password) {
        showNotification("L'email et le mot de passe sont requis pour créer un utilisateur.", 'error');
        return;
    }
    
    const { data, error: signUpError } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
    });

    if (signUpError) {
        showNotification(signUpError.message, 'error');
        return;
    }

    if (data.user) {
        const { error: profileError } = await supabase.from('profiles').insert({
            id: data.user.id,
            name: userData.name,
            role: userData.role,
        });

        if (profileError) {
            showNotification('Erreur lors de la création du profil utilisateur.', 'error');
        } else {
            showNotification(`Utilisateur "${userData.name}" ajouté avec succès.`, 'success');
            await fetchAllUsers();
        }
    }
  };

  const updateUser = async (updatedUser: User) => {
     const { error } = await supabase
        .from('profiles')
        .update({ name: updatedUser.name, role: updatedUser.role })
        .eq('id', updatedUser.id);
    
     if (error) {
         showNotification('Erreur lors de la mise à jour.', 'error');
     } else {
        showNotification(`Utilisateur "${updatedUser.name}" mis à jour.`, 'success');
        setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
        if (currentUser?.id === updatedUser.id) {
            setCurrentUser(updatedUser);
        }
     }
  };

  const deleteUser = async (userId: string) => {
    if (currentUser && currentUser.id === userId) {
        showNotification("Vous ne pouvez pas supprimer votre propre compte.", "error");
        return;
    }
    
    // NOTE: La suppression d'un utilisateur de la table 'auth.users' est une opération protégée
    // qui ne peut généralement pas être effectuée depuis le client.
    // Cette fonction ne supprime que le profil.
    const { error } = await supabase.from('profiles').delete().eq('id', userId);

    if (error) {
        showNotification("Erreur lors de la suppression.", "error");
    } else {
        showNotification("Profil utilisateur supprimé.", "success");
        setUsers(prev => prev.filter(u => u.id !== userId));
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, authUser, users, loading, login, logout, addUser, updateUser, deleteUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};