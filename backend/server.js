// Express server: REST API + serves the frontend.
// Start with:  npm start   then open http://localhost:3000

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const fs = require('fs');
const express = require('express');
const multer = require('multer');

const storage = require('./storage');
const { extractPdfText, chunkText } = require('./pdf');
const ai = require('./ai');
const { evaluateAnswer } = require('./evaluation');
const practice = require('./practice');

const PORT = Number(process.env.PORT) || 3000;
const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB) || 30;
const MAX_CHUNKS = Number(process.env.MAX_CHUNKS) || 25;
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------- helpers ----------
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function requireDoc(id) {
  if (!storage.isValidId(id)) throw new HttpError(400, 'Invalid document id.');
  const doc = storage.getDocument(id);
  if (!doc) throw new HttpError(404, 'Document not found.');
  return doc;
}

function requireSession(id) {
  if (!storage.isValidId(id)) throw new HttpError(400, 'Invalid session id.');
  const s = storage.getSession(id);
  if (!s) throw new HttpError(404, 'Session not found.');
  return s;
}

function docSummary(d) {
  return {
    id: d.id,
    name: d.name,
    size: d.size,
    pages: d.pages,
    textLength: d.textLength,
    status: d.status,
    progress: d.progress || null,
    error: d.error || null,
    warning: d.warning || null,
    chapterCount: d.notes?.chapters?.length || 0,
    questionCount: d.questions?.length || 0,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
  };
}

function sessionSummary(s) {
  const done = s.attempts.filter((a) => !a.skipped);
  return {
    id: s.id,
    title: s.title,
    docId: s.docId,
    docName: s.docName,
    mode: s.mode,
    modeLabel: practice.MODES[s.mode],
    chapter: s.chapter,
    status: s.status,
    answered: done.length,
    averageScore: done.length ? Math.round(done.reduce((a, b) => a + b.result.score, 0) / done.length) : null,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}

function sessionFull(s) {
  const doc = storage.getDocument(s.docId);
  return { ...sessionSummary(s), messages: s.messages, currentQuestionId: s.currentQuestionId, answeredCurrent: s.answeredCurrent, progress: practice.progressFor(s, doc) };
}

const mask = (key) => (key ? `••••${key.slice(-4)}` : '');

// ---------- settings ----------
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/settings', (req, res) => {
  const c = storage.getConfig();
  res.json({
    provider: c.provider,
    geminiModel: c.geminiModel,
    claudeModel: c.claudeModel,
    gemini: { configured: Boolean(c.geminiApiKey), masked: mask(c.geminiApiKey), source: c.keySource.gemini },
    claude: { configured: Boolean(c.claudeApiKey), masked: mask(c.claudeApiKey), source: c.keySource.claude },
  });
});

app.put('/api/settings', (req, res) => {
  const b = req.body || {};
  const patch = {};
  if (b.provider !== undefined) {
    if (!['gemini', 'claude'].includes(b.provider)) throw new HttpError(400, 'Provider must be "gemini" or "claude".');
    patch.provider = b.provider;
  }
  for (const [field, label] of [['geminiModel', 'Gemini model'], ['claudeModel', 'Claude model']]) {
    if (b[field] === undefined) continue;
    const v = String(b[field]).trim();
    if (!/^[\w.\-:/]{1,100}$/.test(v)) throw new HttpError(400, `${label} name looks invalid.`);
    patch[field] = v;
  }
  for (const field of ['geminiApiKey', 'claudeApiKey']) {
    if (b[field] === null) { patch[field] = null; continue; } // remove saved key
    if (typeof b[field] !== 'string' || !b[field].trim()) continue; // empty = keep current
    const v = b[field].trim();
    if (v.length < 10 || v.length > 300 || /\s/.test(v)) throw new HttpError(400, 'That API key does not look valid.');
    patch[field] = v;
  }
  storage.saveConfig(patch);
  res.json({ ok: true });
});

app.post('/api/settings/test', wrap(async (req, res) => {
  const provider = req.body?.provider;
  if (provider && !['gemini', 'claude'].includes(provider)) throw new HttpError(400, 'Unknown provider.');
  res.json(await ai.testConnection(provider));
}));

// ---------- documents ----------
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, `${storage.newId()}.pdf`),
  }),
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = file.mimetype === 'application/pdf' || /\.pdf$/i.test(file.originalname);
    cb(ok ? null : new HttpError(400, 'Only PDF files are allowed.'), ok);
  },
});

app.post('/api/documents', upload.single('pdf'), wrap(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Please choose a PDF file to upload.');
  try {
    const { text, pages } = await extractPdfText(req.file.path);
    const id = path.basename(req.file.filename, '.pdf');
    const name = Buffer.from(req.file.originalname, 'latin1').toString('utf8').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 150);
    storage.saveText(id, text);
    const doc = storage.addDocument({
      id,
      name,
      fileName: req.file.filename,
      size: req.file.size,
      pages,
      textLength: text.length,
      status: 'extracted',
      progress: null,
      error: null,
      notes: null,
      questions: [],
      createdAt: storage.now(),
      updatedAt: storage.now(),
    });
    res.status(201).json({ ...docSummary(doc), preview: text.slice(0, 600), chunks: chunkText(text).length });
  } catch (err) {
    fs.rmSync(req.file.path, { force: true });
    throw err;
  }
}));

app.get('/api/documents', (req, res) => res.json(storage.listDocuments().map(docSummary)));

app.get('/api/documents/:id', (req, res) => {
  const doc = requireDoc(req.params.id);
  res.json({ ...docSummary(doc), notes: doc.notes, questions: doc.questions, chapters: practice.chaptersOf(doc), meta: doc.meta || null });
});

app.delete('/api/documents/:id', (req, res) => {
  const doc = requireDoc(req.params.id);
  if (doc.status === 'processing') throw new HttpError(409, 'Wait for notes generation to finish before deleting.');
  fs.rmSync(path.join(UPLOAD_DIR, doc.fileName), { force: true });
  storage.deleteDocument(doc.id);
  res.json({ ok: true });
});

// Starts notes generation in the background. The frontend polls GET /api/documents/:id for progress.
app.post('/api/documents/:id/notes', (req, res) => {
  const doc = requireDoc(req.params.id);
  if (doc.status === 'processing') throw new HttpError(409, 'Notes are already being generated for this document.');
  const text = storage.readText(doc.id);
  if (!text) throw new HttpError(500, 'Extracted text for this document is missing. Please upload the PDF again.');

  const cfg = storage.getConfig();
  const key = cfg.provider === 'claude' ? cfg.claudeApiKey : cfg.geminiApiKey;
  if (!key) throw new HttpError(400, `No API key set for ${cfg.provider === 'claude' ? 'Claude' : 'Gemini'}. Add one in Settings first.`);

  let chunks = chunkText(text);
  let warning = null;
  if (chunks.length > MAX_CHUNKS) {
    warning = `This PDF is very large, so only the first ${MAX_CHUNKS} of ${chunks.length} parts were processed. Increase MAX_CHUNKS in .env to process more.`;
    chunks = chunks.slice(0, MAX_CHUNKS);
  }

  storage.updateDocument(doc.id, { status: 'processing', error: null, warning, progress: { done: 0, total: chunks.length } });
  res.status(202).json(docSummary(storage.getDocument(doc.id)));

  ai.generateStudyMaterial({
    docName: doc.name,
    chunks,
    onProgress: (done, total) => storage.updateDocument(doc.id, { progress: { done, total } }),
  })
    .then(({ notes, questions, provider, model }) => {
      if (!storage.getDocument(doc.id)) return;
      if (!questions.length && !notes.chapters.length) {
        storage.updateDocument(doc.id, { status: 'error', progress: null, error: 'The AI could not find study content in this PDF.' });
        return;
      }
      storage.updateDocument(doc.id, {
        status: 'ready', progress: null, notes, questions,
        meta: { provider, model, generatedAt: storage.now(), parts: chunks.length },
      });
      console.log(`[notes] "${doc.name}": ${notes.chapters.length} chapters, ${questions.length} questions`);
    })
    .catch((err) => {
      console.error(`[notes] "${doc.name}" failed:`, err.message);
      if (!storage.getDocument(doc.id)) return;
      storage.updateDocument(doc.id, { status: doc.notes ? 'ready' : 'error', progress: null, error: err.message });
    });
});

// ---------- practice sessions ----------
app.get('/api/sessions', (req, res) => {
  let list = storage.listSessions();
  if (req.query.docId) list = list.filter((s) => s.docId === req.query.docId);
  res.json([...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(sessionSummary));
});

app.post('/api/sessions', (req, res) => {
  const { docId, mode, chapter, mockSize } = req.body || {};
  const doc = requireDoc(docId);
  if (doc.status !== 'ready') throw new HttpError(400, 'Generate AI notes for this document before practicing.');
  const session = practice.createSession({ doc, mode, chapter, mockSize });
  practice.nextQuestion(session, doc);
  storage.addSession(session);
  res.status(201).json(sessionFull(session));
});

app.get('/api/sessions/:id', (req, res) => res.json(sessionFull(requireSession(req.params.id))));

app.patch('/api/sessions/:id', (req, res) => {
  const s = requireSession(req.params.id);
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title || title.length > 120) throw new HttpError(400, 'Title must be 1–120 characters.');
  s.title = title;
  storage.touchSession(s);
  res.json(sessionSummary(s));
});

app.delete('/api/sessions/:id', (req, res) => {
  const s = requireSession(req.params.id);
  storage.deleteSession(s.id);
  res.json({ ok: true });
});

app.post('/api/sessions/:id/next', (req, res) => {
  const s = requireSession(req.params.id);
  const doc = storage.getDocument(s.docId);
  if (!doc) throw new HttpError(404, 'The document for this session was deleted.');
  practice.nextQuestion(s, doc);
  storage.touchSession(s);
  res.json(sessionFull(s));
});

const evaluating = new Set();

app.post('/api/sessions/:id/answer', wrap(async (req, res) => {
  const s = requireSession(req.params.id);
  const doc = storage.getDocument(s.docId);
  if (!doc) throw new HttpError(404, 'The document for this session was deleted.');
  if (s.status === 'completed') throw new HttpError(400, 'This session is finished.');
  if (!s.currentQuestionId || s.answeredCurrent) throw new HttpError(400, 'There is no question waiting for an answer. Click "Next question".');

  const answer = typeof req.body?.answer === 'string' ? req.body.answer.trim() : '';
  if (!answer) throw new HttpError(400, 'Please type or speak an answer first.');
  if (answer.length > 5000) throw new HttpError(400, 'Answer is too long (max 5000 characters).');
  const inputMethod = req.body?.inputMethod === 'voice' ? 'voice' : req.body?.inputMethod === 'option' ? 'option' : 'text';

  const question = doc.questions.find((q) => q.id === s.currentQuestionId);
  if (!question) throw new HttpError(409, 'This question no longer exists (notes were regenerated). Click "Next question".');

  if (evaluating.has(s.id)) throw new HttpError(409, 'Your previous answer is still being evaluated.');
  evaluating.add(s.id);
  try {
    const result = await evaluateAnswer(question, answer);
    practice.recordAnswer(s, doc, question, answer, inputMethod, result);
    storage.touchSession(s);
    res.json(sessionFull(s));
  } finally {
    evaluating.delete(s.id);
  }
}));

// ---------- dashboard stats ----------
app.get('/api/stats', (req, res) => {
  const docs = storage.listDocuments();
  const sessions = storage.listSessions();
  const docName = new Map(docs.map((d) => [d.id, d.name]));
  const attempts = sessions.flatMap((s) => s.attempts.filter((a) => !a.skipped).map((a) => ({ ...a, docId: s.docId })));

  const chapterMap = new Map();
  for (const a of attempts) {
    const key = `${a.docId}::${a.chapter}`;
    const c = chapterMap.get(key) || { docId: a.docId, docName: docName.get(a.docId) || '', chapter: a.chapter, attempts: 0, sum: 0 };
    c.attempts += 1;
    c.sum += a.result.score;
    chapterMap.set(key, c);
  }
  const weakTopics = [...chapterMap.values()]
    .map((c) => ({ ...c, averageScore: Math.round(c.sum / c.attempts) }))
    .filter((c) => c.averageScore < 70)
    .sort((a, b) => a.averageScore - b.averageScore)
    .slice(0, 6);

  res.json({
    documents: docs.length,
    sessions: sessions.length,
    questionsAttempted: attempts.length,
    correct: attempts.filter((a) => a.result.verdict === 'Correct').length,
    overallAccuracy: attempts.length ? Math.round(attempts.reduce((s, a) => s + a.result.score, 0) / attempts.length) : null,
    weakTopics,
    recentDocuments: docs.slice(0, 5).map(docSummary),
    recentSessions: [...sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5).map(sessionSummary),
  });
});

// ---------- errors ----------
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong.';
  if (err instanceof multer.MulterError) {
    status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? `File is too large. Maximum size is ${MAX_UPLOAD_MB} MB.` : `Upload error: ${err.message}`;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON in request.';
  }
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({ error: message });
});

app.listen(PORT, () => {
  const cfg = storage.getConfig();
  console.log(`\n  AI Study App running at http://localhost:${PORT}`);
  console.log(`  Active AI provider: ${cfg.provider} | Gemini key: ${cfg.geminiApiKey ? 'set' : 'missing'} | Claude key: ${cfg.claudeApiKey ? 'set' : 'missing'}\n`);
});
