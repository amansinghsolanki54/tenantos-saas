import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [activeTenant, setActiveTenant] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalSearch, setGlobalSearch] = useState('');

  const persistSession = ({ token, user: u, activeTenant: t, workspaces: ws }) => {
    if (token) localStorage.setItem('tenantos_token', token);
    if (t?.tenantId) localStorage.setItem('tenantos_active_tenant', t.tenantId);
    setUser(u);
    setActiveTenant(t);
    setWorkspaces(ws || []);
  };

  const clearSession = () => {
    localStorage.removeItem('tenantos_token');
    localStorage.removeItem('tenantos_active_tenant');
    setUser(null);
    setActiveTenant(null);
    setWorkspaces([]);
  };

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('tenantos_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      persistSession(data);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const signin = async (credentials) => {
    const { data } = await api.post('/auth/signin', credentials);
    persistSession(data);
    return data;
  };

  const signup = async (payload) => {
    const { data } = await api.post('/auth/signup', payload);
    persistSession(data);
    return data;
  };

  const signout = async () => {
    try {
      await api.post('/auth/signout');
    } finally {
      clearSession();
    }
  };

  const switchWorkspace = async (targetTenantId) => {
    const { data } = await api.post('/auth/switch-workspace', { targetTenantId });
    persistSession(data);
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, activeTenant, workspaces, loading, globalSearch, setGlobalSearch, signin, signup, signout, switchWorkspace, refreshAuth: fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
