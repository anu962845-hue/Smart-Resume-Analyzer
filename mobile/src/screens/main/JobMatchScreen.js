import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { resumeApi } from '../../services/api';
import GradientHeader from '../../components/GradientHeader';
import CircularProgress from '../../components/CircularProgress';
import SkillChip from '../../components/SkillChip';
import InfoBanner from '../../components/InfoBanner';
import LoadingOverlay from '../../components/LoadingOverlay';

export default function JobMatchScreen({ route, navigation }) {
  const preselectedId = route?.params?.resumeId;
  const { token } = useAuth();
  const { theme } = useTheme();

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(preselectedId || null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      async function loadResumes() {
        try {
          const res = await resumeApi.getHistory(token);
          const list = res.resumes || [];
          setResumes(list);
          if (preselectedId) {
            setSelectedResumeId(preselectedId);
          } else if (!selectedResumeId && list.length > 0) {
            setSelectedResumeId(list[0].id);
          }
        } catch (err) {
          setError(err.message || 'Unable to load your uploaded resumes.');
        }
      }
      loadResumes();
    }, [token, preselectedId])
  );

  const handleMatch = async () => {
    setError('');
    if (!selectedResumeId) {
      setError('Please upload a PDF resume first before matching.');
      return;
    }
    if (jobDescription.trim().length < 20) {
      setError('Please paste a job description (at least 20 characters).');
      return;
    }

    try {
      setLoading(true);
      const res = await resumeApi.matchJobDescription(
        token,
        selectedResumeId,
        jobDescription.trim(),
        jobTitle.trim() || 'Target Role'
      );
      setMatchResult(res.match);
    } catch (err) {
      setError(err.message || 'Failed to match job description.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <LoadingOverlay visible={loading} message="Comparing Resume & Job..." />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <GradientHeader
          title="Job Description Match"
          subtitle="Paste a target job description to find matching and missing keywords."
        />

        <InfoBanner type="error" message={error} />

        {/* Resume Picker */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.label, { color: theme.text }]}>
            1. Select Resume
          </Text>
          {resumes.length === 0 ? (
            <TouchableOpacity
              onPress={() => navigation.navigate('UploadTab')}
              style={[
                styles.uploadPrompt,
                { backgroundColor: theme.surfaceAlt, borderColor: theme.primary },
              ]}
            >
              <Ionicons name="cloud-upload-outline" size={20} color={theme.primary} />
              <Text style={{ color: theme.primary, fontWeight: '700' }}>
                Upload a PDF Resume First
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.resumeList}>
              {resumes.slice(0, 4).map((r) => {
                const selected = r.id === selectedResumeId;
                return (
                  <TouchableOpacity
                    key={r.id}
                    onPress={() => setSelectedResumeId(r.id)}
                    style={[
                      styles.resumeOption,
                      {
                        backgroundColor: selected
                          ? theme.surfaceAlt
                          : theme.background,
                        borderColor: selected ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={selected ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={selected ? theme.primary : theme.textMuted}
                    />
                    <Text
                      style={[styles.resumeName, { color: theme.text }]}
                      numberOfLines={1}
                    >
                      {r.originalFileName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <Text style={[styles.label, { color: theme.text, marginTop: 14 }]}>
            2. Job Title (Optional)
          </Text>
          <TextInput
            value={jobTitle}
            onChangeText={setJobTitle}
            placeholder="e.g. React Native Intern / Junior SDE"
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

          <Text style={[styles.label, { color: theme.text, marginTop: 14 }]}>
            3. Paste Job Description
          </Text>
          <TextInput
            value={jobDescription}
            onChangeText={setJobDescription}
            placeholder="Paste job requirements, skills, and responsibilities here..."
            placeholderTextColor={theme.textMuted}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            style={[
              styles.textArea,
              {
                backgroundColor: theme.background,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
          />

          <TouchableOpacity
            onPress={handleMatch}
            activeOpacity={0.85}
            style={{ marginTop: 16 }}
          >
            <LinearGradient
              colors={theme.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.matchBtn}
            >
              <Ionicons name="git-compare-outline" size={20} color="#FFFFFF" />
              <Text style={styles.matchBtnText}>Calculate Match Score</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Match Output */}
        {matchResult ? (
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              Job Match Results
            </Text>
            <View style={{ marginVertical: 14 }}>
              <CircularProgress
                score={matchResult.matchPercentage}
                size={140}
                strokeWidth={13}
                label={
                  matchResult.matchPercentage >= 75
                    ? 'Strong Match'
                    : matchResult.matchPercentage >= 50
                    ? 'Moderate'
                    : 'Low Overlap'
                }
              />
            </View>

            <Text style={[styles.subTitle, { color: theme.text, marginBottom: 8 }]}>
              Matching Keywords ({(matchResult.matchingKeywords || []).length})
            </Text>
            <View style={styles.chipWrap}>
              {(matchResult.matchingKeywords || []).length > 0 ? (
                matchResult.matchingKeywords.map((kw) => (
                  <SkillChip key={kw} label={kw} variant="success" />
                ))
              ) : (
                <Text style={{ color: theme.textMuted }}>
                  No matching keywords found.
                </Text>
              )}
            </View>

            <Text
              style={[
                styles.subTitle,
                { color: theme.text, marginTop: 16, marginBottom: 8 },
              ]}
            >
              Missing Keywords ({(matchResult.missingKeywords || []).length})
            </Text>
            <View style={styles.chipWrap}>
              {(matchResult.missingKeywords || []).length > 0 ? (
                matchResult.missingKeywords.map((kw) => (
                  <SkillChip key={kw} label={kw} variant="danger" />
                ))
              ) : (
                <Text style={{ color: theme.success }}>
                  All extracted job keywords matched!
                </Text>
              )}
            </View>

            <Text
              style={[
                styles.subTitle,
                { color: theme.text, marginTop: 18, marginBottom: 6 },
              ]}
            >
              Tailoring Suggestions
            </Text>
            {(matchResult.suggestions || []).map((s, idx) => (
              <View key={idx} style={styles.tipRow}>
                <View style={[styles.tipDot, { backgroundColor: theme.accent }]} />
                <Text style={[styles.tipText, { color: theme.textSecondary }]}>
                  {s}
                </Text>
              </View>
            ))}

            <InfoBanner
              type="info"
              message={matchResult.disclaimer}
              style={{ marginTop: 14, marginBottom: 0 }}
            />
          </View>
        ) : null}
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
  cardTitle: { fontSize: 17, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  uploadPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  resumeList: { gap: 8 },
  resumeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  resumeName: { flex: 1, fontSize: 14, fontWeight: '600' },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14.5,
  },
  textArea: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    minHeight: 130,
    fontSize: 14.5,
    lineHeight: 20,
  },
  matchBtn: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  matchBtnText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '700' },
  subTitle: { fontSize: 15, fontWeight: '700' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tipRow: { flexDirection: 'row', gap: 9, marginTop: 6, alignItems: 'flex-start' },
  tipDot: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  tipText: { flex: 1, fontSize: 13.5, lineHeight: 19 },
});
