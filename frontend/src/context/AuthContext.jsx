import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  loginRequest,
  logoutRequest,
  refreshSessionRequest,
} from '../services/auth.api.js';
import { getCookieValue, setAccessToken } from '../services/axiosInstance.js';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    const hydrateSession = async () => {
      if (!getCookieValue('jms_csrf_token')) {
        if (active) setIsInitializing(false);
        return;
      }

      try {
        const res = await refreshSessionRequest();
        if (!active) return;
        setAccessToken(res.data?.accessToken || null);
        setUser(res.data?.user || null);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setIsInitializing(false);
      }
    };

    hydrateSession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const res = await loginRequest(credentials);
    const token = res.data?.accessToken;
    const authenticatedUser = res.data?.user;
    setAccessToken(token);
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      logout,
      clearSession,
    }),
    [user, isInitializing, login, logout, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
