import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getAuthStatus, getCurrentUser, logoutUser } from '../lib/authApi.js';
import { setStoredToken } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authStatus, setAuthStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    try {
      const status = await getAuthStatus();
      setAuthStatus(status);
      if (status?.resolverConfigured) {
        try {
          const current = await getCurrentUser();
          setUser(current);
        } catch (err) {
          if (err?.status === 401) setStoredToken(null);
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch {
      setAuthStatus(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  }, []);

  const value = {
    user,
    setUser,
    authStatus,
    loading,
    refreshAuth,
    logout,
    authConfigured: Boolean(authStatus?.resolverConfigured),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
