import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function LoadingOverlay({ visible, message = 'Processing...' }) {
  const { theme } = useTheme();
  const pulse = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    if (!visible) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.03,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.95,
          duration: 650,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.backdrop}>
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            transform: [{ scale: pulse }],
          },
        ]}
      >
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.message, { color: theme.text }]}>{message}</Text>
        <Text style={[styles.subtext, { color: theme.textMuted }]}>
          Please wait a moment
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99,
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 280,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    elevation: 6,
  },
  message: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 14,
    textAlign: 'center',
  },
  subtext: {
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
});
