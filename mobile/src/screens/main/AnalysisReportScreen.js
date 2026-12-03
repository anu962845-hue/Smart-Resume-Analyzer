import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { resumeApi } from '../../services/api';
import CircularProgress from '../../components/CircularProgress';
import SkillChip from '../../components/SkillChip';
import InfoBanner from '../../components/InfoBanner';
import LoadingOverlay from '../../components/LoadingOverlay';

const TABS = [
  { key: 'ats', label: 'ATS Score' },
  { key: 'details', label: 'Extracted' },
  { key: 'skills', label: 'Skills' },
  { key: 'tips', label: 'Suggestions' },
];

function SectionList({ title, items, emptyText, theme, icon }) {
  return (
    <View style={styles.subSection}>
      <View style={styles.subHeader}>
        <Ionicons name={icon} size={17} color={theme.primary} />
        <Text style={[styles.subTitle, { color: theme.text }]}>{title}</Text>
      </View>
      {items && items.length > 0 ? (
        items.map((item, idx) => (
          <View key={idx} style={styles.bulletRow}>
            <View style={[styles.bulletDot, { backgroundColor: theme.accent }]} />
            <Text style={[styles.bulletText, { color: theme.textSecondary }]}>
              {item}
            </Text>
          </View>
        ))
      ) : (
        <Text style={[styles.emptyItemText, { color: theme.textMuted }]}>
          {emptyText}
        </Text>
      )}
    </View>
  );
}

export default function AnalysisReportScreen({ route, navigation }) {
  const { resumeId, initialResume, triggerAnalyze } = route.params || {};
  const { token, user } = useAuth();
  const { theme } = useTheme();

  const [resume, setResume] = useState(initialResume || null);
  const [activeTab, setActiveTab] = useState('ats');
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Loading report...');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOrAnalyze() {
      if (!resumeId) return;
      try {
        setError('');
        if (triggerAnalyze) {
          setLoadingText('Analyzing Resume & ATS Score...');
          setLoading(true);
          const analyzed = await resumeApi.analyzeResume(
            token,
            resumeId,
            user?.targetRole
          );
          setResume(analyzed.resume);
          return;
        }
        if (!initialResume) {
          setLoadingText('Loading Resume Report...');
          setLoading(true);
          const res = await resumeApi.getReport(token, resumeId);
          if (res.resume.status !== 'analyzed') {
            setLoadingText('Running ATS Analysis...');
            const analyzed = await resumeApi.analyzeResume(
              token,
              resumeId,
              user?.targetRole
            );
            setResume(analyzed.resume);
          } else {
            setResume(res.resume);
          }
        }
      } catch (err) {
        setError(err.message || 'Unable to load analysis report.');
      } finally {
        setLoading(false);
      }
    }
    loadOrAnalyze();
  }, [resumeId]);

  const handleReAnalyze = async () => {
    if (!resumeId) return;
    try {
      setError('');
      setLoadingText('Re-analyzing Resume...');
      setLoading(true);
      const res = await resumeApi.analyzeResume(
        token,
        resumeId,
        user?.targetRole
      );
      setResume(res.resume);
    } catch (err) {
      setError(err.message || 'Re-analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const analysis = resume?.analysis;
  const info = analysis?.extractedInfo || {};
  const skills = analysis?.skillsAnalysis || {};
  const suggestions = analysis?.suggestions || {};

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <LoadingOverlay visible={loading} message={loadingText} />

      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            styles.iconBtn,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
            {resume?.originalFileName || 'Analysis Report'}
          </Text>
          <Text style={[styles.headerSub, { color: theme.textMuted }]}>
            {analysis?.analysisSource || 'Smart Resume Analyzer'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleReAnalyze}
          style={[
            styles.iconBtn,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          <Ionicons name="refresh" size={19} color={theme.primary} />
        </TouchableOpacity>
      </View>

      {/* Section Tabs */}
      <View style={styles.tabRow}>
        {TABS.map((tab) => {
          const selected = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: selected ? theme.primary : theme.surface,
                  borderColor: selected ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: selected ? '#FFFFFF' : theme.textSecondary },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <InfoBanner type="error" message={error} />

        {!analysis ? (
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={{ color: theme.textMuted, textAlign: 'center' }}>
              Analysis data is not available yet. Tap refresh to run analysis.
            </Text>
          </View>
        ) : null}

        {/* TAB 1: ATS SCORE */}
        {analysis && activeTab === 'ats' ? (
          <>
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.cardTitle, { color: theme.text }]}>
                ATS Compatibility Score
              </Text>
              <View style={{ marginVertical: 14 }}>
                <CircularProgress
                  score={analysis.atsScore}
                  label={analysis.rating}
                />
              </View>
              <Text style={[styles.methodText, { color: theme.textSecondary }]}>
                {analysis.scoringMethodology}
              </Text>
              <InfoBanner
                type="info"
                message={analysis.disclaimer}
                style={{ marginTop: 12, marginBottom: 0 }}
              />
            </View>

            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 12 }]}>
                Transparent Score Breakdown
              </Text>
              {(analysis.scoreBreakdown || []).map((item, idx) => {
                const ratio =
                  item.maxScore > 0 ? Math.round((item.score / item.maxScore) * 100) : 0;
                return (
                  <View key={idx} style={styles.breakdownItem}>
                    <View style={styles.breakdownTop}>
                      <Text style={[styles.breakdownCat, { color: theme.text }]}>
                        {item.category}
                      </Text>
                      <Text style={[styles.breakdownPts, { color: theme.primary }]}>
                        {item.score}/{item.maxScore}
                      </Text>
                    </View>
                    <View
                      style={[styles.barTrack, { backgroundColor: theme.border }]}
                    >
                      <View
                        style={[
                          styles.barFill,
                          {
                            backgroundColor: theme.accent,
                            width: `${ratio}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.breakdownDesc, { color: theme.textMuted }]}>
                      {item.details}
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        ) : null}

        {/* TAB 2: EXTRACTED INFO */}
        {analysis && activeTab === 'details' ? (
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 12 }]}>
              Extracted Resume Information
            </Text>

            <View
              style={[
                styles.contactBox,
                { backgroundColor: theme.background, borderColor: theme.border },
              ]}
            >
              <View style={styles.contactRow}>
                <Ionicons name="person-outline" size={16} color={theme.primary} />
                <Text style={[styles.contactText, { color: theme.text }]}>
                  Name: {info.candidateName || 'Not detected in text'}
                </Text>
              </View>
              <View style={styles.contactRow}>
                <Ionicons name="mail-outline" size={16} color={theme.primary} />
                <Text style={[styles.contactText, { color: theme.text }]}>
                  Email: {info.email || 'Not detected in text'}
                </Text>
              </View>
              <View style={styles.contactRow}>
                <Ionicons name="call-outline" size={16} color={theme.primary} />
                <Text style={[styles.contactText, { color: theme.text }]}>
                  Phone: {info.phone || 'Not detected in text'}
                </Text>
              </View>
            </View>

            <SectionList
              title="Education"
              icon="school-outline"
              items={info.education}
              emptyText="No explicit education section detected."
              theme={theme}
            />
            <SectionList
              title="Work Experience"
              icon="briefcase-outline"
              items={info.workExperience}
              emptyText="No formal work experience section detected."
              theme={theme}
            />
            <SectionList
              title="Projects"
              icon="code-slash-outline"
              items={info.projects}
              emptyText="No projects section detected."
              theme={theme}
            />
            <SectionList
              title="Certifications"
              icon="ribbon-outline"
              items={info.certifications}
              emptyText="No certifications section detected."
              theme={theme}
            />
          </View>
        ) : null}

        {/* TAB 3: SKILLS ANALYSIS */}
        {analysis && activeTab === 'skills' ? (
          <>
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.skillMatchHeader}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>
                  Role Skill Alignment
                </Text>
                <Text style={[styles.skillPct, { color: theme.primary }]}>
                  {skills.skillMatchPercentage ?? 0}%
                </Text>
              </View>
              <View
                style={[
                  styles.barTrack,
                  { backgroundColor: theme.border, marginTop: 10, height: 10 },
                ]}
              >
                <View
                  style={[
                    styles.barFill,
                    {
                      backgroundColor: theme.primary,
                      width: `${skills.skillMatchPercentage ?? 0}%`,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.breakdownDesc, { color: theme.textMuted }]}>
                Based on target role: {user?.targetRole || 'Software Engineer'}
              </Text>
            </View>

            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.subTitle, { color: theme.text, marginBottom: 10 }]}>
                Detected Technical Skills ({(skills.detectedTechnicalSkills || []).length})
              </Text>
              <View style={styles.chipWrap}>
                {(skills.detectedTechnicalSkills || []).length > 0 ? (
                  skills.detectedTechnicalSkills.map((s) => (
                    <SkillChip key={s} label={s} variant="success" />
                  ))
                ) : (
                  <Text style={{ color: theme.textMuted }}>
                    No technical skills detected.
                  </Text>
                )}
              </View>

              <Text
                style={[
                  styles.subTitle,
                  { color: theme.text, marginTop: 18, marginBottom: 10 },
                ]}
              >
                Detected Soft Skills ({(skills.detectedSoftSkills || []).length})
              </Text>
              <View style={styles.chipWrap}>
                {(skills.detectedSoftSkills || []).length > 0 ? (
                  skills.detectedSoftSkills.map((s) => (
                    <SkillChip key={s} label={s} variant="primary" />
                  ))
                ) : (
                  <Text style={{ color: theme.textMuted }}>
                    No explicit soft skills detected.
                  </Text>
                )}
              </View>

              <Text
                style={[
                  styles.subTitle,
                  { color: theme.text, marginTop: 18, marginBottom: 10 },
                ]}
              >
                Missing Role Keywords
              </Text>
              <View style={styles.chipWrap}>
                {(skills.missingSkills || []).length > 0 ? (
                  skills.missingSkills.map((s) => (
                    <SkillChip key={s} label={s} variant="danger" />
                  ))
                ) : (
                  <Text style={{ color: theme.success }}>
                    Great! All core baseline role skills were found.
                  </Text>
                )}
              </View>

              <Text
                style={[
                  styles.subTitle,
                  { color: theme.text, marginTop: 18, marginBottom: 10 },
                ]}
              >
                Recommended Skills to Learn / Highlight
              </Text>
              <View style={styles.chipWrap}>
                {(skills.recommendedSkills || []).length > 0 ? (
                  skills.recommendedSkills.map((s) => (
                    <SkillChip key={s} label={s} variant="accent" />
                  ))
                ) : (
                  <Text style={{ color: theme.textMuted }}>
                    No extra skill recommendations right now.
                  </Text>
                )}
              </View>
            </View>
          </>
        ) : null}

        {/* TAB 4: SUGGESTIONS */}
        {analysis && activeTab === 'tips' ? (
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 12 }]}>
              Resume Improvement Suggestions
            </Text>
            {[
              { key: 'formatting', title: 'Resume Formatting', icon: 'layers-outline' },
              { key: 'grammar', title: 'Grammar & Action Verbs', icon: 'create-outline' },
              {
                key: 'professionalSummary',
                title: 'Professional Summary',
                icon: 'person-circle-outline',
              },
              { key: 'skillsSection', title: 'Skills Section', icon: 'construct-outline' },
              { key: 'projects', title: 'Projects', icon: 'rocket-outline' },
              { key: 'experience', title: 'Experience', icon: 'briefcase-outline' },
              { key: 'atsOptimization', title: 'ATS Optimization', icon: 'shield-checkmark-outline' },
            ].map((item) => (
              <View
                key={item.key}
                style={[
                  styles.tipCard,
                  { backgroundColor: theme.background, borderColor: theme.border },
                ]}
              >
                <View style={styles.subHeader}>
                  <Ionicons name={item.icon} size={17} color={theme.accent} />
                  <Text style={[styles.subTitle, { color: theme.text }]}>
                    {item.title}
                  </Text>
                </View>
                <Text style={[styles.tipBody, { color: theme.textSecondary }]}>
                  {suggestions[item.key] || 'Looks good! Keep it concise and factual.'}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {analysis ? (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('MainTabs', {
                screen: 'MatchTab',
                params: { resumeId: resume.id },
              })
            }
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={theme.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.matchCtaBtn}
            >
              <Ionicons name="git-compare-outline" size={20} color="#FFFFFF" />
              <Text style={styles.matchCtaText}>
                Match Against Job Description
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16.5, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 2 },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 18,
    gap: 8,
    marginBottom: 10,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  tabText: { fontSize: 12, fontWeight: '700' },
  content: { padding: 18, paddingTop: 6, paddingBottom: 34 },
  card: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  methodText: { fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 6 },
  breakdownItem: { marginBottom: 14 },
  breakdownTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  breakdownCat: { fontSize: 14, fontWeight: '600' },
  breakdownPts: { fontSize: 13.5, fontWeight: '700' },
  barTrack: { height: 7, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  breakdownDesc: { fontSize: 12.5, marginTop: 4, lineHeight: 18 },
  contactBox: {
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    gap: 8,
    marginBottom: 14,
  },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contactText: { fontSize: 13.5, fontWeight: '500', flex: 1 },
  subSection: { marginTop: 12 },
  subHeader: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 6 },
  subTitle: { fontSize: 15, fontWeight: '700' },
  bulletRow: { flexDirection: 'row', gap: 8, marginTop: 5, alignItems: 'flex-start' },
  bulletDot: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  bulletText: { flex: 1, fontSize: 13.5, lineHeight: 19 },
  emptyItemText: { fontSize: 13, fontStyle: 'italic' },
  skillMatchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skillPct: { fontSize: 22, fontWeight: '800' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tipCard: {
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    marginBottom: 10,
  },
  tipBody: { fontSize: 13.5, lineHeight: 19, marginTop: 4 },
  matchCtaBtn: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  matchCtaText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '700' },
});
