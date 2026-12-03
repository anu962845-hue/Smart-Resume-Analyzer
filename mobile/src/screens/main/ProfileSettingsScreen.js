import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getApiBaseUrl, setCustomApiBaseUrl } from '../../config/apiConfig';
import GradientHeader from '../../components/GradientHeader';
import InfoBanner from '../../components/InfoBanner';

const ROLE_OPTIONS = [
  'Software Engineer',
  'Mobile App Developer',
  'Full Stack Developer',
  'Data Analyst / ML Engineer',
];

export default function ProfileSettingsScreen() {
  const { user, updateProfile, logout } = useAuth();
  const { theme, isDark, setDarkMode } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [targetRole, setTargetRole] = useState(
    user?.targetRole || 'Software Engineer'
  );
  const [collegeOrCompany, setCollegeOrCompany] = useState(
    user?.collegeOrCompany || ''
  );
  const [serverUrl, setServerUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setTargetRole(user?.targetRole || 'Software Engineer');
    setCollegeOrCompany(user?.collegeOrCompany || '');
    getApiBaseUrl().then(setServerUrl).catch(() => {});
  }, [user]);

  const handleToggleDark = async (nextValue) => {
    setDarkMode(nextValue);
    try {
      await updateProfile({ darkMode: nextValue });
    } catch {
      // Theme still persists locally even if offline
    }
  };

  const handleSaveProfile = async () => {
    setError('');
    setSuccess('');
    if (!name.trim()) {
      setError('Name cannot be empty.');
      return;
    }

    try {
      setSaving(true);
      await updateProfile({
        name: name.trim(),
        targetRole,
        collegeOrCompany: collegeOrCompany.trim(),
        darkMode: isDark,
      });
      await setCustomApiBaseUrl(serverUrl);
      setSuccess('Profile and settings saved successfully.');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <GradientHeader
          title={user?.name || 'User Profile'}
          subtitle={user?.email || ''}
        />

        <InfoBanner type="error" message={error} />
        <InfoBanner type="success" message={success} />

        {/* Appearance Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.switchRow}>
            <View style={styles.switchLeft}>
              <Ionicons
                name={isDark ? 'moon' : 'sunny-outline'}
                size={22}
                color={theme.accent}
              />
              <View>
                <Text style={[styles.cardTitle, { color: theme.text }]}>
                  Dark Mode
                </Text>
                <Text style={[styles.subText, { color: theme.textMuted }]}>
                  Switch between Light & Dark interface
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleToggleDark}
              trackColor={{ false: theme.border, true: theme.accent }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Edit Profile Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 12 }]}>
            Edit Profile
          </Text>

          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Full Name
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your full name"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.background,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
          />

          <Text style={[styles.label, { color: theme.textSecondary }]}>
            College / Organization
          </Text>
          <TextInput
            value={collegeOrCompany}
            onChangeText={setCollegeOrCompany}
            placeholder="e.g. B.Tech CSE"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.background,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
          />

          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Target Role
          </Text>
          <View style={styles.roleWrap}>
            {ROLE_OPTIONS.map((role) => {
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

          <Text style={[styles.label, { color: theme.textSecondary, marginTop: 14 }]}>
            Backend API URL
          </Text>
          <TextInput
            value={serverUrl}
            onChangeText={setServerUrl}
            autoCapitalize="none"
            placeholder="http://192.168.1.10:5000/api"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.background,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
          />

          <TouchableOpacity
            onPress={handleSaveProfile}
            disabled={saving}
            style={[styles.saveBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.saveBtnText}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          style={[
            styles.logoutBtn,
            { backgroundColor: theme.dangerBg, borderColor: theme.danger + '44' },
          ]}
        >
          <Ionicons name="log-out-outline" size={20} color={theme.danger} />
          <Text style={[styles.logoutText, { color: theme.danger }]}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 18, paddingBottom: 34 },
  card: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 16.5, fontWeight: '700' },
  subText: { fontSize: 12.5, marginTop: 2 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 10 },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 14.5,
  },
  roleWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  rolePill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  roleText: { fontSize: 12.5, fontWeight: '600' },
  saveBtn: {
    marginTop: 18,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  logoutBtn: {
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { fontSize: 15.5, fontWeight: '700' },
});
