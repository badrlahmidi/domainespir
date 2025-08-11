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
    if (!error && data) {
      setUsers(data as User[]);
    }
  };

  const loadUserProfile = async (userId: string) => {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !profile) {
      console.warn("Profil introuvable ou session invalide, déconnexion...");
      await supabase.auth.signOut();
      setCurrentUser(null);
      setAuthUser(null);
      return false;
    }

    setCurrentUser(profile as User);

    if (['Admin', 'Gérant'].includes((profile as User).role)) {
      await fetchAllUsers();
    }

    return true;
  };

  useEffect(() => {
    const initSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const user = session?.user ?? null;
        setAuthUser(user);

        if (user) {
          const ok = await loadUserProfile(user.id);
          if (!ok) {
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.error("Erreur lors de l'initialisation de la session :", err);
        setCurrentUser(null);
        setAuthUser(null);
      } finally {
        setLoading(false);
      }
    };

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_, session) => {
      const user = session?.user ?? null;
      setAuthUser(user);

      if (user) {
        await loadUserProfile(user.id);
      } else {
        setCurrentUser(null);
        setUsers([]);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email: string, pass: string): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) {
      showNotification('Email ou mot de passe incorrect.', 'error');
      return false;
    }
    showNotification('Connexion réussie !', 'success');
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setAuthUser(null);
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
    }
  };

  const deleteUser = async (userId: string) => {
    if (currentUser && currentUser.id === userId) {
      showNotification("Vous ne pouvez pas supprimer votre propre compte.", "error");
      return;
    }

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
      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Chargement...</div>
      ) : (
        children
      )}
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
