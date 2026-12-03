import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../services/api';
import { useTheme } from './ThemeContext';

const TOKEN_KEY = 'smart_resume_auth_token';
const USER_KEY = 'smart_resume_auth_user';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { setDarkMode } = useTheme();
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      try {
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
        ]);
        if (savedToken && savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setToken(savedToken);
          setUser(parsedUser);
          if (typeof parsedUser.darkMode === 'boolean') {
            setDarkMode(parsedUser.darkMode);
          }
          // Refresh profile silently in background if server is reachable
          authApi
            .getProfile(savedToken)
            .then((res) => {
              if (res?.user) {
                setUser(res.user);
                AsyncStorage.setItem(USER_KEY, JSON.stringify(res.user)).catch(() => {});
              }
            })
            .catch(() => {});
        }
      } catch {
        // Ignore corrupted storage
      } finally {
        setIsRestoring(false);
      }
    }
    restoreSession();
  }, []);

  const persistSession = async (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    await AsyncStorage.setItem(TOKEN_KEY, nextToken);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    if (typeof nextUser?.darkMode === 'boolean') {
      setDarkMode(nextUser.darkMode);
    }
  };

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    await persistSession(res.token, res.user);
    return res.user;
  };

  const register = async ({ name, email, password, targetRole, collegeOrCompany }) => {
    const res = await authApi.register({
      name,
      email,
      password,
      targetRole,
      collegeOrCompany,
    });
    await persistSession(res.token, res.user);
    return res.user;
  };

  const updateProfile = async (updates) => {
    const res = await authApi.updateProfile(token, updates);
    setUser(res.user);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.user));
    return res.user;
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && user),
        isRestoring,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
