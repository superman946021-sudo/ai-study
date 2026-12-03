// Simple JSON-file storage. Everything lives in the /data folder next to the project.
// - data/db.json      -> documents (notes + question bank) and practice sessions
// - data/texts/*.txt  -> extracted PDF text (kept out of db.json so it stays small)
// - data/config.json  -> AI settings saved from the Settings page (API keys stay on the server)

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const TEXT_DIR = path.join(DATA_DIR, 'texts');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

fs.mkdirSync(TEXT_DIR, { recursive: true });

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') {
      const backup = `${file}.corrupt-${Date.now()}`;
      try { fs.copyFileSync(file, backup); } catch { /* ignore */ }
      console.warn(`[storage] Could not read ${path.basename(file)} (${err.message}). Backup saved as ${backup}`);
    }
    return fallback;
  }
}

function writeJson(file, data) {
  const json = JSON.stringify(data, null, 2);
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, json);
  try {
    fs.renameSync(tmp, file);
  } catch {
    // Windows can block rename if another program (e.g. antivirus) has the file open.
    fs.writeFileSync(file, json);
    fs.rmSync(tmp, { force: true });
  }
}

let db = readJson(DB_FILE, null);
if (!db || !Array.isArray(db.documents) || !Array.isArray(db.sessions)) {
  db = { documents: [], sessions: [] };
}

// If the server stopped while notes were being generated, mark those documents as failed.
for (const doc of db.documents) {
  if (doc.status === 'processing') {
    doc.status = doc.notes ? 'ready' : 'error';
    doc.error = 'Notes generation was interrupted because the server restarted. Please generate again.';
    doc.progress = null;
  }
}

function save() {
  writeJson(DB_FILE, db);
}
save();

const newId = () => crypto.randomBytes(8).toString('hex');
const isValidId = (id) => typeof id === 'string' && /^[a-f0-9]{16}$/.test(id);
const now = () => new Date().toISOString();

// ---------- Documents ----------
const listDocuments = () => db.documents;
const getDocument = (id) => db.documents.find((d) => d.id === id) || null;

function addDocument(doc) {
  db.documents.unshift(doc);
  save();
  return doc;
}

function updateDocument(id, patch) {
  const doc = getDocument(id);
  if (!doc) return null;
  Object.assign(doc, patch, { updatedAt: now() });
  save();
  return doc;
}

function deleteDocument(id) {
  db.documents = db.documents.filter((d) => d.id !== id);
  db.sessions = db.sessions.filter((s) => s.docId !== id);
  save();
  fs.rmSync(path.join(TEXT_DIR, `${id}.txt`), { force: true });
}

function saveText(id, text) {
  fs.writeFileSync(path.join(TEXT_DIR, `${id}.txt`), text, 'utf8');
}

function readText(id) {
  try {
    return fs.readFileSync(path.join(TEXT_DIR, `${id}.txt`), 'utf8');
  } catch {
    return null;
  }
}

// ---------- Sessions ----------
const listSessions = () => db.sessions;
const getSession = (id) => db.sessions.find((s) => s.id === id) || null;

function addSession(session) {
  db.sessions.unshift(session);
  save();
  return session;
}

// Call after changing a session object in place.
function touchSession(session) {
  session.updatedAt = now();
  save();
  return session;
}

function deleteSession(id) {
  db.sessions = db.sessions.filter((s) => s.id !== id);
  save();
}

// ---------- AI configuration ----------
function getConfig() {
  const file = readJson(CONFIG_FILE, {});
  return {
    provider: file.provider || process.env.AI_PROVIDER || 'gemini',
    geminiApiKey: file.geminiApiKey || process.env.GEMINI_API_KEY || '',
    claudeApiKey: file.claudeApiKey || process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_API_KEY || '',
    geminiModel: file.geminiModel || process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    claudeModel: file.claudeModel || process.env.CLAUDE_MODEL || 'claude-sonnet-5-5',
    keySource: {
      gemini: file.geminiApiKey ? 'settings' : process.env.GEMINI_API_KEY ? 'env' : null,
      claude: file.claudeApiKey ? 'settings' : (process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_API_KEY) ? 'env' : null,
    },
  };
}

// patch values: string = set, null = remove (falls back to .env)
function saveConfig(patch) {
  const file = readJson(CONFIG_FILE, {});
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    if (value === null) delete file[key];
    else file[key] = value;
  }
  writeJson(CONFIG_FILE, file);
  return getConfig();
}

module.exports = {
  newId, isValidId, now,
  listDocuments, getDocument, addDocument, updateDocument, deleteDocument, saveText, readText,
  listSessions, getSession, addSession, touchSession, deleteSession,
  getConfig, saveConfig,
};
