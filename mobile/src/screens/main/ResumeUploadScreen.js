import React, { useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { resumeApi } from '../../services/api';
import GradientHeader from '../../components/GradientHeader';
import InfoBanner from '../../components/InfoBanner';
import LoadingOverlay from '../../components/LoadingOverlay';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeUploadScreen({ navigation }) {
  const { token, user } = useAuth();
  const { theme } = useTheme();

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedResume, setUploadedResume] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const pickPdf = async () => {
    setError('');
    setSuccess('');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];
      const fileName = asset.name || 'resume.pdf';
      const fileSize = asset.size || 0;

      if (!fileName.toLowerCase().endsWith('.pdf')) {
        setError('Please select a valid .pdf resume file.');
        return;
      }
      if (fileSize > 5 * 1024 * 1024) {
        setError('PDF size exceeds the 5 MB limit. Please choose a smaller PDF.');
        return;
      }

      setSelectedFile(asset);
      setUploadedResume(null);
      setUploadProgress(0);
    } catch (err) {
      setError(err.message || 'Failed to pick PDF file.');
    }
  };

  const handlePreviewPdf = async () => {
    if (!selectedFile?.uri) return;
    setError('');
    try {
      if (Platform.OS === 'web') {
        setError('Local PDF viewer handoff is supported on Android/iOS devices.');
        return;
      }

      const localFile = new File(selectedFile.uri);
      const canPreview = await localFile.canPreview();
      if (canPreview) {
        await localFile.preview({
          mimeType: 'application/pdf',
          title: selectedFile.name || 'Resume Preview',
        });
        return;
      }

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(selectedFile.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Preview PDF Resume',
        });
        return;
      }

      setError('No PDF viewer app found on this device to open the preview.');
    } catch (err) {
      setError(err.message || 'Unable to preview PDF on this device.');
    }
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setUploadedResume(null);
    setUploadProgress(0);
    setError('');
    setSuccess('');
  };

  const handleUploadAndAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select a PDF resume first.');
      return;
    }

    setError('');
    setSuccess('');
    setUploadProgress(0.08);
    setIsUploading(true);

    try {
      const uploadRes = await resumeApi.uploadResume(
        token,
        selectedFile,
        (progress) => setUploadProgress(Math.max(0.1, progress))
      );

      setUploadProgress(1);
      setIsUploading(false);
      setUploadedResume(uploadRes.resume);
      setSuccess('PDF uploaded! Running AI & ATS analysis...');

      setIsAnalyzing(true);
      const analyzeRes = await resumeApi.analyzeResume(
        token,
        uploadRes.resume.id,
        user?.targetRole
      );
      setIsAnalyzing(false);

      navigation.navigate('AnalysisReport', {
        resumeId: analyzeRes.resume.id,
        initialResume: analyzeRes.resume,
      });
    } catch (err) {
      setIsUploading(false);
      setIsAnalyzing(false);
      setError(err.message || 'Upload or analysis failed.');
    }
  };

  const progressPct = Math.round(uploadProgress * 100);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <LoadingOverlay
        visible={isAnalyzing}
        message="Analyzing Resume & ATS Score..."
      />

      <ScrollView contentContainerStyle={styles.content}>
        <GradientHeader
          title="Upload PDF Resume"
          subtitle="Select a text-based PDF resume (max 5 MB) for skill extraction & ATS scoring."
        />

        <InfoBanner type="error" message={error} />
        <InfoBanner type="success" message={success} />

        {/* Picker Box */}
        <TouchableOpacity
          onPress={pickPdf}
          activeOpacity={0.85}
          style={[
            styles.dropZone,
            {
              backgroundColor: theme.surface,
              borderColor: selectedFile ? theme.primary : theme.border,
            },
          ]}
        >
          <View
            style={[styles.uploadIconCircle, { backgroundColor: theme.surfaceAlt }]}
          >
            <Ionicons
              name={selectedFile ? 'document-attach' : 'cloud-upload-outline'}
              size={36}
              color={theme.primary}
            />
          </View>
          <Text style={[styles.dropTitle, { color: theme.text }]}>
            {selectedFile ? 'Tap to Replace PDF Resume' : 'Tap to Choose PDF Resume'}
          </Text>
          <Text style={[styles.dropSubtitle, { color: theme.textMuted }]}>
            PDF files only • Up to 5 MB • Securely validated on backend
          </Text>
        </TouchableOpacity>

        {/* Selected File Card */}
        {selectedFile ? (
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.fileHeader}>
              <View style={[styles.pdfBadge, { backgroundColor: theme.dangerBg }]}>
                <Text style={[styles.pdfBadgeText, { color: theme.danger }]}>PDF</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.fileName, { color: theme.text }]}
                  numberOfLines={2}
                >
                  {selectedFile.name}
                </Text>
                <Text style={[styles.fileMeta, { color: theme.textMuted }]}>
                  Size: {formatBytes(selectedFile.size)}
                </Text>
              </View>
            </View>

            {/* Upload Progress Indicator */}
            {(isUploading || uploadProgress > 0) ? (
              <View style={styles.progressSection}>
                <View style={styles.progressLabels}>
                  <Text style={[styles.progressLabel, { color: theme.textSecondary }]}>
                    {isUploading ? 'Uploading PDF...' : 'Upload Complete'}
                  </Text>
                  <Text style={[styles.progressPct, { color: theme.primary }]}>
                    {progressPct}%
                  </Text>
                </View>
                <View
                  style={[styles.progressTrack, { backgroundColor: theme.border }]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: theme.primary,
                        width: `${progressPct}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            ) : null}

            {/* Preview / Remove / Replace buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                onPress={handlePreviewPdf}
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: theme.surfaceAlt,
                    borderColor: theme.primary + '33',
                  },
                ]}
              >
                <Ionicons name="eye-outline" size={18} color={theme.primary} />
                <Text style={[styles.secondaryBtnText, { color: theme.primary }]}>
                  Preview PDF
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleRemove}
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: theme.dangerBg,
                    borderColor: theme.danger + '33',
                  },
                ]}
              >
                <Ionicons name="trash-outline" size={18} color={theme.danger} />
                <Text style={[styles.secondaryBtnText, { color: theme.danger }]}>
                  Remove
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleUploadAndAnalyze}
              disabled={isUploading || isAnalyzing}
              activeOpacity={0.85}
              style={{ marginTop: 14 }}
            >
              <LinearGradient
                colors={theme.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.analyzeBtn}
              >
                <Ionicons name="sparkles-outline" size={20} color="#FFFFFF" />
                <Text style={styles.analyzeBtnText}>
                  {isUploading
                    ? `Uploading (${progressPct}%)...`
                    : 'Upload & Analyze Resume'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {uploadedResume ? (
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('AnalysisReport', {
                    resumeId: uploadedResume.id,
                    triggerAnalyze: uploadedResume.status !== 'analyzed',
                  })
                }
                style={styles.viewExistingLink}
              >
                <Text style={{ color: theme.accent, fontWeight: '700' }}>
                  Open Last Uploaded Report →
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 18, paddingBottom: 32 },
  dropZone: {
    borderRadius: 22,
    borderWidth: 2,
    borderStyle: 'dashed',
    padding: 28,
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  dropTitle: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  dropSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  card: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
  },
  fileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pdfBadge: {
    width: 48,
    height: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfBadgeText: { fontSize: 13, fontWeight: '800' },
  fileName: { fontSize: 15.5, fontWeight: '700' },
  fileMeta: { fontSize: 13, marginTop: 4 },
  progressSection: { marginTop: 16 },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: { fontSize: 13, fontWeight: '600' },
  progressPct: { fontSize: 13, fontWeight: '700' },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  secondaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnText: { fontSize: 13.5, fontWeight: '700' },
  analyzeBtn: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  analyzeBtnText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '700' },
  viewExistingLink: {
    marginTop: 14,
    alignItems: 'center',
  },
});
