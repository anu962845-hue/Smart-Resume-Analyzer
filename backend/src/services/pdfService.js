const fs = require('fs');
const pdfParse = require('pdf-parse');

function isValidPdfSignature(buffer) {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

async function extractPdfContent(filePath) {
  const buffer = await fs.promises.readFile(filePath);

  if (!isValidPdfSignature(buffer)) {
    const error = new Error('Uploaded file is not a valid PDF document.');
    error.statusCode = 400;
    throw error;
  }

  let parsed;
  try {
    // Convert to a standalone Uint8Array (byteOffset === 0) because pdf-parse's PDF.js
    // reads .buffer directly and fails on Node pooled small Buffers.
    parsed = await pdfParse(Uint8Array.from(buffer));
  } catch (err) {
    const error = new Error(
      'Unable to read this PDF file. Please upload a valid, unencrypted PDF resume.'
    );
    error.statusCode = 400;
    throw error;
  }
  const text = (parsed.text || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!text || text.length < 20) {
    const error = new Error(
      'Could not extract readable text from this PDF. Please upload a text-based PDF resume (not a scanned image).'
    );
    error.statusCode = 400;
    throw error;
  }

  return {
    text,
    pageCount: parsed.numpages || 1,
  };
}

module.exports = {
  isValidPdfSignature,
  extractPdfContent,
};
