import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useNotification } from './NotificationContext';
import { supabase } from '../../supabaseClient';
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
    const fetchAllUsers = async () => {
        const { data, error } = await supabase.from('profiles').select('*');
        if (error) {
            console.error("Error fetching user profiles:", error.message);
        } else {
            setUsers(data as User[]);
        }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setLoading(true);
      const user = session?.user ?? null;
      setAuthUser(user);

      if (user) {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (error) {
          console.error('Error fetching user profile', error.message);
          setCurrentUser(null);
        } else {
          setCurrentUser(profile as User);
          await fetchAllUsers(); // Fetch all users after login
        }
      } else {
        setCurrentUser(null);
        setUsers([]); // Clear users on logout
      }
      setLoading(false);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email: string, pass: string): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) {
      showNotification('Email ou mot de passe incorrect.', 'error');
      console.error(error.message);
      return false;
    }
    // onAuthStateChange will handle setting the user
    showNotification('Connexion réussie !', 'success');
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setAuthUser(null);
  };
  
  const addUser = async (userData: Omit<User, 'id'> & { password?: string, email?: string }) => {
    // Note: Creating users client-side is generally for self-signup.
    // For admin-creation, a Supabase Edge Function is recommended for security.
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
            // TODO: Consider deleting the auth user if profile creation fails
        } else {
            showNotification(`Utilisateur "${userData.name}" ajouté avec succès.`, 'success');
            // Refresh users list
            const { data: updatedUsers, error } = await supabase.from('profiles').select('*');
            if (updatedUsers) setUsers(updatedUsers as User[]);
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
    // Deleting auth users from client-side requires admin privileges and is insecure.
    // This function will only delete the user's profile.
    // Use a Supabase Edge Function for full user deletion.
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
      {!loading && children}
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
