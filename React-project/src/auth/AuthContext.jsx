/**
 * Holds the logged-in user for the whole app.
 *   const { user, login, logout } = useAuth();
 *   user.role is 'admin', 'trainer' or 'lead'.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import { tokenStorage } from '../api/http';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(tokenStorage.get()));

  const logout = useCallback(() => {
    tokenStorage.clear();
    localStorage.removeItem('ai_trainer_remembered_login');
    setUser(null);
  }, []);

  // Restore the session after a page reload
  useEffect(() => {
    if (!tokenStorage.get()) return;
    authApi
      .me()
      .then(setUser)
      .catch(logout)
      .finally(() => setChecking(false));
  }, [logout]);

  // http.js fires this when the token is rejected
  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const login = useCallback(async (kind, credentials) => {
    const request = { admin: authApi.loginAdmin, trainer: authApi.loginTrainer, lead: authApi.loginLead }[kind];
    const { token, user: loggedInUser } = await request(credentials);
    tokenStorage.set(token);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const value = useMemo(() => ({ user, checking, login, logout }), [user, checking, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
