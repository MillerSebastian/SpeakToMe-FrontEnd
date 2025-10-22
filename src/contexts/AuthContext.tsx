import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Profile, Role } from '../types';

interface AuthContextType {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // No backend auth. Start unauthenticated.
    const bootstrap = async () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('auth_user');
      if (!token || !storedUser) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/verify-token`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          localStorage.removeItem('token');
          localStorage.removeItem('auth_user');
          setLoading(false);
          return;
        }
        const parsed = JSON.parse(storedUser);
        setUser({ id: String(parsed.id ?? parsed.userId ?? 'user'), email: String(parsed.email ?? '') });
        const now = new Date().toISOString();
        const roleId = Number(parsed.role_id ?? parsed.roleId ?? 3);
        const roleMap: Record<number, Role> = { 1: 'admin', 2: 'psychologist', 3: 'student' };
        setProfile({
          id: String(parsed.id ?? parsed.userId ?? 'user'),
          role: roleMap[roleId] ?? 'student',
          full_name: String(
            (parsed.first_name && parsed.last_name
              ? `${parsed.first_name} ${parsed.last_name}`
              : (parsed.full_name ?? parsed.name)) || parsed.email?.split('@')[0] || 'Usuario'
          ),
          avatar_url: '',
          bio: '',
          specialization: '',
          phone: '',
          created_at: now,
          updated_at: now,
        });
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('auth_user');
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const signIn = async (email: string, password: string) => {
    const normEmail = String(email).trim().toLowerCase();
    const normPassword = String(password).trim();
    const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: normEmail, password: normPassword }),
    });
    if (!res.ok) {
      // Try to surface backend error message for easier debugging (e.g., "Usuario no encontrado" o "Contraseña incorrecta")
      try {
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const errJson: any = await res.json();
          const msg = errJson.message || errJson.error || errJson.msg || `Error de autenticación (HTTP ${res.status})`;
          throw new Error(String(msg));
        }
        const text = await res.text();
        throw new Error(text || `Error de autenticación (HTTP ${res.status})`);
      } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error(`Error de autenticación (HTTP ${res.status})`);
      }
    }
    const data = await res.json();
    const tokens = data?.data?.tokens ?? {};
    const token: string = tokens.accessToken ?? data.token ?? data.access_token ?? data.accessToken;
    const refreshToken: string | undefined = tokens.refreshToken;
    const u = data?.data?.user ?? data.user ?? data.data ?? {};
    if (!token) throw new Error('Token no recibido');
    localStorage.setItem('token', token);
    if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
    localStorage.setItem('auth_user', JSON.stringify(u));
    setUser({ id: String(u.id ?? u.userId ?? 'user'), email: String(u.email ?? normEmail) });
    const now = new Date().toISOString();
    const roleId = Number(u.role_id ?? u.roleId ?? 3);
    const roleMap: Record<number, Role> = { 1: 'admin', 2: 'psychologist', 3: 'student' };
    setProfile({
      id: String(u.id ?? u.userId ?? 'user'),
      role: roleMap[roleId] ?? 'student',
      full_name: String(
        (u.first_name && u.last_name
          ? `${u.first_name} ${u.last_name}`
          : (u.full_name ?? u.name)) || normEmail.split('@')[0] || 'Usuario'
      ),
      avatar_url: '',
      bio: '',
      specialization: '',
      phone: '',
      created_at: now,
      updated_at: now,
    });
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    const first_name = parts[0] ?? '';
    const last_name = parts.slice(1).join(' ') || first_name; // evitar vacío para validaciones backend
    const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email, password, first_name, last_name, role_id: 3 }),
    });
    if (!res.ok) {
      const msg = await res.text();
      throw new Error(msg || 'No se pudo crear la cuenta');
    }
    const data = await res.json();
    const tokens = data?.data?.tokens ?? {};
    const token: string | undefined = tokens.accessToken ?? data.token ?? data.access_token ?? data.accessToken;
    const refreshToken: string | undefined = tokens.refreshToken;
    const u = data?.data?.user ?? data.user ?? data.data ?? { email, first_name, last_name, role_id: 3 };
    if (token) localStorage.setItem('token', token);
    if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
    localStorage.setItem('auth_user', JSON.stringify(u));
    setUser({ id: String(u.id ?? u.userId ?? 'user'), email: String(u.email ?? email) });
    const now = new Date().toISOString();
    const roleId = Number(u.role_id ?? u.roleId ?? 3);
    const roleMap: Record<number, Role> = { 1: 'admin', 2: 'psychologist', 3: 'student' };
    setProfile({
      id: String(u.id ?? u.userId ?? 'user'),
      role: roleMap[roleId] ?? 'student',
      full_name: fullName || String(((u.full_name ?? `${first_name} ${last_name}`) || email.split('@')[0] || 'Usuario')),
      avatar_url: '',
      bio: '',
      specialization: '',
      phone: '',
      created_at: now,
      updated_at: now,
    });
  };

  const signOut = async () => {
    try {
      const token = localStorage.getItem('token');
      const api = `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}`;
      if (token) {
        await fetch(`${api}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        }).catch(() => {});
      }
    } finally {
      setUser(null);
      setProfile(null);
      localStorage.removeItem('token');
      localStorage.removeItem('auth_user');
      localStorage.removeItem('refresh_token');
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut }}>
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

