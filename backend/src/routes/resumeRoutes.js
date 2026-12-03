const fs = require('fs');
const express = require('express');
const upload = require('../middleware/uploadMiddleware');
const { requireAuth } = require('../middleware/authMiddleware');
const { extractPdfContent } = require('../services/pdfService');
const { analyzeResumeText, matchResumeAgainstJob } = require('../services/aiService');
const store = require('../repositories/store');

const router = express.Router();

function formatResumeSummary(resume) {
  return {
    id: resume.id,
    originalFileName: resume.originalFileName,
    fileSize: resume.fileSize,
    pageCount: resume.pageCount || 1,
    status: resume.status,
    atsScore: resume.analysis?.atsScore ?? null,
    rating: resume.analysis?.rating ?? null,
    candidateName: resume.analysis?.extractedInfo?.candidateName ?? null,
    analyzedAt: resume.analyzedAt,
    createdAt: resume.createdAt,
  };
}

function formatResumeFull(resume) {
  return {
    id: resume.id,
    originalFileName: resume.originalFileName,
    fileSize: resume.fileSize,
    pageCount: resume.pageCount || 1,
    status: resume.status,
    analysis: resume.analysis,
    jobMatches: resume.jobMatches || [],
    analyzedAt: resume.analyzedAt,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
  };
}

// POST /api/resume/upload
router.post('/upload', requireAuth, upload.single('resume'), async (req, res, next) => {
  const uploadedFile = req.file;
  if (!uploadedFile) {
    return res.status(400).json({
      success: false,
      message: 'Please select a PDF resume file to upload.',
    });
  }

  try {
    const { text, pageCount } = await extractPdfContent(uploadedFile.path);

    const record = await store.createResume({
      userId: req.user.id,
      originalFileName: uploadedFile.originalname,
      storedFileName: uploadedFile.filename,
      filePath: uploadedFile.path,
      fileSize: uploadedFile.size,
      pageCount,
      extractedText: text,
      status: 'uploaded',
      analysis: null,
      jobMatches: [],
      analyzedAt: null,
    });

    return res.status(201).json({
      success: true,
      message: 'Resume uploaded and validated successfully.',
      resume: formatResumeSummary(record),
    });
  } catch (error) {
    // Delete invalid file from disk if PDF validation/parsing fails
    if (uploadedFile?.path && fs.existsSync(uploadedFile.path)) {
      fs.promises.unlink(uploadedFile.path).catch(() => {});
    }
    return next(error);
  }
});

// POST /api/resume/analyze
router.post('/analyze', requireAuth, async (req, res, next) => {
  try {
    const { resumeId, targetRole } = req.body || {};
    if (!resumeId) {
      return res.status(400).json({
        success: false,
        message: 'resumeId is required to analyze a resume.',
      });
    }

    const resume = await store.findResumeById(resumeId);
    if (!resume || resume.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found.',
      });
    }

    const analysis = await analyzeResumeText(
      resume.extractedText,
      targetRole || req.user.targetRole || 'Software Engineer'
    );

    const updated = await store.updateResume(resume.id, {
      status: 'analyzed',
      analysis,
      analyzedAt: new Date().toISOString(),
    });

    return res.json({
      success: true,
      message: 'Resume analyzed successfully.',
      resume: formatResumeFull(updated),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/resume/match
router.post('/match', requireAuth, async (req, res, next) => {
  try {
    const { resumeId, jobDescription, jobTitle } = req.body || {};
    if (!resumeId) {
      return res.status(400).json({
        success: false,
        message: 'resumeId is required.',
      });
    }
    if (!jobDescription || String(jobDescription).trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Please paste a job description (at least 20 characters).',
      });
    }

    const resume = await store.findResumeById(resumeId);
    if (!resume || resume.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found.',
      });
    }

    const matchResult = await matchResumeAgainstJob(
      resume.extractedText,
      String(jobDescription).trim()
    );

    const matchEntry = {
      id: `${Date.now()}`,
      jobTitle: jobTitle ? String(jobTitle).trim() : 'Target Role',
      jobDescriptionPreview: String(jobDescription).trim().slice(0, 140),
      ...matchResult,
      matchedAt: new Date().toISOString(),
    };

    const existingMatches = Array.isArray(resume.jobMatches) ? resume.jobMatches : [];
    const updated = await store.updateResume(resume.id, {
      jobMatches: [matchEntry, ...existingMatches].slice(0, 10),
    });

    return res.json({
      success: true,
      message: 'Job description matching completed.',
      match: matchEntry,
      resume: formatResumeFull(updated),
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/resume/history
router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const resumes = await store.findResumesByUser(req.user.id);
    return res.json({
      success: true,
      resumes: resumes.map(formatResumeSummary),
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/resume/:id
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const resume = await store.findResumeById(req.params.id);
    if (!resume || resume.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Resume report not found.',
      });
    }

    return res.json({
      success: true,
      resume: formatResumeFull(resume),
    });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/resume/:id
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const resume = await store.findResumeById(req.params.id);
    if (!resume || resume.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found.',
      });
    }

    if (resume.filePath && fs.existsSync(resume.filePath)) {
      await fs.promises.unlink(resume.filePath).catch(() => {});
    }

    await store.deleteResume(resume.id);

    return res.json({
      success: true,
      message: 'Resume and analysis history deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
