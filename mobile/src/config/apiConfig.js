import { Platform } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL_STORAGE_KEY = 'smart_resume_api_url';

export function getDefaultApiBaseUrl() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    '';

  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:5000/api`;
    }
  }

  if (Platform.OS === 'android') {
    // Default Android Emulator loopback to host machine
    return 'http://10.0.2.2:5000/api';
  }

  return 'http://localhost:5000/api';
}

let cachedApiBaseUrl = null;

export async function getApiBaseUrl() {
  if (cachedApiBaseUrl) return cachedApiBaseUrl;
  try {
    const saved = await AsyncStorage.getItem(API_URL_STORAGE_KEY);
    if (saved && saved.trim()) {
      cachedApiBaseUrl = saved.trim().replace(/\/+$/, '');
      return cachedApiBaseUrl;
    }
  } catch {
    // Fall back to auto-detected URL
  }
  cachedApiBaseUrl = getDefaultApiBaseUrl();
  return cachedApiBaseUrl;
}

export async function setCustomApiBaseUrl(url) {
  const cleaned = String(url || '').trim().replace(/\/+$/, '');
  if (!cleaned) {
    cachedApiBaseUrl = getDefaultApiBaseUrl();
    await AsyncStorage.removeItem(API_URL_STORAGE_KEY);
    return cachedApiBaseUrl;
  }
  cachedApiBaseUrl = cleaned;
  await AsyncStorage.setItem(API_URL_STORAGE_KEY, cleaned);
  return cleaned;
}
