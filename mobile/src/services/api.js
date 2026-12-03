import { Platform } from 'react-native';
import { File, UploadType } from 'expo-file-system';
import { getApiBaseUrl } from '../config/apiConfig';

async function request(path, options = {}) {
  const baseUrl = await getApiBaseUrl();
  const { method = 'GET', body, token } = options;

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new Error(
      `Cannot connect to backend at ${baseUrl}. Make sure the Node.js backend is running and your phone/emulator is on the same network.`
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || (data && data.success === false)) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: payload }),
  forgotPassword: (payload) =>
    request('/auth/forgot-password', { method: 'POST', body: payload }),
  getProfile: (token) => request('/auth/profile', { token }),
  updateProfile: (token, payload) =>
    request('/auth/profile', { method: 'PUT', body: payload, token }),
  checkHealth: () => request('/health'),
};

export const resumeApi = {
  uploadResume: async (token, fileAsset, onProgress) => {
    const baseUrl = await getApiBaseUrl();
    const uploadUrl = `${baseUrl}/resume/upload`;

    if (Platform.OS === 'web') {
      const formData = new FormData();
      if (fileAsset.file) {
        formData.append('resume', fileAsset.file, fileAsset.name || 'resume.pdf');
      } else {
        const blobRes = await fetch(fileAsset.uri);
        const blob = await blobRes.blob();
        formData.append('resume', blob, fileAsset.name || 'resume.pdf');
      }
      if (onProgress) onProgress(0.5);

      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await response.json().catch(() => null);
      if (onProgress) onProgress(1);
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || `Upload failed (${response.status})`);
      }
      return data;
    }

    const file = new File(fileAsset.uri);
    const task = file.createUploadTask(uploadUrl, {
      httpMethod: 'POST',
      uploadType: UploadType.MULTIPART,
      fieldName: 'resume',
      mimeType: fileAsset.mimeType || 'application/pdf',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      onProgress: ({ bytesSent, totalBytes }) => {
        if (onProgress && totalBytes > 0) {
          onProgress(Math.min(1, bytesSent / totalBytes));
        }
      },
    });

    let result;
    try {
      result = await task.uploadAsync();
    } catch (error) {
      throw new Error(
        `Upload failed. Verify backend connection at ${baseUrl} and try again.`
      );
    }

    let parsed = null;
    try {
      parsed = JSON.parse(result.body);
    } catch {
      parsed = null;
    }

    if (result.status < 200 || result.status >= 300 || !parsed?.success) {
      throw new Error(
        parsed?.message || `Upload failed with status ${result.status}`
      );
    }

    return parsed;
  },

  analyzeResume: (token, resumeId, targetRole) =>
    request('/resume/analyze', {
      method: 'POST',
      token,
      body: { resumeId, targetRole },
    }),

  matchJobDescription: (token, resumeId, jobDescription, jobTitle) =>
    request('/resume/match', {
      method: 'POST',
      token,
      body: { resumeId, jobDescription, jobTitle },
    }),

  getHistory: (token) => request('/resume/history', { token }),

  getReport: (token, id) => request(`/resume/${id}`, { token }),

  deleteResume: (token, id) =>
    request(`/resume/${id}`, { method: 'DELETE', token }),
};
