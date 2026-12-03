import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getApiBaseUrl, setCustomApiBaseUrl } from '../../config/apiConfig';
import InfoBanner from '../../components/InfoBanner';
import LoadingOverlay from '../../components/LoadingOverlay';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { theme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const [showServerBox, setShowServerBox] = useState(false);
  const [serverUrl, setServerUrl] = useState('');

  useEffect(() => {
    getApiBaseUrl().then(setServerUrl).catch(() => {});
  }, []);

  const handleLogin = async () => {
    setError('');
    setInfo('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    try {
      setLoading(true);
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleOptional = () => {
    setError('');
    setInfo(
      'Google OAuth is optional. Configure Google Client IDs in Expo AuthSession + backend verification to enable one-tap Google Sign-In, or use Email & Password above.'
    );
  };

  const handleSaveServerUrl = async () => {
    const saved = await setCustomApiBaseUrl(serverUrl);
    setServerUrl(saved);
    setShowServerBox(false);
    setInfo(`Backend server URL updated to: ${saved}`);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <LoadingOverlay visible={loading} message="Signing you in..." />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient
            colors={theme.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroIcon}>
              <Ionicons name="document-text" size={30} color="#2563EB" />
            </View>
            <Text style={styles.heroTitle}>Welcome Back</Text>
            <Text style={styles.heroSubtitle}>
              Sign in to analyze resumes, check ATS scores, and match job descriptions.
            </Text>
          </LinearGradient>

          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <InfoBanner type="error" message={error} />
            <InfoBanner type="info" message={info} />

            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Email Address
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
                placeholder="you@example.com"
                placeholderTextColor={theme.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.input, { color: theme.text }]}
              />
            </View>

            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Password
            </Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: theme.background, borderColor: theme.border },
              ]}
            >
              <Ionicons name="lock-closed-outline" size={19} color={theme.textMuted} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor={theme.textMuted}
                secureTextEntry={!showPassword}
                style={[styles.input, { color: theme.text }]}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.textMuted}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate('ForgotPassword')}
              style={styles.forgotBtn}
            >
              <Text style={[styles.forgotText, { color: theme.primary }]}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleLogin} activeOpacity={0.85}>
              <LinearGradient
                colors={theme.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>Log In</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
              <Text style={[styles.dividerText, { color: theme.textMuted }]}>OR</Text>
              <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
            </View>

            <TouchableOpacity
              onPress={handleGoogleOptional}
              style={[
                styles.googleBtn,
                { backgroundColor: theme.background, borderColor: theme.border },
              ]}
            >
              <Ionicons name="logo-google" size={18} color="#DB4437" />
              <Text style={[styles.googleBtnText, { color: theme.text }]}>
                Continue with Google (Optional)
              </Text>
            </TouchableOpacity>

            <View style={styles.signupRow}>
              <Text style={{ color: theme.textSecondary }}>
                Don't have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={[styles.signupLink, { color: theme.accent }]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => setShowServerBox(!showServerBox)}
            style={styles.serverToggle}
          >
            <Ionicons name="server-outline" size={15} color={theme.textMuted} />
            <Text style={[styles.serverToggleText, { color: theme.textMuted }]}>
              {showServerBox ? 'Hide Backend Server URL' : 'Configure Backend Server URL'}
            </Text>
          </TouchableOpacity>

          {showServerBox ? (
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border, marginTop: 8 },
              ]}
            >
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                API Base URL (e.g. http://192.168.x.x:5000/api)
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: theme.background, borderColor: theme.border },
                ]}
              >
                <TextInput
                  value={serverUrl}
                  onChangeText={setServerUrl}
                  autoCapitalize="none"
                  placeholder="http://192.168.1.10:5000/api"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text }]}
                />
              </View>
              <TouchableOpacity
                onPress={handleSaveServerUrl}
                style={[styles.saveUrlBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={styles.saveUrlText}>Save Server URL</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  heroCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 18,
  },
  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#E0E7FF',
    marginTop: 6,
    lineHeight: 20,
  },
  card: {
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 8,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: 10,
    marginBottom: 18,
  },
  forgotText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  googleBtn: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleBtnText: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  signupLink: {
    fontWeight: '700',
  },
  serverToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    padding: 8,
  },
  serverToggleText: {
    fontSize: 13,
    fontWeight: '500',
  },
  saveUrlBtn: {
    marginTop: 12,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveUrlText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
