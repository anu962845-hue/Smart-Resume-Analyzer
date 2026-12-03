const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const env = require('../config/env');
const { isUsingMongo } = require('../config/db');
const UserModel = require('../models/User');
const ResumeModel = require('../models/Resume');

const usersFilePath = path.join(env.dataDir, 'users.json');
const resumesFilePath = path.join(env.dataDir, 'resumes.json');

function ensureJsonFile(filePath) {
  if (!fs.existsSync(env.dataDir)) {
    fs.mkdirSync(env.dataDir, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]', 'utf8');
  }
}

function readJsonList(filePath) {
  ensureJsonFile(filePath);
  const raw = fs.readFileSync(filePath, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonList(filePath, items) {
  ensureJsonFile(filePath);
  fs.writeFileSync(filePath, JSON.stringify(items, null, 2), 'utf8');
}

function normalizeDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  plain.id = String(plain._id || plain.id);
  delete plain._id;
  delete plain.__v;
  return plain;
}

const store = {
  async findUserByEmail(email) {
    const normalizedEmail = String(email).toLowerCase().trim();
    if (isUsingMongo()) {
      const user = await UserModel.findOne({ email: normalizedEmail });
      return normalizeDoc(user);
    }
    const users = readJsonList(usersFilePath);
    return users.find((u) => u.email === normalizedEmail) || null;
  },

  async findUserById(id) {
    if (isUsingMongo()) {
      const user = await UserModel.findById(id).catch(() => null);
      return normalizeDoc(user);
    }
    const users = readJsonList(usersFilePath);
    return users.find((u) => u.id === id) || null;
  },

  async createUser(userData) {
    if (isUsingMongo()) {
      const created = await UserModel.create(userData);
      return normalizeDoc(created);
    }
    const users = readJsonList(usersFilePath);
    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      name: userData.name,
      email: String(userData.email).toLowerCase().trim(),
      passwordHash: userData.passwordHash,
      targetRole: userData.targetRole || 'Software Engineer',
      collegeOrCompany: userData.collegeOrCompany || '',
      darkMode: Boolean(userData.darkMode),
      createdAt: now,
      updatedAt: now,
    };
    users.push(record);
    writeJsonList(usersFilePath, users);
    return record;
  },

  async updateUser(id, updates) {
    if (isUsingMongo()) {
      const updated = await UserModel.findByIdAndUpdate(id, updates, {
        new: true,
      }).catch(() => null);
      return normalizeDoc(updated);
    }
    const users = readJsonList(usersFilePath);
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    users[idx] = {
      ...users[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeJsonList(usersFilePath, users);
    return users[idx];
  },

  async createResume(resumeData) {
    if (isUsingMongo()) {
      const created = await ResumeModel.create(resumeData);
      return normalizeDoc(created);
    }
    const resumes = readJsonList(resumesFilePath);
    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      ...resumeData,
      status: resumeData.status || 'uploaded',
      analysis: resumeData.analysis || null,
      jobMatches: resumeData.jobMatches || [],
      analyzedAt: resumeData.analyzedAt || null,
      createdAt: now,
      updatedAt: now,
    };
    resumes.push(record);
    writeJsonList(resumesFilePath, resumes);
    return record;
  },

  async findResumeById(id) {
    if (isUsingMongo()) {
      const resume = await ResumeModel.findById(id).catch(() => null);
      return normalizeDoc(resume);
    }
    const resumes = readJsonList(resumesFilePath);
    return resumes.find((r) => r.id === id) || null;
  },

  async findResumesByUser(userId) {
    if (isUsingMongo()) {
      const resumes = await ResumeModel.find({ userId }).sort({ createdAt: -1 });
      return resumes.map(normalizeDoc);
    }
    const resumes = readJsonList(resumesFilePath);
    return resumes
      .filter((r) => r.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async updateResume(id, updates) {
    if (isUsingMongo()) {
      const updated = await ResumeModel.findByIdAndUpdate(id, updates, {
        new: true,
      }).catch(() => null);
      return normalizeDoc(updated);
    }
    const resumes = readJsonList(resumesFilePath);
    const idx = resumes.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    resumes[idx] = {
      ...resumes[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeJsonList(resumesFilePath, resumes);
    return resumes[idx];
  },

  async deleteResume(id) {
    if (isUsingMongo()) {
      const deleted = await ResumeModel.findByIdAndDelete(id).catch(() => null);
      return normalizeDoc(deleted);
    }
    const resumes = readJsonList(resumesFilePath);
    const idx = resumes.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const [removed] = resumes.splice(idx, 1);
    writeJsonList(resumesFilePath, resumes);
    return removed;
  },
};

module.exports = store;
