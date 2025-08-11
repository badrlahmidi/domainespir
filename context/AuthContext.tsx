import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import type { AuthUser } from '@supabase/supabase-js';

export type UserRole = 'Commercial' | 'Gérant' | 'Reception' | 'Admin';

export interface User {
  id: string; // From Supabase Auth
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
  addUser: (user: Omit<User, 'id'> & { password?: string }) => Promise<void>;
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

  useEffect(() => {
    // Cette fonction s'exécutera au chargement et à chaque changement d'état de connexion
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      try {
        const user = session?.user ?? null;
        setAuthUser(user);

        if (user) {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();
          
          if (error) {
            console.error('Error fetching user profile, signing out:', error);
            await supabase.auth.signOut();
            setCurrentUser(null);
          } else {
            setCurrentUser(profile as User);
          }
        } else {
          setCurrentUser(null);
        }
      } catch (e) {
        console.error("Critical error during auth state change:", e);
        setCurrentUser(null);
      } finally {
        // Cette partie s'exécutera TOUJOURS, même en cas d'erreur,
        // ce qui débloquera l'écran de chargement.
        setLoading(false);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);
  
  // Le reste du fichier ne change pas...
  const login = async (email: string, pass: string): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) {
      showNotification('Email ou mot de passe incorrect.', 'error');
      console.error(error.message);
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
    // ...
  };

  const updateUser = async (updatedUser: User) => {
    // ...
  };

  const deleteUser = async (userId: string) => {
    // ...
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