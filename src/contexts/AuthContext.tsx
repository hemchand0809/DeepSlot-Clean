import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import type { Profile } from '../types';

const API_BASE =
  (import.meta.env.VITE_API_URL as string) || 'http://localhost:5000';

interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  session: any | null;
  loading: boolean;

  signUp: (
    email: string,
    password: string,
    fullName: string,
    phone: string,
    address: string
  ) => Promise<{ error: Error | null }>;

  signIn: (
    email: string,
    password: string
  ) => Promise<{
    error: Error | null;
    profile?: Profile | null;
  }>;

  staffSignIn: (
    staffId: string,
    password: string
  ) => Promise<{
    error: Error | null;
    profile?: Profile | null;
  }>;

  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  /*
   * Check existing JWT when application starts
   */
  useEffect(() => {
    const token = localStorage.getItem('mern_token');

    if (!token) {
      setLoading(false);
      return;
    }

    fetchProfile(token);
  }, []);

  /*
   * Fetch logged-in user's profile
   */
  async function fetchProfile(token: string) {
    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        localStorage.removeItem('mern_token');
        setUser(null);
        setProfile(null);
        setSession(null);
        setLoading(false);
        return;
      }

      setProfile(data);

      setUser({
        id: data.id,
        email: data.email,
      });

      setSession({
        access_token: token,
      });

      setLoading(false);
    } catch (error) {
      console.error('Profile fetch failed:', error);

      localStorage.removeItem('mern_token');

      setUser(null);
      setProfile(null);
      setSession(null);

      setLoading(false);
    }
  }

  /*
   * CITIZEN REGISTRATION
   */
  async function signUp(
    email: string,
    password: string,
    fullName: string,
    phone: string,
    address: string
  ) {
    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          fullName,
          phone,
          address,

          // IMPORTANT:
          // Every self-registered account is a citizen.
          role: 'citizen',
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        setLoading(false);

        return {
          error: new Error(
            data.error || 'Unable to create account'
          ),
        };
      }

      if (data.token) {
        localStorage.setItem('mern_token', data.token);

        setProfile(data.profile || null);

        setUser({
          id: data.profile?.id,
          email: data.profile?.email || email,
        });

        setSession({
          access_token: data.token,
        });
      }

      setLoading(false);

      return {
        error: null,
      };
    } catch (error) {
      console.error('Registration failed:', error);

      setLoading(false);

      return {
        error: error as Error,
      };
    }
  }

  /*
   * CITIZEN LOGIN
   */
  async function signIn(email: string, password: string) {
    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        setLoading(false);

        return {
          error: new Error(
            data.error || 'Invalid email or password'
          ),
        };
      }

      if (!data.token || !data.profile) {
        setLoading(false);

        return {
          error: new Error('Invalid response from server'),
        };
      }

      /*
       * Only allow citizen through normal login
       */
      if (data.profile.role !== 'citizen') {
        setLoading(false);

        return {
          error: new Error(
            'This login is only for citizens. Staff members must use Staff Login.'
          ),
        };
      }

      localStorage.setItem('mern_token', data.token);

      setProfile(data.profile);

      setUser({
        id: data.profile.id,
        email: data.profile.email || email,
      });

      setSession({
        access_token: data.token,
      });

      setLoading(false);

      return {
        error: null,
        profile: data.profile,
      };
    } catch (error) {
      console.error('Citizen login failed:', error);

      setLoading(false);

      return {
        error: error as Error,
      };
    }
  }

  /*
   * OFFICER / STAFF LOGIN
   */
  async function staffSignIn(
    staffId: string,
    password: string
  ) {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE}/api/auth/staff-login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            staffId,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.error) {
        setLoading(false);

        return {
          error: new Error(
            data.error || 'Invalid Staff ID or password'
          ),
        };
      }

      if (!data.token || !data.profile) {
        setLoading(false);

        return {
          error: new Error('Invalid response from server'),
        };
      }

      /*
       * Staff login must be officer
       */
      if (data.profile.role !== 'officer') {
        setLoading(false);

        return {
          error: new Error(
            'This account is not authorized for staff login.'
          ),
        };
      }

      localStorage.setItem('mern_token', data.token);

      setProfile(data.profile);

      setUser({
        id: data.profile.id,
        email: data.profile.email,
      });

      setSession({
        access_token: data.token,
      });

      setLoading(false);

      return {
        error: null,
        profile: data.profile,
      };
    } catch (error) {
      console.error('Staff login failed:', error);

      setLoading(false);

      return {
        error: error as Error,
      };
    }
  }

  /*
   * LOGOUT
   */
  async function signOut() {
    try {
      localStorage.removeItem('mern_token');

      setUser(null);
      setProfile(null);
      setSession(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        signUp,
        signIn,
        staffSignIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
}