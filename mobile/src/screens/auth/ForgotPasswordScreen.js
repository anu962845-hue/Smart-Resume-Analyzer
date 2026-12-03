import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { authApi } from '../../services/api';
import InfoBanner from '../../components/InfoBanner';
import LoadingOverlay from '../../components/LoadingOverlay';

export default function ForgotPasswordScreen({ navigation }) {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleVerifyEmail = async () => {
    setError('');
    setSuccess('');
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    try {
      setLoading(true);
      const res = await authApi.forgotPassword({ email: email.trim() });
      setVerifiedEmail(true);
      setSuccess(res.message);
    } catch (err) {
      setError(err.message || 'Could not verify email.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError('');
    setSuccess('');
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    try {
      setLoading(true);
      const res = await authApi.forgotPassword({
        email: email.trim(),
        newPassword,
      });
      setSuccess(res.message);
      setTimeout(() => {
        navigation.navigate('Login');
      }, 1200);
    } catch (err) {
      setError(err.message || 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <LoadingOverlay visible={loading} message="Updating password..." />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <LinearGradient
          colors={theme.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.heroTitle}>Reset Password</Text>
          <Text style={styles.heroSubtitle}>
            Verify your account email and choose a new password.
          </Text>
        </LinearGradient>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <InfoBanner type="error" message={error} />
          <InfoBanner type="success" message={success} />

          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Registered Email
          </Text>
          <View
            style={[
              styles.inputWrap,
              { backgroundColor: theme.background, borderColor: theme.border },
            ]}
          >
            <Ionicons name="mail-outline" size={19} color={theme.textMuted} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              editable={!verifiedEmail}
              placeholder="you@example.com"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[styles.input, { color: theme.text }]}
            />
          </View>

          {verifiedEmail ? (
            <>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                New Password (min 6 characters)
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: theme.background, borderColor: theme.border },
                ]}
              >
                <Ionicons name="lock-closed-outline" size={19} color={theme.textMuted} />
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Enter new password"
                  placeholderTextColor={theme.textMuted}
                  secureTextEntry
                  style={[styles.input, { color: theme.text }]}
                />
              </View>
            </>
          ) : null}

          <TouchableOpacity
            onPress={verifiedEmail ? handleResetPassword : handleVerifyEmail}
            style={{ marginTop: 20 }}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={theme.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>
                {verifiedEmail ? 'Save New Password' : 'Verify Email'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: { padding: 20 },
  heroCard: { borderRadius: 24, padding: 22, marginBottom: 18 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: { fontSize: 25, fontWeight: '800', color: '#FFFFFF' },
  heroSubtitle: { fontSize: 14, color: '#E0E7FF', marginTop: 6, lineHeight: 20 },
  card: { borderRadius: 22, padding: 20, borderWidth: 1 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 10 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 50,
  },
  input: { flex: 1, fontSize: 15 },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
