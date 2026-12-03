import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function InfoBanner({ type = 'info', message, style }) {
  const { theme } = useTheme();
  if (!message) return null;

  const config = {
    error: {
      bg: theme.dangerBg,
      color: theme.danger,
      icon: 'alert-circle',
    },
    success: {
      bg: theme.successBg,
      color: theme.success,
      icon: 'checkmark-circle',
    },
    warning: {
      bg: theme.warningBg,
      color: theme.warning,
      icon: 'warning',
    },
    info: {
      bg: theme.surfaceAlt,
      color: theme.primary,
      icon: 'information-circle',
    },
  }[type] || {
    bg: theme.surfaceAlt,
    color: theme.primary,
    icon: 'information-circle',
  };

  return (
    <View style={[styles.banner, { backgroundColor: config.bg }, style]}>
      <Ionicons name={config.icon} size={20} color={config.color} />
      <Text style={[styles.text, { color: config.color }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    marginBottom: 14,
  },
  text: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '500',
    lineHeight: 19,
  },
});
