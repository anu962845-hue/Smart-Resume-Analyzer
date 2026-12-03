import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DARK_THEME, LIGHT_THEME } from '../constants/theme';

const THEME_STORAGE_KEY = 'smart_resume_theme_mode';

const ThemeContext = createContext({
  isDark: false,
  theme: LIGHT_THEME,
  toggleTheme: () => {},
  setDarkMode: () => {},
});

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((value) => {
        if (value === 'dark') setIsDark(true);
      })
      .catch(() => {});
  }, []);

  const setDarkMode = async (darkValue) => {
    const next = Boolean(darkValue);
    setIsDark(next);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  };

  const toggleTheme = () => setDarkMode(!isDark);

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        theme: isDark ? DARK_THEME : LIGHT_THEME,
        toggleTheme,
        setDarkMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
