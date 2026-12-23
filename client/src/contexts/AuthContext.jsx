import { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import api, { API_BASE_URL } from '../lib/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const sessionVersionRef = useRef(0);

  const isAuthenticated = !!user;

  // Restore backend session on mount
  useEffect(() => {
    const currentVersion = sessionVersionRef.current;

    const restoreSession = async () => {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        if (sessionVersionRef.current === currentVersion) {
          setLoading(false);
        }
        return;
      }
      try {
        const res = await api.get('/api/auth/me', {
          headers: { Authorization: `Bearer ${storedToken}` },
        });
        if (sessionVersionRef.current !== currentVersion || localStorage.getItem('token') !== storedToken) {
          return;
        }
        setUser(res.data);
        setToken(storedToken);
      } catch (err) {
        if (sessionVersionRef.current !== currentVersion || localStorage.getItem('token') !== storedToken) {
          return;
        }
        // Only clear stored token when the server explicitly rejects it as invalid/expired.
        // Keep it across transient cold-start/network/503 errors.
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          setToken(null);
        }
        setUser(null);
      } finally {
        if (sessionVersionRef.current === currentVersion) {
          setLoading(false);
        }
      }
    };
    restoreSession();
  }, []);

  const login = async (email, password) => {
    sessionVersionRef.current += 1;
    const res = await api.post('/api/auth/login', { email: email.trim(), password });
    const { token: newToken, ...userData } = res.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
    setLoading(false);
    return userData;
  };

  const register = async (name, email, password) => {
    sessionVersionRef.current += 1;
    const res = await api.post('/api/auth/register', { name: name.trim(), email: email.trim(), password });
    const { token: newToken, ...userData } = res.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
    setLoading(false);
    return userData;
  };

  const logout = async () => {
    sessionVersionRef.current += 1;
    try {
      await api.post('/api/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      setLoading(false);
    }
  };

  const googleLogin = () => {
    const currentOrigin = window.location.origin;
    window.location.href = `${API_BASE_URL}/api/auth/google?origin=${encodeURIComponent(currentOrigin)}`;
  };

  const loginWithToken = useCallback(async (newToken) => {
    const version = (sessionVersionRef.current += 1);
    const res = await api.get('/api/auth/me', {
      headers: { Authorization: `Bearer ${newToken}` },
    });
    if (sessionVersionRef.current !== version) {
      return res.data;
    }
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(res.data);
    setLoading(false);
    return res.data;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        googleLogin,
        loginWithToken,
      }}
    >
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
