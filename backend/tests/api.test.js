const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const TEST_DATA_DIR = path.resolve(__dirname, '../data');
const TEST_UPLOADS_DIR = path.resolve(__dirname, '../uploads');

function createMinimalResumePdf(lines) {
  const escaped = lines.map((l) =>
    l.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  );
  const textOps = escaped
    .map((line, i) => `${i === 0 ? '72 720 Td' : '0 -18 Td'} (${line}) Tj`)
    .join(' ');
  const streamContent = `BT /F1 12 Tf ${textOps} ET`;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

test('Smart Resume Analyzer Backend API end-to-end flow', async () => {
  // Ensure clean local JSON test state
  const usersJson = path.join(TEST_DATA_DIR, 'users.json');
  const resumesJson = path.join(TEST_DATA_DIR, 'resumes.json');
  const hadUsers = fs.existsSync(usersJson);
  const hadResumes = fs.existsSync(resumesJson);
  const prevUsers = hadUsers ? fs.readFileSync(usersJson, 'utf8') : null;
  const prevResumes = hadResumes ? fs.readFileSync(resumesJson, 'utf8') : null;

  const { connectDatabase } = require('../src/config/db');
  await connectDatabase();
  const app = require('../src/app');

  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.equal(healthData.status, 'ok');

    // 2. Register user
    const uniqueEmail = `student_${Date.now()}@example.com`;
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav Sharma',
        email: uniqueEmail,
        password: 'password123',
        targetRole: 'Software Engineer',
      }),
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.ok(regData.token);
    assert.equal(regData.user.email, uniqueEmail);

    // 3. Login user
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: uniqueEmail,
        password: 'password123',
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    const token = loginData.token;
    assert.ok(token);

    // 4. Reject spoofed non-PDF file
    const badForm = new FormData();
    badForm.append(
      'resume',
      new Blob(['NOT A REAL PDF'], { type: 'application/pdf' }),
      'fake.pdf'
    );
    const badUploadRes = await fetch(`${baseUrl}/resume/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: badForm,
    });
    assert.equal(badUploadRes.status, 400);

    // 5. Upload real PDF resume
    const pdfBuffer = createMinimalResumePdf([
      'Aarav Sharma',
      'aarav.sharma@example.com | +91 9876543210 | github.com/aarav',
      'EDUCATION',
      'B.Tech in Computer Science and Engineering, 2022 - 2026',
      'TECHNICAL SKILLS',
      'JavaScript, React Native, Expo, Node.js, Express.js, MongoDB, Git, REST API',
      'SOFT SKILLS',
      'Communication, Teamwork, Problem Solving',
      'PROJECTS',
      'Smart Resume Analyzer - Built mobile app serving 200+ students and improved speed by 35%',
      'CERTIFICATIONS',
      'AWS Cloud Practitioner',
    ]);

    const uploadForm = new FormData();
    uploadForm.append(
      'resume',
      new Blob([pdfBuffer], { type: 'application/pdf' }),
      'aarav_resume.pdf'
    );
    const uploadRes = await fetch(`${baseUrl}/resume/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: uploadForm,
    });
    const uploadData = await uploadRes.json();
    assert.equal(uploadRes.status, 201, `Upload failed: ${JSON.stringify(uploadData)}`);
    const resumeId = uploadData.resume.id;
    assert.equal(uploadData.resume.originalFileName, 'aarav_resume.pdf');

    // 6. Analyze resume
    const analyzeRes = await fetch(`${baseUrl}/resume/analyze`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ resumeId, targetRole: 'Software Engineer' }),
    });
    assert.equal(analyzeRes.status, 200);
    const analyzeData = await analyzeRes.json();
    const analysis = analyzeData.resume.analysis;
    assert.equal(analysis.extractedInfo.email, 'aarav.sharma@example.com');
    assert.ok(analysis.extractedInfo.technicalSkills.includes('JavaScript'));
    assert.ok(analysis.atsScore >= 50 && analysis.atsScore <= 100);
    assert.ok(Array.isArray(analysis.scoreBreakdown));
    assert.equal(analysis.scoreBreakdown.length, 5);

    // 7. Match with Job Description
    const matchRes = await fetch(`${baseUrl}/resume/match`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        resumeId,
        jobTitle: 'Junior Mobile Engineer',
        jobDescription:
          'Looking for a React Native and JavaScript developer familiar with Expo, Node.js, REST API, Docker, and TypeScript.',
      }),
    });
    assert.equal(matchRes.status, 200);
    const matchData = await matchRes.json();
    assert.ok(matchData.match.matchingKeywords.includes('JavaScript'));
    assert.ok(matchData.match.missingKeywords.includes('Docker'));
    assert.ok(matchData.match.matchPercentage > 0);

    // 8. Fetch history & single report
    const historyRes = await fetch(`${baseUrl}/resume/history`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(historyRes.status, 200);
    const historyData = await historyRes.json();
    assert.ok(historyData.resumes.some((r) => r.id === resumeId));

    const detailRes = await fetch(`${baseUrl}/resume/${resumeId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(detailRes.status, 200);

    // 9. Delete resume
    const deleteRes = await fetch(`${baseUrl}/resume/${resumeId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(deleteRes.status, 200);

    const afterDeleteRes = await fetch(`${baseUrl}/resume/${resumeId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(afterDeleteRes.status, 404);
  } finally {
    server.close();
    if (hadUsers) {
      fs.writeFileSync(usersJson, prevUsers, 'utf8');
    } else if (fs.existsSync(usersJson)) {
      fs.unlinkSync(usersJson);
    }
    if (hadResumes) {
      fs.writeFileSync(resumesJson, prevResumes, 'utf8');
    } else if (fs.existsSync(resumesJson)) {
      fs.unlinkSync(resumesJson);
    }
    if (fs.existsSync(TEST_UPLOADS_DIR)) {
      const files = fs.readdirSync(TEST_UPLOADS_DIR);
      for (const f of files) {
        fs.unlinkSync(path.join(TEST_UPLOADS_DIR, f));
      }
    }
  }
});
