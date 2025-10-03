'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem('token') || '';
    setToken(t);
    if (t) fetchMe(t);
  }, []);

  async function fetchMe(t) {
    try {
      const res = await fetch('/api/auth/me', { headers: { Authorization: 'Bearer ' + t } });
      if (!res.ok) {
        setUser(null);
        setToken('');
        localStorage.removeItem('token');
        return;
      }
      const data = await res.json();
      setUser(data.user);
    } catch (e) {
      setUser(null);
    }
  }

  function saveToken(t) {
    localStorage.setItem('token', t);
    setToken(t);
    fetchMe(t);
  }

  function logout() {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    if (typeof window !== 'undefined') window.location.href = '/login';
  }

  return <AuthContext.Provider value={{ token, user, saveToken, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext);
}
