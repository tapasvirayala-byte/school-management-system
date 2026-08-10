import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest, setAuthToken, removeAuthToken, getAuthToken } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = getAuthToken();
      if (token) {
        try {
          const res = await apiRequest('/auth/me');
          if (res.user?.role === 'STUDENT') {
            removeAuthToken();
            setUser(null);
          } else {
            setUser(res.user);
          }
        } catch (err) {
          console.warn('Failed to verify token, clearing session:', err);
          removeAuthToken();
          setUser(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (credentials, password) => {
    let payload = {};
    if (typeof credentials === 'object') {
      payload = credentials;
    } else {
      payload = { email: credentials, password };
    }

    const res = await apiRequest('/auth/login', 'POST', payload);
    if (res.token) {
      setAuthToken(res.token);
    }
    setUser(res.user);
    setProfile(res.profile || null);
    return res;
  };

  const register = async (userData) => {
    const res = await apiRequest('/auth/register', 'POST', userData);
    if (res.token) {
      setAuthToken(res.token);
    }
    setUser(res.user);
    return res;
  };

  const logout = () => {
    removeAuthToken();
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
