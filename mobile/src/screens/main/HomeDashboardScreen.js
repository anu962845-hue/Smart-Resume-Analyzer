import React, { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getScoreColor, getScoreLabel } from '../../constants/theme';
import { resumeApi } from '../../services/api';
import GradientHeader from '../../components/GradientHeader';
import CircularProgress from '../../components/CircularProgress';
import InfoBanner from '../../components/InfoBanner';

const QUICK_TIPS = [
  'Use standard headings like Education, Skills, Experience, and Projects for reliable ATS parsing.',
  'Quantify project results (e.g. "Reduced API latency by 35%" or "Used by 200+ students").',
  'Keep your resume in a clean single-column text-based PDF rather than scanned images.',
];

export default function HomeDashboardScreen({ navigation }) {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    try {
      setError('');
      const res = await resumeApi.getHistory(token);
      setHistory(res.resumes || []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [token])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const latestAnalyzed = history.find((item) => item.status === 'analyzed');
  const latestUploaded = history[0];

  const handleAnalyzeAction = () => {
    if (latestAnalyzed) {
      navigation.navigate('AnalysisReport', { resumeId: latestAnalyzed.id });
    } else if (latestUploaded) {
      navigation.navigate('AnalysisReport', {
        resumeId: latestUploaded.id,
        triggerAnalyze: true,
      });
    } else {
      navigation.navigate('UploadTab');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <GradientHeader
          title={`Hi, ${user?.name?.split(' ')[0] || 'Student'}!`}
          subtitle={`${user?.targetRole || 'Software Engineer'}${
            user?.collegeOrCompany ? ` • ${user.collegeOrCompany}` : ''
          }`}
          rightSlot={
            <TouchableOpacity
              onPress={() => navigation.navigate('ProfileTab')}
              style={styles.avatarBtn}
            >
              <Text style={styles.avatarText}>
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </Text>
            </TouchableOpacity>
          }
        >
          <View style={styles.heroActions}>
            <TouchableOpacity
              onPress={() => navigation.navigate('UploadTab')}
              style={styles.heroPrimaryBtn}
              activeOpacity={0.85}
            >
              <Ionicons name="cloud-upload-outline" size={18} color="#2563EB" />
              <Text style={styles.heroPrimaryText}>Upload Resume</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleAnalyzeAction}
              style={styles.heroSecondaryBtn}
              activeOpacity={0.85}
            >
              <Ionicons name="analytics-outline" size={18} color="#FFFFFF" />
              <Text style={styles.heroSecondaryText}>Analyze Resume</Text>
            </TouchableOpacity>
          </View>
        </GradientHeader>

        <InfoBanner type="error" message={error} />

        {/* ATS Score Overview Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              ATS Score Overview
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('MatchTab')}>
              <Text style={[styles.linkText, { color: theme.primary }]}>
                Match JD →
              </Text>
            </TouchableOpacity>
          </View>

          {latestAnalyzed ? (
            <View style={styles.scoreRow}>
              <CircularProgress
                score={latestAnalyzed.atsScore}
                size={132}
                strokeWidth={12}
                label={latestAnalyzed.rating}
              />
              <View style={styles.scoreDetails}>
                <Text
                  style={[styles.fileName, { color: theme.text }]}
                  numberOfLines={2}
                >
                  {latestAnalyzed.originalFileName}
                </Text>
                <Text style={[styles.metaText, { color: theme.textMuted }]}>
                  Analyzed{' '}
                  {new Date(
                    latestAnalyzed.analyzedAt || latestAnalyzed.createdAt
                  ).toLocaleDateString()}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('AnalysisReport', {
                      resumeId: latestAnalyzed.id,
                    })
                  }
                  style={[
                    styles.viewReportBtn,
                    { backgroundColor: theme.surfaceAlt },
                  ]}
                >
                  <Text style={[styles.viewReportText, { color: theme.primary }]}>
                    View Full Report
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons
                name="document-attach-outline"
                size={36}
                color={theme.primary}
              />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No Resume Analyzed Yet
              </Text>
              <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
                Upload your PDF resume to calculate your ATS score and detect
                missing keywords.
              </Text>
            </View>
          )}
        </View>

        {/* Previous Analysis List */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              Previous Analysis
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('HistoryTab')}>
              <Text style={[styles.linkText, { color: theme.primary }]}>
                See All ({history.length})
              </Text>
            </TouchableOpacity>
          </View>

          {history.length === 0 ? (
            <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
              Your uploaded and analyzed resumes will appear here.
            </Text>
          ) : (
            history.slice(0, 3).map((item) => {
              const score = item.atsScore;
              const scoreColor =
                score !== null ? getScoreColor(score, theme) : theme.textMuted;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() =>
                    navigation.navigate('AnalysisReport', {
                      resumeId: item.id,
                      triggerAnalyze: item.status !== 'analyzed',
                    })
                  }
                  style={[
                    styles.historyRow,
                    { borderColor: theme.border, backgroundColor: theme.background },
                  ]}
                >
                  <View
                    style={[
                      styles.fileIconBox,
                      { backgroundColor: theme.surfaceAlt },
                    ]}
                  >
                    <Ionicons
                      name="document-text-outline"
                      size={22}
                      color={theme.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.historyFile, { color: theme.text }]}
                      numberOfLines={1}
                    >
                      {item.originalFileName}
                    </Text>
                    <Text style={[styles.metaText, { color: theme.textMuted }]}>
                      {new Date(item.createdAt).toLocaleDateString()} •{' '}
                      {score !== null ? getScoreLabel(score) : 'Pending Analysis'}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.scorePill,
                      { backgroundColor: theme.surface, borderColor: scoreColor },
                    ]}
                  >
                    <Text style={[styles.scorePillText, { color: scoreColor }]}>
                      {score !== null ? `${score}/100` : 'Analyze'}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Quick Tips */}
        <LinearGradient
          colors={theme.gradientSoft}
          style={[styles.card, { borderColor: theme.border }]}
        >
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb-outline" size={20} color={theme.accent} />
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              Quick Resume Tips
            </Text>
          </View>
          {QUICK_TIPS.map((tip, index) => (
            <View key={index} style={styles.tipRow}>
              <View style={[styles.tipDot, { backgroundColor: theme.accent }]} />
              <Text style={[styles.tipText, { color: theme.textSecondary }]}>
                {tip}
              </Text>
            </View>
          ))}
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 18, paddingBottom: 32 },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  heroPrimaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroPrimaryText: { color: '#2563EB', fontWeight: '700', fontSize: 13.5 },
  heroSecondaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroSecondaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13.5 },
  card: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  linkText: { fontSize: 13.5, fontWeight: '700' },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  scoreDetails: { flex: 1 },
  fileName: { fontSize: 15, fontWeight: '700' },
  metaText: { fontSize: 12.5, marginTop: 4 },
  viewReportBtn: {
    marginTop: 12,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  viewReportText: { fontSize: 13, fontWeight: '700' },
  emptyBox: { alignItems: 'center', paddingVertical: 14 },
  emptyTitle: { fontSize: 15.5, fontWeight: '700', marginTop: 10 },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 19,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  fileIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyFile: { fontSize: 14.5, fontWeight: '700' },
  scorePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  scorePillText: { fontSize: 12, fontWeight: '700' },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  tipRow: { flexDirection: 'row', gap: 10, marginTop: 8, alignItems: 'flex-start' },
  tipDot: { width: 7, height: 7, borderRadius: 4, marginTop: 6 },
  tipText: { flex: 1, fontSize: 13.5, lineHeight: 19 },
});
