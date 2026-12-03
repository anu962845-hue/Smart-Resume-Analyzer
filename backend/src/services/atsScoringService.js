const TECHNICAL_SKILLS = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C',
  'C++',
  'C#',
  'Go',
  'Rust',
  'Kotlin',
  'Swift',
  'React',
  'React Native',
  'Expo',
  'Next.js',
  'Node.js',
  'Express.js',
  'Express',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'Bootstrap',
  'Redux',
  'MongoDB',
  'Mongoose',
  'PostgreSQL',
  'MySQL',
  'SQLite',
  'Firebase',
  'Redis',
  'REST API',
  'GraphQL',
  'Git',
  'GitHub',
  'Docker',
  'Kubernetes',
  'AWS',
  'Azure',
  'Google Cloud',
  'Linux',
  'Machine Learning',
  'Deep Learning',
  'TensorFlow',
  'PyTorch',
  'Scikit-learn',
  'Pandas',
  'NumPy',
  'Data Structures',
  'Algorithms',
  'OOP',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'JWT',
  'Jest',
  'CI/CD',
  'Figma',
];

const SOFT_SKILLS = [
  'Communication',
  'Teamwork',
  'Leadership',
  'Problem Solving',
  'Critical Thinking',
  'Time Management',
  'Adaptability',
  'Collaboration',
  'Presentation',
  'Analytical Thinking',
  'Attention to Detail',
  'Project Management',
  'Mentoring',
  'Agile',
];

const ROLE_SKILL_RECOMMENDATIONS = {
  'Software Engineer': [
    'Data Structures',
    'Algorithms',
    'Git',
    'REST API',
    'SQL',
    'Docker',
    'Unit Testing',
    'System Design',
  ],
  'Mobile App Developer': [
    'React Native',
    'Expo',
    'JavaScript',
    'TypeScript',
    'REST API',
    'Firebase',
    'Git',
    'AsyncStorage',
  ],
  'Full Stack Developer': [
    'React',
    'Node.js',
    'Express.js',
    'MongoDB',
    'PostgreSQL',
    'REST API',
    'Docker',
    'Git',
  ],
  'Data Analyst / ML Engineer': [
    'Python',
    'SQL',
    'Pandas',
    'NumPy',
    'Scikit-learn',
    'Machine Learning',
    'Data Visualization',
    'Git',
  ],
};

const ACTION_VERBS = [
  'built',
  'developed',
  'designed',
  'implemented',
  'created',
  'engineered',
  'optimized',
  'reduced',
  'increased',
  'improved',
  'launched',
  'led',
  'deployed',
  'integrated',
  'automated',
  'architected',
  'resolved',
  'tested',
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'may', 'might', 'must',
  'can', 'this', 'that', 'these', 'those', 'we', 'you', 'they', 'it', 'its', 'our', 'your',
  'their', 'who', 'which', 'what', 'when', 'where', 'how', 'all', 'any', 'both', 'each',
  'more', 'most', 'other', 'some', 'such', 'into', 'over', 'after', 'about', 'using',
  'experience', 'years', 'year', 'work', 'working', 'role', 'team', 'company', 'strong',
  'good', 'knowledge', 'skills', 'ability', 'responsibilities', 'requirements', 'preferred',
  'required', 'looking', 'candidate', 'job', 'description', 'including', 'well', 'etc',
]);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsSkill(text, skill) {
  const escaped = escapeRegex(skill);
  const pattern = new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, 'i');
  return pattern.test(text);
}

function extractSectionLines(text, headings) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const results = [];
  let capturing = false;
  const allSectionStoppers = [
    'education',
    'skills',
    'technical skills',
    'experience',
    'work experience',
    'internship',
    'internships',
    'projects',
    'certifications',
    'certificates',
    'achievements',
    'summary',
    'objective',
    'languages',
    'hobbies',
  ];

  for (const line of lines) {
    const normalized = line.toLowerCase().replace(/[:\-|]/g, '').trim();
    const isTargetHeading = headings.some(
      (h) => normalized === h || normalized.startsWith(`${h} `)
    );
    const isOtherHeading =
      !isTargetHeading &&
      line.length < 40 &&
      allSectionStoppers.some((s) => normalized === s);

    if (isTargetHeading) {
      capturing = true;
      continue;
    }
    if (capturing && isOtherHeading) {
      break;
    }
    if (capturing) {
      results.push(line);
      if (results.length >= 10) break;
    }
  }
  return results;
}

function getScoreRating(score) {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Very Good';
  if (score >= 50) return 'Needs Improvement';
  return 'Poor';
}

function computeTransparentAtsScore({
  text,
  email,
  phone,
  education,
  technicalSkills,
  softSkills,
  workExperience,
  projects,
  certifications,
}) {
  const lower = text.toLowerCase();
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  // 1. Contact Info (15 pts)
  let contactPoints = 0;
  if (email) contactPoints += 7;
  if (phone) contactPoints += 5;
  if (/linkedin\.com|github\.com|portfolio/i.test(text)) contactPoints += 3;

  // 2. Standard Sections (25 pts)
  let sectionPoints = 0;
  if (education.length > 0 || /education|b\.tech|bachelor|university|college/i.test(lower)) {
    sectionPoints += 7;
  }
  if (technicalSkills.length > 0 || /skills/i.test(lower)) {
    sectionPoints += 6;
  }
  if (workExperience.length > 0 || /experience|internship/i.test(lower)) {
    sectionPoints += 6;
  }
  if (projects.length > 0 || /projects/i.test(lower)) {
    sectionPoints += 6;
  }

  // 3. Skills Coverage (25 pts)
  const techCount = technicalSkills.length;
  const softCount = softSkills.length;
  const techPts = Math.min(18, techCount * 2);
  const softPts = Math.min(7, softCount * 2 + (certifications.length > 0 ? 1 : 0));
  const skillsPoints = Math.min(25, techPts + softPts);

  // 4. Impact Metrics & Action Verbs (20 pts)
  const metricMatches = text.match(/(\d+%|\$\d+|\d+\+|\d+x|\d+\s*(users|requests|ms|hours|projects))/gi) || [];
  const verbCount = ACTION_VERBS.filter((verb) =>
    new RegExp(`\\b${verb}\\b`, 'i').test(text)
  ).length;
  const impactPoints = Math.min(
    20,
    Math.min(10, metricMatches.length * 3) + Math.min(10, verbCount * 2)
  );

  // 5. Length & Readability (15 pts)
  let readabilityPoints = 0;
  if (wordCount >= 180 && wordCount <= 900) {
    readabilityPoints += 10;
  } else if (wordCount >= 100 && wordCount <= 1200) {
    readabilityPoints += 6;
  } else {
    readabilityPoints += 3;
  }
  const hasBulletsOrLines = text.split('\n').length >= 12;
  if (hasBulletsOrLines) readabilityPoints += 5;

  const totalScore = Math.max(
    0,
    Math.min(100, contactPoints + sectionPoints + skillsPoints + impactPoints + readabilityPoints)
  );

  const scoreBreakdown = [
    {
      category: 'Contact & Links',
      score: contactPoints,
      maxScore: 15,
      details:
        contactPoints >= 12
          ? 'Email, phone, and professional profile links detected.'
          : 'Add email, phone number, and GitHub/LinkedIn links.',
    },
    {
      category: 'Core Sections',
      score: sectionPoints,
      maxScore: 25,
      details:
        sectionPoints >= 20
          ? 'Standard ATS headings (Education, Skills, Projects/Experience) detected.'
          : 'Ensure clear headings for Education, Skills, Experience, and Projects.',
    },
    {
      category: 'Skills Depth',
      score: skillsPoints,
      maxScore: 25,
      details: `${techCount} technical skills and ${softCount} soft skills identified in text.`,
    },
    {
      category: 'Impact & Action Verbs',
      score: impactPoints,
      maxScore: 20,
      details:
        metricMatches.length > 0
          ? `Found ${metricMatches.length} quantifiable metrics and ${verbCount} strong action verbs.`
          : 'Add measurable outcomes (%, latency, users) and action verbs to project/work bullets.',
    },
    {
      category: 'Length & Readability',
      score: readabilityPoints,
      maxScore: 15,
      details: `Extracted ${wordCount} words in an ATS-readable structure.`,
    },
  ];

  return {
    atsScore: totalScore,
    rating: getScoreRating(totalScore),
    scoreBreakdown,
    wordCount,
    disclaimer:
      'ATS scores reflect text extractability, standard section coverage, and keyword alignment. They are advisory only and do not guarantee interview or job selection.',
  };
}

function buildRuleBasedAnalysis(text, targetRole = 'Software Engineer') {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4}/);

  let candidateName = null;
  if (lines.length > 0) {
    const firstLine = lines[0];
    if (
      firstLine.length >= 3 &&
      firstLine.length <= 50 &&
      !/@/.test(firstLine) &&
      !/\d{4}/.test(firstLine) &&
      !/resume|curriculum vitae|cv/i.test(firstLine)
    ) {
      candidateName = firstLine;
    }
  }

  const technicalSkills = TECHNICAL_SKILLS.filter((skill) => containsSkill(text, skill));
  const softSkills = SOFT_SKILLS.filter((skill) => containsSkill(text, skill));

  const education = extractSectionLines(text, ['education', 'academic background', 'qualification']);
  const workExperience = extractSectionLines(text, [
    'work experience',
    'experience',
    'internships',
    'internship',
    'employment',
  ]);
  const projects = extractSectionLines(text, ['projects', 'personal projects', 'academic projects']);
  const certifications = extractSectionLines(text, ['certifications', 'certificates', 'licenses']);

  const recommendedPool =
    ROLE_SKILL_RECOMMENDATIONS[targetRole] || ROLE_SKILL_RECOMMENDATIONS['Software Engineer'];

  const lowerSkills = new Set(technicalSkills.map((s) => s.toLowerCase()));
  const missingSkills = recommendedPool.filter((s) => !lowerSkills.has(s.toLowerCase()));
  const recommendedSkills = missingSkills.slice(0, 6);

  const skillMatchPercentage =
    recommendedPool.length > 0
      ? Math.round(
          ((recommendedPool.length - missingSkills.length) / recommendedPool.length) * 100
        )
      : 0;

  const scoring = computeTransparentAtsScore({
    text,
    email: emailMatch ? emailMatch[0] : null,
    phone: phoneMatch ? phoneMatch[0].trim() : null,
    education,
    technicalSkills,
    softSkills,
    workExperience,
    projects,
    certifications,
  });

  const suggestions = {
    formatting:
      scoring.wordCount < 200
        ? 'Your resume appears brief. Expand project descriptions and responsibilities using clear bullet points.'
        : 'Keep a clean single-column layout with consistent section headings and standard fonts.',
    grammar:
      'Start every bullet point with a past-tense or present-tense action verb and avoid first-person pronouns (I, my).',
    professionalSummary:
      /summary|objective|profile/i.test(text)
        ? 'Tailor your professional summary in 2–3 lines to highlight your core stack and target role.'
        : 'Add a concise 2–3 line Professional Summary at the top highlighting your degree, primary skills, and target role.',
    skillsSection:
      missingSkills.length > 0
        ? `Consider adding relevant skills you actually know from: ${missingSkills.slice(0, 4).join(', ')}.`
        : 'Your technical skills section covers core role keywords well. Group skills by Languages, Frameworks, and Tools.',
    projects:
      projects.length > 0
        ? 'Include tech stack, your specific contribution, and measurable results (latency, users, accuracy) for each project.'
        : 'Add 2–3 strong technical projects with live/GitHub links and problem-solution-impact bullet points.',
    experience:
      workExperience.length > 0
        ? 'Quantify internship or work achievements with numbers, percentages, or scale metrics.'
        : 'If you have no formal work experience yet, highlight internships, open-source work, hackathons, or leadership roles.',
    atsOptimization:
      'Use standard headings (Education, Skills, Experience, Projects, Certifications) and avoid tables, text boxes, or icons inside the PDF.',
  };

  return {
    extractedInfo: {
      candidateName,
      email: emailMatch ? emailMatch[0] : null,
      phone: phoneMatch ? phoneMatch[0].trim() : null,
      education,
      technicalSkills,
      softSkills,
      workExperience,
      projects,
      certifications,
    },
    atsScore: scoring.atsScore,
    rating: scoring.rating,
    scoreBreakdown: scoring.scoreBreakdown,
    scoringMethodology:
      'Transparent 100-point rubric: Contact & Links (15), Core Sections (25), Skills Depth (25), Impact & Action Verbs (20), Length & Readability (15).',
    disclaimer: scoring.disclaimer,
    skillsAnalysis: {
      detectedTechnicalSkills: technicalSkills,
      detectedSoftSkills: softSkills,
      missingSkills,
      recommendedSkills,
      skillMatchPercentage,
    },
    suggestions,
    analysisSource: 'Rule-based ATS Engine',
  };
}

function extractKeywordsFromJobDescription(jdText) {
  const matchedKnownSkills = [...TECHNICAL_SKILLS, ...SOFT_SKILLS].filter((skill) =>
    containsSkill(jdText, skill)
  );

  const tokens = jdText
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

  const freq = new Map();
  for (const token of tokens) {
    freq.set(token, (freq.get(token) || 0) + 1);
  }

  const topTerms = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([term]) => term);

  const seenLower = new Set();
  const combined = [];
  for (const item of [...matchedKnownSkills, ...topTerms]) {
    const key = item.toLowerCase();
    if (!seenLower.has(key)) {
      seenLower.add(key);
      combined.push(item);
    }
  }
  return combined.slice(0, 25);
}

function matchResumeWithJobRuleBased(resumeText, jobDescription) {
  const keywords = extractKeywordsFromJobDescription(jobDescription);
  const matchingKeywords = [];
  const missingKeywords = [];

  for (const kw of keywords) {
    if (containsSkill(resumeText, kw)) {
      matchingKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const matchPercentage =
    keywords.length > 0 ? Math.round((matchingKeywords.length / keywords.length) * 100) : 0;

  const suggestions = [];
  if (missingKeywords.length > 0) {
    suggestions.push(
      `Review missing job keywords (${missingKeywords.slice(0, 6).join(', ')}) and incorporate only the ones that accurately reflect your experience.`
    );
  }
  if (matchPercentage < 60) {
    suggestions.push(
      'Align your project descriptions and summary phrasing with the terminology used in the job description.'
    );
  } else {
    suggestions.push(
      'Strong baseline keyword overlap. Emphasize measurable outcomes related to the matching skills at the top of your resume.'
    );
  }
  suggestions.push(
    'Do not add skills you have not practiced; instead, build a small project or review fundamentals for key missing skills.'
  );

  return {
    matchingKeywords,
    missingKeywords,
    matchPercentage,
    suggestions,
    disclaimer:
      'Keyword match percentage measures textual overlap with the pasted job description and does not guarantee selection.',
    matchSource: 'Rule-based Keyword Matcher',
  };
}

module.exports = {
  getScoreRating,
  computeTransparentAtsScore,
  buildRuleBasedAnalysis,
  matchResumeWithJobRuleBased,
};
