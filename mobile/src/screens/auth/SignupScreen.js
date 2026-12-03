import React, { useState } from 'react';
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
import InfoBanner from '../../components/InfoBanner';
import LoadingOverlay from '../../components/LoadingOverlay';

const TARGET_ROLES = [
  'Software Engineer',
  'Mobile App Developer',
  'Full Stack Developer',
  'Data Analyst / ML Engineer',
];

export default function SignupScreen({ navigation }) {
  const { register } = useAuth();
  const { theme } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [collegeOrCompany, setCollegeOrCompany] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async () => {
    setError('');
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError('Please enter your name, valid email, and a password (min 6 characters).');
      return;
    }

    try {
      setLoading(true);
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        targetRole,
        collegeOrCompany: collegeOrCompany.trim(),
      });
    } catch (err) {
      setError(err.message || 'Sign up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <LoadingOverlay visible={loading} message="Creating your account..." />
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
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
            >
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.heroTitle}>Create Account</Text>
            <Text style={styles.heroSubtitle}>
              Start optimizing your resume for campus placements and tech roles.
            </Text>
          </LinearGradient>

          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <InfoBanner type="error" message={error} />

            <Text style={[styles.label, { color: theme.textSecondary }]}>Full Name</Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: theme.background, borderColor: theme.border },
              ]}
            >
              <Ionicons name="person-outline" size={19} color={theme.textMuted} />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Aarav Sharma"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text }]}
              />
            </View>

            <Text style={[styles.label, { color: theme.textSecondary }]}>Email Address</Text>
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
              Password (min 6 chars)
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
                placeholder="Create a password"
                placeholderTextColor={theme.textMuted}
                secureTextEntry
                style={[styles.input, { color: theme.text }]}
              />
            </View>

            <Text style={[styles.label, { color: theme.textSecondary }]}>
              College / Organization (Optional)
            </Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: theme.background, borderColor: theme.border },
              ]}
            >
              <Ionicons name="school-outline" size={19} color={theme.textMuted} />
              <TextInput
                value={collegeOrCompany}
                onChangeText={setCollegeOrCompany}
                placeholder="e.g. B.Tech CSE Student"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text }]}
              />
            </View>

            <Text style={[styles.label, { color: theme.textSecondary }]}>Target Role</Text>
            <View style={styles.roleWrap}>
              {TARGET_ROLES.map((role) => {
                const selected = role === targetRole;
                return (
                  <TouchableOpacity
                    key={role}
                    onPress={() => setTargetRole(role)}
                    style={[
                      styles.rolePill,
                      {
                        backgroundColor: selected
                          ? theme.primary
                          : theme.background,
                        borderColor: selected ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        { color: selected ? '#FFFFFF' : theme.textSecondary },
                      ]}
                    >
                      {role}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={handleSignup}
              activeOpacity={0.85}
              style={{ marginTop: 18 }}
            >
              <LinearGradient
                colors={theme.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>Create Account</Text>
                <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.loginRow}>
              <Text style={{ color: theme.textSecondary }}>
                Already have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={[styles.loginLink, { color: theme.primary }]}>Log In</Text>
              </TouchableOpacity>
            </View>
          </View>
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
    padding: 22,
    marginBottom: 18,
  },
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
  roleWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  rolePill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  roleText: { fontSize: 12.5, fontWeight: '600' },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  loginLink: { fontWeight: '700' },
});
