import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { clearAuth, getAuth, saveAuth } from '../utils/offlineSync';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const cached = getAuth();
  const [user, setUser] = useState(cached?.user || null);
  const [token, setToken] = useState(cached?.token || null);

  useEffect(() => {
    if (token && user) saveAuth({ token, user });
  }, [token, user]);

  const login = async (phone, password) => {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    });
    setToken(data.token);
    setUser(data.user);
    saveAuth(data);
    return data;
  };

  const logout = () => {
    clearAuth();
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, token, login, logout, isAuthed: Boolean(token && user) }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
