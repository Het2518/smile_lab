/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setCsrfToken } from '../services/api.js';
import { adminApi } from '../services/endpoints.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    const isAdminRoute =
      typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
    const hasCsrfCookie =
      typeof document !== 'undefined' && document.cookie.includes('smile_csrf_token=');
    const hasSessionHint =
      typeof window !== 'undefined' && window.sessionStorage?.getItem('smile_has_session') === '1';

    if (!isAdminRoute && !hasCsrfCookie && !hasSessionHint) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await adminApi.me();
      setUser(data.user);
      if (data.csrfToken) setCsrfToken(data.csrfToken);
      try {
        window.sessionStorage?.setItem('smile_has_session', '1');
      } catch {
        // Ignore storage errors
      }
    } catch {
      setUser(null);
      setCsrfToken(null);
      try {
        window.sessionStorage?.removeItem('smile_has_session');
      } catch {
        // Ignore storage errors
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (credentials) => {
    const data = await adminApi.login(credentials);
    setUser(data.user);
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    try {
      window.sessionStorage?.setItem('smile_has_session', '1');
    } catch {
      // Ignore storage errors
    }
    return data.user;
  };

  const logout = async () => {
    try {
      await adminApi.logout();
    } finally {
      setUser(null);
      setCsrfToken(null);
      try {
        window.sessionStorage?.removeItem('smile_has_session');
      } catch {
        // Ignore storage errors
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
