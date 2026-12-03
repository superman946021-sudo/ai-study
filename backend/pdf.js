// PDF text extraction with Mozilla PDF.js (pdfjs-dist) + chunking for large PDFs.

const fs = require('fs');

// pdfjs-dist is an ES module, so it is loaded with a dynamic import() from this CommonJS file.
let pdfjsPromise = null;
const loadPdfjs = () => (pdfjsPromise ||= import('pdfjs-dist/legacy/build/pdf.mjs'));

const MIN_TEXT_CHARS = 200;

function cleanText(text) {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function extractPdfText(filePath) {
  const buffer = await fs.promises.readFile(filePath);
  if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
    throw Object.assign(new Error('This file is not a valid PDF.'), { status: 400 });
  }

  const pdfjs = await loadPdfjs();
  let pdf;
  const pageTexts = [];
  try {
    pdf = await pdfjs.getDocument({
      data: new Uint8Array(buffer),
      isEvalSupported: false,
      disableFontFace: true,
      useSystemFonts: false,
      verbosity: 0,
    }).promise;
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();
      let pageText = '';
      for (const item of content.items) {
        if (typeof item.str !== 'string') continue;
        pageText += item.str + (item.hasEOL ? '\n' : ' ');
      }
      pageTexts.push(pageText);
      page.cleanup();
    }
  } catch (err) {
    const msg = err?.name === 'PasswordException' || /password|encrypt/i.test(err?.message || '')
      ? 'This PDF is password-protected. Please remove the password and upload again.'
      : `Could not read this PDF (${err?.message || 'unknown error'}).`;
    throw Object.assign(new Error(msg), { status: 400 });
  } finally {
    if (pdf) await pdf.destroy().catch(() => {});
  }

  const pages = pageTexts.length;
  const text = cleanText(pageTexts.join('\n\n'));
  if (text.length < MIN_TEXT_CHARS) {
    throw Object.assign(
      new Error('Almost no text was found in this PDF. It is probably a scanned image. Please use a PDF with selectable text (or run OCR on it first).'),
      { status: 422 }
    );
  }
  return { text, pages };
}

// Split text into chunks of roughly `size` characters, breaking at paragraph or sentence boundaries.
function chunkText(text, size = Number(process.env.CHUNK_SIZE) || 12000) {
  const chunks = [];
  let rest = text;
  while (rest.length > size) {
    let cut = rest.lastIndexOf('\n\n', size);
    if (cut < size * 0.5) cut = rest.lastIndexOf('. ', size);
    if (cut < size * 0.5) cut = rest.lastIndexOf(' ', size);
    if (cut <= 0) cut = size;
    chunks.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1);
  }
  if (rest.trim()) chunks.push(rest.trim());
  return chunks;
}

module.exports = { extractPdfText, chunkText };
