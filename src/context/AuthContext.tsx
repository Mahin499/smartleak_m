import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, User } from '../lib/supabase';
import { hashPassword, generateSessionToken } from '../lib/auth';

interface AuthContextType {
  user: User | null;
  sessionToken: string | null;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (username: string, password: string, role: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasPermission: (action: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  console.log('🛡️ AuthProvider Render:', { user: user?.username, hasToken: !!sessionToken });

  useEffect(() => {
    console.log('🔄 AuthProvider Mount: Checking session storage');
    try {
      const stored = sessionStorage.getItem('smartleak_session');
      if (stored) {
        const session = JSON.parse(stored);
        if (session.sessionExpiry > Date.now()) {
          console.log('✅ Session restored for:', session.user.username);
          setUser(session.user);
          setSessionToken(session.sessionToken);
        } else {
          console.log('⚠️ Session expired');
          sessionStorage.removeItem('smartleak_session');
        }
      } else {
        console.log('ℹ️ No session found');
      }
    } catch (e) {
      console.error('❌ Error restoring session:', e);
    }
  }, []);

  const login = async (username: string, password: string) => {
    const passwordHash = await hashPassword(password);
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .eq('password_hash', passwordHash)
      .maybeSingle();

    if (error || !data) {
      return { success: false, error: 'Invalid credentials' };
    }

    const token = generateSessionToken();
    const session = {
      user: data,
      sessionToken: token,
      sessionExpiry: Date.now() + 3600000,
    };

    sessionStorage.setItem('smartleak_session', JSON.stringify(session));
    setUser(data);
    setSessionToken(token);

    return { success: true };
  };

  const signup = async (username: string, password: string, role: string) => {
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .maybeSingle();

    if (existing) {
      return { success: false, error: 'Username already exists' };
    }

    const passwordHash = await hashPassword(password);
    const { error } = await supabase
      .from('users')
      .insert({ username, password_hash: passwordHash, role });

    if (error) {
      return { success: false, error: 'Failed to create user' };
    }

    return { success: true };
  };

  const logout = () => {
    sessionStorage.removeItem('smartleak_session');
    setUser(null);
    setSessionToken(null);
  };

  const hasPermission = (action: string) => {
    if (!user) return false;

    const permissions: Record<string, string[]> = {
      admin: ['view', 'control', 'configure', 'manage_users'],
      technician: ['view', 'control', 'configure'],
      viewer: ['view'],
    };

    return permissions[user.role]?.includes(action) || false;
  };

  return (
    <AuthContext.Provider value={{ user, sessionToken, login, signup, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
