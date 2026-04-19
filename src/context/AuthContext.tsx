import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from 'react';
import type { User, Module } from '../types';
import { canAccessModule, MOCK_USERS } from '../config/auth';
import { supabase, isSupabaseConfigured } from '../config/supabase';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isConfigured: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  logout: () => Promise<void>;
  canAccess: (module: Module) => boolean;
  enterPreviewMode: () => void;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (password: string) => Promise<{ success: boolean; error?: string }>;
  uploadAvatar: (file: File) => Promise<{ success: boolean; url?: string; error?: string }>;
  updateProfile: (updates: Partial<User>) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const loginInProgress = useRef(false);

  const fetchProfile = useCallback(async (userId: string): Promise<User | null> => {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Fetch profile error:', error);
        return null;
      }

      if (data) {
        const u: User = {
          id: data.id,
          email: data.email,
          full_name: data.full_name,
          role: data.role,
          assigned_modules: data.assigned_modules || [],
        };
        return u;
      }
      return null;
    } catch (err) {
      console.error('Error fetching profile:', err);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    let active = true;

    // Fail-safe timeout
    const fallbackTimeout = setTimeout(() => {
      if (active) setIsLoading(false);
    }, 3000);

    // Check active sessions on mount
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      clearTimeout(fallbackTimeout);
      if (!active) return;
      if (session?.user) {
        const profile = await fetchProfile(session.user.id);
        if (profile && active) setUser(profile);
      }
      if (active) setIsLoading(false);
    }).catch(_err => {
      clearTimeout(fallbackTimeout);
      console.error('Session check failed:', _err);
      if (active) setIsLoading(false);
    });

    // Listen for auth state changes (sign out, token refresh, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      // Skip if login function is handling this
      if (loginInProgress.current) return;
      if (!active) return;

      if (session?.user) {
        const profile = await fetchProfile(session.user.id);
        if (profile && active) setUser(profile);
      } else {
        if (active) setUser(null);
      }
      if (active) setIsLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
     
  }, [fetchProfile]);

  const login = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { success: false, error: 'Supabase is not configured. Please add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env file.' };
    }

    // Prevent onAuthStateChange from interfering
    loginInProgress.current = true;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        loginInProgress.current = false;
        return { success: false, error: error.message };
      }

      if (data.user) {
        const profile = await fetchProfile(data.user.id);
        if (profile) {
          setUser(profile);
          loginInProgress.current = false;
          return { success: true };
        } else {
          loginInProgress.current = false;
          return { success: false, error: 'Could not load your profile. Please try again.' };
        }
      }

      loginInProgress.current = false;
      return { success: false, error: 'Login failed' };
    } catch {
      loginInProgress.current = false;
      return { success: false, error: 'An unexpected error occurred.' };
    }
  }, [fetchProfile]);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    if (!isSupabaseConfigured) {
      return { success: false, error: 'Supabase is not configured.' };
    }

    loginInProgress.current = true;

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      });

      if (error) {
        loginInProgress.current = false;
        return { success: false, error: error.message };
      }

      if (data.session && data.user) {
        // Small delay to let the trigger create the profile
        await new Promise(resolve => setTimeout(resolve, 300));
        const profile = await fetchProfile(data.user.id);
        if (profile) {
          setUser(profile);
          loginInProgress.current = false;
          return { success: true };
        }
      }

      loginInProgress.current = false;
      return { success: true, message: 'Account created! If email confirmation is enabled, please check your inbox.' };
    } catch {
      loginInProgress.current = false;
      return { success: false, error: 'An unexpected error occurred.' };
    }
  }, [fetchProfile]);

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setUser(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!isSupabaseConfigured) return { success: false, error: 'Supabase not configured' };
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    if (!isSupabaseConfigured) return { success: false, error: 'Supabase not configured' };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { success: false, error: error.message };
    return { success: true };
  }, []);

  const uploadAvatar = useCallback(async (file: File) => {
    if (!isSupabaseConfigured || !user) return { success: false, error: 'Not configured or logged in' };
    
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}-${Math.random()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file);

    if (uploadError) return { success: false, error: uploadError.message };

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    return { success: true, url: publicUrl };
  }, [user]);

  const updateProfile = useCallback(async (updates: Partial<User>) => {
    if (!isSupabaseConfigured || !user) return { success: false, error: 'Not configured or logged in' };

    const { error } = await supabase
      .from('profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) return { success: false, error: error.message };

    // Update local state
    setUser(prev => prev ? { ...prev, ...updates } : null);
    return { success: true };
  }, [user]);

  const enterPreviewMode = useCallback(() => {
    setUser(MOCK_USERS['boss@khaki.com']);
  }, []);

  const canAccess = useCallback(
    (module: Module) => canAccessModule(user, module),
    [user]
  );

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      isConfigured: isSupabaseConfigured, 
      login, 
      signUp,
      logout, 
      canAccess,
      enterPreviewMode,
      resetPassword,
      updatePassword,
      uploadAvatar,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
