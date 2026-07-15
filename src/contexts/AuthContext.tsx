import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile, UserRole } from '../types';

const isSupabaseConfigured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
const isMern = import.meta.env.VITE_USE_MERN === 'true';
const API_BASE = (import.meta.env.VITE_API_URL as string) || 'http://localhost:5000';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, role: UserRole, phone: string, address: string, officeId?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null; profile?: Profile | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    if (isMern) {
      const token = localStorage.getItem('mern_token');
      if (!token) {
        setLoading(false);
        return () => {};
      }

      // fetch profile
      fetch(`${API_BASE}/api/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((data) => {
          if (data && !data.error) {
            setProfile(data);
            setUser({} as User);
            setSession({} as Session);
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));

      return () => {};
    }

    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchProfile(session.user.id);
        } else {
          setLoading(false);
        }
      });

      // Listen for auth changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        console.log('Auth state changed:', event);
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          (async () => {
            await fetchProfile(session.user.id);
          })();
        } else {
          setProfile(null);
          setLoading(false);
        }
      });

      return () => subscription.unsubscribe();
    }

    // Fallback local dev auth (when Supabase not configured)
    const devSession = localStorage.getItem('dev_session');
    const devProfile = localStorage.getItem('dev_profile');
    if (devSession) {
      try {
        const s = JSON.parse(devSession);
        setSession(s as Session);
        setUser(s.user as User);
        if (devProfile) setProfile(JSON.parse(devProfile) as Profile);
      } catch {
        // ignore
      }
    }
    setLoading(false);
    // return noop unsubscribe
    return () => {};
  }, []);

  async function fetchProfile(userId: string): Promise<Profile | null> {
    try {
      if (isMern) {
        const token = localStorage.getItem('mern_token');
        if (!token) {
          setProfile(null);
          return null;
        }
        const res = await fetch(`${API_BASE}/api/profile`, { headers: { Authorization: `Bearer ${token}` } });
        const data = await res.json();
        if (!data.error) {
          const profileData = data as Profile;
          setProfile(profileData);
          return profileData;
        }
        setProfile(null);
        return null;
      }

      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (error) {
          console.error('Error fetching profile:', error);
          if ((error as any).code === 'PGRST116') {
            console.log('Profile not found, user needs to complete registration');
          }
          setProfile(null);
          return null;
        }

        if (data) {
          const profileData = data as Profile;
          setProfile(profileData);
          return profileData;
        }
        setProfile(null);
        return null;
      }

      const devProfile = localStorage.getItem('dev_profile');
      if (devProfile) {
        const profileData = JSON.parse(devProfile) as Profile;
        setProfile(profileData);
        return profileData;
      }
      setProfile(null);
      return null;
    } catch (err) {
      console.error('Profile fetch error:', err);
      setProfile(null);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function signUp(email: string, password: string, fullName: string, role: UserRole, phone: string, address: string, officeId?: string) {
    try {
      setLoading(true);
      if (isMern) {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, fullName, role, phone, address, officeId }),
        });
        const data = await res.json();
        if (data.error) {
          setLoading(false);
          return { error: new Error(data.error) };
        }
        if (data.token) {
          localStorage.setItem('mern_token', data.token);
          setProfile(data.profile as Profile);
          setUser({} as User);
          setSession({} as Session);
        }
        setLoading(false);
        return { error: null };
      }

      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              role: role,
            }
          }
        });

        if (error) {
          setLoading(false);
          return { error };
        }

        if (data.user) {
          if (data.session) {
            setSession(data.session);
            setUser(data.user);
            await new Promise(resolve => setTimeout(resolve, 1000));
            await fetchProfile(data.user.id);
          } else {
            setLoading(false);
            return { error: new Error('Please check your email to confirm your account') as Error };
          }
        }

        setLoading(false);
        return { error: null };
      }

      // Dev fallback: store a simple user/profile locally
      const devUser = { id: 'dev-' + Date.now(), email } as any;
      const devProfile = { id: devUser.id, full_name: fullName, role, email, phone, address, is_active: true } as Profile;
      localStorage.setItem('dev_user', JSON.stringify({ email, password, id: devUser.id }));
      localStorage.setItem('dev_profile', JSON.stringify(devProfile));
      localStorage.setItem('dev_session', JSON.stringify({ user: devUser }));
      setUser(devUser);
      setProfile(devProfile);
      setSession({} as Session);
      setLoading(false);
      return { error: null };
    } catch (err) {
      setLoading(false);
      return { error: err as Error };
    }
  }

  async function signIn(email: string, password: string) {
    try {
      setLoading(true);
      if (isMern) {
        try {
          const res = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });

          if (!res.ok) {
            const errBody = await res.json().catch(() => ({ error: res.statusText }));
            setLoading(false);
            return { error: new Error(errBody.error || res.statusText) };
          }

          const data = await res.json();
          if (data.error) {
            setLoading(false);
            return { error: new Error(data.error) };
          }

          if (data.token) {
            localStorage.setItem('mern_token', data.token);
            const profileData = data.profile as Profile;
            setProfile(profileData);
            setUser({} as User);
            setSession({} as Session);
            setLoading(false);
            return { error: null, profile: profileData };
          }

          setLoading(false);
          return { error: null };
        } catch (err) {
          console.error('Login request failed', err);
          setLoading(false);
          return { error: err as Error };
        }
      }

      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setLoading(false);
          return { error };
        }

        let profileData: Profile | null = null;
        if (data.user) {
          setSession(data.session);
          setUser(data.user);
          profileData = await fetchProfile(data.user.id);
        }

        return { error: null, profile: profileData ?? null };
      }

      // Dev fallback sign-in
      const dev = localStorage.getItem('dev_user');
      if (!dev) {
        setLoading(false);
        return { error: new Error('No local dev user. Please register first.') };
      }
      const parsed = JSON.parse(dev);
      if (parsed.email !== email || parsed.password !== password) {
        setLoading(false);
        return { error: new Error('Invalid credentials') };
      }

      const devUser = { id: parsed.id, email } as any;
      const devProfile = localStorage.getItem('dev_profile') ? (JSON.parse(localStorage.getItem('dev_profile')!) as Profile) : null;
      setUser(devUser);
      setProfile(devProfile ?? null);
      localStorage.setItem('dev_session', JSON.stringify({ user: devUser }));
      setSession({} as Session);
      setLoading(false);
      return { error: null, profile: devProfile ?? null };
    } catch (err) {
      setLoading(false);
      return { error: err as Error };
    }
  }

  async function signOut() {
    try {
      if (isSupabaseConfigured) {
        await supabase.auth.signOut();
      } else if (isMern) {
        localStorage.removeItem('mern_token');
      } else {
        localStorage.removeItem('dev_session');
      }
      setUser(null);
      setProfile(null);
      setSession(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }

  return (
    <AuthContext.Provider value={{ user, profile, session, loading, signUp, signIn, signOut }}>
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
