import React, { useCallback, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getScoreColor, getScoreLabel } from '../../constants/theme';
import { resumeApi } from '../../services/api';
import GradientHeader from '../../components/GradientHeader';
import InfoBanner from '../../components/InfoBanner';

export default function HistoryScreen({ navigation }) {
  const { token } = useAuth();
  const { theme } = useTheme();

  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadHistory = async () => {
    try {
      setError('');
      const res = await resumeApi.getHistory(token);
      setHistory(res.resumes || []);
    } catch (err) {
      setError(err.message || 'Could not load analysis history.');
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

  const confirmDelete = (item) => {
    Alert.alert(
      'Delete Resume History',
      `Remove "${item.originalFileName}" and its analysis report? This permanently deletes the uploaded PDF.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setError('');
              setSuccess('');
              await resumeApi.deleteResume(token, item.id);
              setHistory((prev) => prev.filter((r) => r.id !== item.id));
              setSuccess(`Deleted "${item.originalFileName}".`);
            } catch (err) {
              setError(err.message || 'Delete failed.');
            }
          },
        },
      ]
    );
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
          title="Analysis History"
          subtitle="Review previous ATS reports or delete uploaded resumes anytime."
        />

        <InfoBanner type="error" message={error} />
        <InfoBanner type="success" message={success} />

        {history.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Ionicons name="folder-open-outline" size={44} color={theme.primary} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No Analysis History Yet
            </Text>
            <Text style={[styles.emptySub, { color: theme.textMuted }]}>
              Upload and analyze a PDF resume to track your ATS score improvements
              over time.
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('UploadTab')}
              style={[styles.uploadBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.uploadBtnText}>Upload Resume</Text>
            </TouchableOpacity>
          </View>
        ) : (
          history.map((item) => {
            const hasScore = item.atsScore !== null && item.atsScore !== undefined;
            const scoreColor = hasScore
              ? getScoreColor(item.atsScore, theme)
              : theme.textMuted;

            return (
              <View
                key={item.id}
                style={[
                  styles.itemCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={styles.topRow}>
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: theme.surfaceAlt },
                    ]}
                  >
                    <Ionicons
                      name="document-text-outline"
                      size={24}
                      color={theme.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.fileName, { color: theme.text }]}
                      numberOfLines={1}
                    >
                      {item.originalFileName}
                    </Text>
                    <Text style={[styles.dateText, { color: theme.textMuted }]}>
                      {new Date(item.analyzedAt || item.createdAt).toLocaleString()}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.scoreBadge,
                      {
                        borderColor: scoreColor,
                        backgroundColor: theme.background,
                      },
                    ]}
                  >
                    <Text style={[styles.scoreNum, { color: scoreColor }]}>
                      {hasScore ? `${item.atsScore}` : '--'}
                    </Text>
                    <Text style={[styles.scoreLbl, { color: scoreColor }]}>
                      {hasScore ? getScoreLabel(item.atsScore) : 'Pending'}
                    </Text>
                  </View>
                </View>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate('AnalysisReport', {
                        resumeId: item.id,
                        triggerAnalyze: !hasScore,
                      })
                    }
                    style={[
                      styles.viewBtn,
                      { backgroundColor: theme.surfaceAlt },
                    ]}
                  >
                    <Ionicons
                      name="analytics-outline"
                      size={17}
                      color={theme.primary}
                    />
                    <Text style={[styles.viewBtnText, { color: theme.primary }]}>
                      {hasScore ? 'View Report' : 'Analyze Now'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => confirmDelete(item)}
                    style={[
                      styles.deleteBtn,
                      { backgroundColor: theme.dangerBg },
                    ]}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={17}
                      color={theme.danger}
                    />
                    <Text style={[styles.deleteBtnText, { color: theme.danger }]}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 18, paddingBottom: 34 },
  emptyCard: {
    borderRadius: 22,
    padding: 28,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', marginTop: 12 },
  emptySub: {
    fontSize: 13.5,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  uploadBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 14,
  },
  uploadBtnText: { color: '#FFFFFF', fontWeight: '700' },
  itemCard: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileName: { fontSize: 15, fontWeight: '700' },
  dateText: { fontSize: 12, marginTop: 3 },
  scoreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    minWidth: 74,
  },
  scoreNum: { fontSize: 16, fontWeight: '800' },
  scoreLbl: { fontSize: 10.5, fontWeight: '700' },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  viewBtn: {
    flex: 2,
    height: 40,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  viewBtnText: { fontSize: 13.5, fontWeight: '700' },
  deleteBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteBtnText: { fontSize: 13.5, fontWeight: '700' },
});
