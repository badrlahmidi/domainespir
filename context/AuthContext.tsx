import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import type { AuthUser } from '@supabase/supabase-js';
import type { ClientType } from '../types';

// Ajout du rôle "Délégué"
export type UserRole = 'Commercial' | 'Gérant' | 'Reception' | 'Logistique' | 'Admin' | 'Responsable' | 'Délégué';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  assignedCities?: string[];
  assignedClientTypes?: ClientType[];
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
  resetUserPassword: (userId: string, newPassword: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const mapProfileDataToUser = (profile: any): User => ({
  id: profile.id,
  name: profile.name,
  role: profile.role,
  assignedCities: profile.assigned_cities || [],
  assignedClientTypes: profile.assigned_client_types || [],
});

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
    } else if (data) {
        setUsers(data.map(mapProfileDataToUser));
    }
  };

  useEffect(() => {
    const initializeSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
          const user = session.user;
          setAuthUser(user);

          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (error || !profile) {
            showNotification("Impossible de récupérer le profil utilisateur.", 'error');
            await supabase.auth.signOut();
            setCurrentUser(null);
          } else {
            setCurrentUser(mapProfileDataToUser(profile));
            // Admin, Gérant et Responsable peuvent voir tous les utilisateurs
            if (['Admin', 'Gérant', 'Responsable'].includes((profile as User).role)) {
                await fetchAllUsers();
            }
          }
        } else {
          setCurrentUser(null);
          setUsers([]);
        }
      } catch (e) {
        console.error("Critical error during session initialization:", e);
        showNotification("Une erreur critique est survenue.", 'error');
        setCurrentUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeSession();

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
  }, []);

  const login = async (email: string, pass: string): Promise<boolean> => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
    
    if (error) {
      showNotification('Email ou mot de passe incorrect.', 'error');
      setLoading(false);
      return false;
    }
    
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

    setCurrentUser(mapProfileDataToUser(profile));
    if (['Admin', 'Gérant', 'Responsable'].includes(profile.role)) {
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
  };
  
  const addUser = async (userData: Omit<User, 'id'> & { password?: string, email?: string }) => {
    if (!userData.email || !userData.password) {
      showNotification("L'email et le mot de passe sont requis pour créer un utilisateur.", 'error');
      return;
    }
    
    try {
      // Appel à l'Edge Function create-user
      const { data, error } = await supabase.functions.invoke('create-user', {
        body: { 
          name: userData.name,
          email: userData.email,
          password: userData.password,
          role: userData.role,
          assignedCities: userData.assignedCities,
          assignedClientTypes: userData.assignedClientTypes
        }
      });
      
      if (error) {
        console.error('Error creating user:', error);
        showNotification("Erreur lors de la création de l'utilisateur.", 'error');
        return;
      }

      if (data?.error) {
        console.error('Function returned error:', data.error);
        showNotification(data.error, 'error');
        return;
      }
      
      showNotification(`Utilisateur "${userData.name}" ajouté avec succès.`, 'success');
      await fetchAllUsers();
    } catch (error) {
      console.error('Exception during user creation:', error);
      showNotification("Erreur lors de la création de l'utilisateur.", 'error');
    }
  };

  const updateUser = async (updatedUser: User) => {
     const { error } = await supabase
        .from('profiles')
        .update({ 
            name: updatedUser.name, 
            role: updatedUser.role,
            assigned_cities: updatedUser.assignedCities,
            assigned_client_types: updatedUser.assignedClientTypes
        })
        .eq('id', updatedUser.id);
    
     if (error) {
         console.error("Supabase update error:", error);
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
    
    const { error } = await supabase.from('profiles').delete().eq('id', userId);

    if (error) {
        showNotification("Erreur lors de la suppression.", "error");
    } else {
        showNotification("Profil utilisateur supprimé.", "success");
        setUsers(prev => prev.filter(u => u.id !== userId));
    }
  };

  const resetUserPassword = async (userId: string, newPassword: string): Promise<boolean> => {
    try {
      // Appel à l'Edge Function Supabase pour réinitialiser le mot de passe
      const { data, error } = await supabase.functions.invoke('reset-user-password', {
        body: { userId, newPassword }
      });
      
      if (error) {
        console.error('Error resetting password:', error);
        showNotification('Erreur lors de la modification du mot de passe.', 'error');
        return false;
      }

      if (data?.error) {
        console.error('Function returned error:', data.error);
        showNotification('Erreur lors de la modification du mot de passe.', 'error');
        return false;
      }
      
      showNotification('Mot de passe modifié avec succès.', 'success');
      return true;
    } catch (error) {
      console.error('Exception during password reset:', error);
      showNotification('Erreur lors de la modification du mot de passe.', 'error');
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, authUser, users, loading, login, logout, addUser, updateUser, deleteUser, resetUserPassword }}>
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