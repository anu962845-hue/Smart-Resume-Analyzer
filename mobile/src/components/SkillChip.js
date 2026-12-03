import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function SkillChip({ label, variant = 'primary' }) {
  const { theme } = useTheme();

  const palette = {
    primary: {
      bg: theme.surfaceAlt,
      text: theme.primary,
      border: theme.primary + '33',
      icon: 'checkmark-circle',
    },
    success: {
      bg: theme.successBg,
      text: theme.success,
      border: theme.success + '44',
      icon: 'checkmark-circle',
    },
    danger: {
      bg: theme.dangerBg,
      text: theme.danger,
      border: theme.danger + '44',
      icon: 'close-circle',
    },
    accent: {
      bg: theme.accentLight,
      text: theme.accent,
      border: theme.accent + '44',
      icon: 'sparkles',
    },
  }[variant] || {
    bg: theme.surfaceAlt,
    text: theme.primary,
    border: theme.border,
    icon: 'ellipse',
  };

  return (
    <View
      style={[
        styles.chip,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <Ionicons name={palette.icon} size={14} color={palette.text} />
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  text: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
