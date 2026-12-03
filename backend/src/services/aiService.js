const env = require('../config/env');
const {
  getScoreRating,
  computeTransparentAtsScore,
  buildRuleBasedAnalysis,
  matchResumeWithJobRuleBased,
} = require('./atsScoringService');

async function callGeminiJson(prompt) {
  if (!env.geminiApiKey) {
    return null;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.geminiModel
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const payload = await response.json();
  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Empty response from Gemini API');
  }

  return JSON.parse(rawText);
}

function asStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item).trim()).filter(Boolean);
}

async function analyzeResumeText(resumeText, targetRole = 'Software Engineer') {
  const baseline = buildRuleBasedAnalysis(resumeText, targetRole);

  if (!env.geminiApiKey) {
    return baseline;
  }

  const prompt = `You are a factual, strict ATS Resume Analyzer.
Analyze ONLY the resume text provided below for the target role "${targetRole}".
CRITICAL RULES:
1. NEVER invent, guess, or fabricate any candidate name, email, phone, company, degree, project, or certification not explicitly written in the resume text. Use null or [] if missing.
2. Never claim that any ATS score guarantees interview or job selection.
3. Return valid JSON matching this exact structure:
{
  "extractedInfo": {
    "candidateName": string | null,
    "email": string | null,
    "phone": string | null,
    "education": string[],
    "technicalSkills": string[],
    "softSkills": string[],
    "workExperience": string[],
    "projects": string[],
    "certifications": string[]
  },
  "skillsAnalysis": {
    "missingSkills": string[],
    "recommendedSkills": string[],
    "skillMatchPercentage": number
  },
  "suggestions": {
    "formatting": string,
    "grammar": string,
    "professionalSummary": string,
    "skillsSection": string,
    "projects": string,
    "experience": string,
    "atsOptimization": string
  }
}

RESUME TEXT:
"""
${resumeText.slice(0, 12000)}
"""`;

  try {
    const aiResult = await callGeminiJson(prompt);
    if (!aiResult || typeof aiResult !== 'object') {
      return baseline;
    }

    const extracted = aiResult.extractedInfo || {};
    const technicalSkills = asStringArray(extracted.technicalSkills);
    const softSkills = asStringArray(extracted.softSkills);
    const education = asStringArray(extracted.education);
    const workExperience = asStringArray(extracted.workExperience);
    const projects = asStringArray(extracted.projects);
    const certifications = asStringArray(extracted.certifications);

    const finalInfo = {
      candidateName: extracted.candidateName || baseline.extractedInfo.candidateName,
      email: extracted.email || baseline.extractedInfo.email,
      phone: extracted.phone || baseline.extractedInfo.phone,
      education: education.length > 0 ? education : baseline.extractedInfo.education,
      technicalSkills:
        technicalSkills.length > 0
          ? technicalSkills
          : baseline.extractedInfo.technicalSkills,
      softSkills:
        softSkills.length > 0 ? softSkills : baseline.extractedInfo.softSkills,
      workExperience:
        workExperience.length > 0
          ? workExperience
          : baseline.extractedInfo.workExperience,
      projects: projects.length > 0 ? projects : baseline.extractedInfo.projects,
      certifications:
        certifications.length > 0
          ? certifications
          : baseline.extractedInfo.certifications,
    };

    const scoring = computeTransparentAtsScore({
      text: resumeText,
      email: finalInfo.email,
      phone: finalInfo.phone,
      education: finalInfo.education,
      technicalSkills: finalInfo.technicalSkills,
      softSkills: finalInfo.softSkills,
      workExperience: finalInfo.workExperience,
      projects: finalInfo.projects,
      certifications: finalInfo.certifications,
    });

    const aiSkills = aiResult.skillsAnalysis || {};
    const rawPct = Number(aiSkills.skillMatchPercentage);
    const skillMatchPercentage = Number.isFinite(rawPct)
      ? Math.max(0, Math.min(100, Math.round(rawPct)))
      : baseline.skillsAnalysis.skillMatchPercentage;

    const aiSuggestions = aiResult.suggestions || {};

    return {
      extractedInfo: finalInfo,
      atsScore: scoring.atsScore,
      rating: getScoreRating(scoring.atsScore),
      scoreBreakdown: scoring.scoreBreakdown,
      scoringMethodology: baseline.scoringMethodology,
      disclaimer: scoring.disclaimer,
      skillsAnalysis: {
        detectedTechnicalSkills: finalInfo.technicalSkills,
        detectedSoftSkills: finalInfo.softSkills,
        missingSkills:
          asStringArray(aiSkills.missingSkills).length > 0
            ? asStringArray(aiSkills.missingSkills)
            : baseline.skillsAnalysis.missingSkills,
        recommendedSkills:
          asStringArray(aiSkills.recommendedSkills).length > 0
            ? asStringArray(aiSkills.recommendedSkills)
            : baseline.skillsAnalysis.recommendedSkills,
        skillMatchPercentage,
      },
      suggestions: {
        formatting: aiSuggestions.formatting || baseline.suggestions.formatting,
        grammar: aiSuggestions.grammar || baseline.suggestions.grammar,
        professionalSummary:
          aiSuggestions.professionalSummary || baseline.suggestions.professionalSummary,
        skillsSection:
          aiSuggestions.skillsSection || baseline.suggestions.skillsSection,
        projects: aiSuggestions.projects || baseline.suggestions.projects,
        experience: aiSuggestions.experience || baseline.suggestions.experience,
        atsOptimization:
          aiSuggestions.atsOptimization || baseline.suggestions.atsOptimization,
      },
      analysisSource: `Gemini AI (${env.geminiModel}) + Transparent ATS Rubric`,
    };
  } catch (error) {
    console.warn('Gemini AI fallback activated:', error.message);
    return {
      ...baseline,
      analysisSource: 'Rule-based ATS Engine (AI fallback)',
    };
  }
}

async function matchResumeAgainstJob(resumeText, jobDescription) {
  const baseline = matchResumeWithJobRuleBased(resumeText, jobDescription);

  if (!env.geminiApiKey) {
    return baseline;
  }

  const prompt = `Compare the resume text against the job description below.
CRITICAL RULES:
1. Only list matchingKeywords that genuinely appear (or clear equivalent skill names) in the resume text.
2. Only list missingKeywords that are requested in the job description and missing from the resume.
3. Do not fabricate experience or guarantee selection.
4. Return valid JSON matching this exact structure:
{
  "matchingKeywords": string[],
  "missingKeywords": string[],
  "matchPercentage": number,
  "suggestions": string[]
}

RESUME TEXT:
"""
${resumeText.slice(0, 8000)}
"""

JOB DESCRIPTION:
"""
${jobDescription.slice(0, 6000)}
"""`;

  try {
    const aiResult = await callGeminiJson(prompt);
    if (!aiResult || typeof aiResult !== 'object') {
      return baseline;
    }

    const matchingKeywords = asStringArray(aiResult.matchingKeywords);
    const missingKeywords = asStringArray(aiResult.missingKeywords);
    const suggestions = asStringArray(aiResult.suggestions);
    const rawPct = Number(aiResult.matchPercentage);

    return {
      matchingKeywords:
        matchingKeywords.length > 0 ? matchingKeywords : baseline.matchingKeywords,
      missingKeywords:
        missingKeywords.length > 0 ? missingKeywords : baseline.missingKeywords,
      matchPercentage: Number.isFinite(rawPct)
        ? Math.max(0, Math.min(100, Math.round(rawPct)))
        : baseline.matchPercentage,
      suggestions: suggestions.length > 0 ? suggestions : baseline.suggestions,
      disclaimer: baseline.disclaimer,
      matchSource: `Gemini AI (${env.geminiModel})`,
    };
  } catch (error) {
    console.warn('Gemini JD match fallback activated:', error.message);
    return baseline;
  }
}

module.exports = {
  analyzeResumeText,
  matchResumeAgainstJob,
};
