'use strict';

/* =====================================================================
   Lumen · AI Study — frontend (vanilla JS, no build step)
   Sections: helpers · api · router · views · practice chat · voice
   ===================================================================== */

// ---------------------------------------------------------------- icons
const ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
  docs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  notes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14l-4-2-4 2-4-2-4 2z"/><path d="M8 8h8M8 12h5"/></svg>',
  practice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-14.9 4M3 12a8 8 0 0 1 14.9-4"/><path d="M18 3v5h-5M6 21v-5h5"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  keyboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 7.9"/><path d="M12 12v8m0-8-3 3m3-3 3 3"/></svg>',
};

const icon = (name) => `<span data-icon="${name}">${ICONS[name] || ''}</span>`;
function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    if (!el.innerHTML.trim()) el.innerHTML = ICONS[el.dataset.icon] || '';
  });
}

// -------------------------------------------------------------- helpers
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const letter = (i) => String.fromCharCode(65 + i);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function timeAgo(iso) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString();
}

function fmtSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const MODE_INFO = {
  random: { label: 'Random Practice', desc: 'Random questions from the whole PDF' },
  chapter: { label: 'Chapter-wise', desc: 'Questions from one chapter' },
  important: { label: 'Important Questions', desc: 'Only high-priority questions' },
  weak: { label: 'Weak Topics', desc: 'Questions you got wrong or partly right' },
  mock: { label: 'Mock Test', desc: 'Fixed set of questions with a final score' },
};
const TYPE_LABEL = { short: 'Short answer', long: 'Long answer', mcq: 'MCQ' };

function verdictBadge(verdict) {
  const cls = verdict === 'Correct' ? 'badge-green' : verdict === 'Partially Correct' ? 'badge-amber' : 'badge-red';
  return `<span class="badge ${cls}">${esc(verdict)}</span>`;
}
const scoreColor = (score) => (score >= 70 ? 'var(--green)' : score >= 40 ? 'var(--amber)' : 'var(--red)');

// ---------------------------------------------------------------- prefs
const PREF_KEY = 'lumen.prefs';
const prefs = (() => {
  const defaults = { autoRead: true, lang: 'en-IN', rate: 1, mockSize: 10, lastDocId: null };
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; } catch { return defaults; }
})();
function savePrefs() {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch { /* storage unavailable */ }
}

// ------------------------------------------------------------------ api
const api = {
  async req(method, url, body) {
    let res;
    try {
      res = await fetch(url, {
        method,
        headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new Error('Cannot reach the server. Make sure it is running (npm start).');
    }
    let data = null;
    try { data = await res.json(); } catch { /* empty */ }
    if (!res.ok) throw new Error(data?.error || `Request failed (${res.status}).`);
    return data;
  },
  get: (u) => api.req('GET', u),
  post: (u, b = {}) => api.req('POST', u, b),
  put: (u, b) => api.req('PUT', u, b),
  patch: (u, b) => api.req('PATCH', u, b),
  del: (u) => api.req('DELETE', u),
};

function uploadPdf(file, onProgress) {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append('pdf', file);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/documents');
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let data = null;
      try { data = JSON.parse(xhr.responseText); } catch { /* ignore */ }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data?.error || `Upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error('Upload failed — cannot reach the server.'));
    xhr.send(fd);
  });
}

// ------------------------------------------------------- toasts / modal
function toast(message, type = 'info', ms = 4200) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), type === 'error' ? ms + 2500 : ms);
}

function modal({ title, body = '', okText = 'OK', danger = false, input = null }) {
  return new Promise((resolve) => {
    const m = $('#modal');
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = input !== null
      ? `<input class="input" id="modalInput" maxlength="120" value="${esc(input)}" />`
      : `<p>${esc(body)}</p>`;
    const ok = $('#modalOk');
    ok.textContent = okText;
    ok.className = `btn ${danger ? 'btn-danger' : 'btn-gold'}`;
    m.hidden = false;
    const field = $('#modalInput');
    (field || ok).focus();
    field?.select();
    const close = (val) => {
      m.hidden = true;
      ok.onclick = null; $('#modalCancel').onclick = null; m.onclick = null; document.onkeydown = null;
      resolve(val);
    };
    ok.onclick = () => close(input !== null ? field.value.trim() : true);
    $('#modalCancel').onclick = () => close(input !== null ? null : false);
    m.onclick = (e) => e.target === m && close(input !== null ? null : false);
    document.onkeydown = (e) => {
      if (e.key === 'Escape') close(input !== null ? null : false);
      if (e.key === 'Enter' && field) ok.click();
    };
  });
}
const confirmModal = (title, body, okText = 'Delete') => modal({ title, body, okText, danger: true });
const promptModal = (title, value) => modal({ title, input: value, okText: 'Save' });

// --------------------------------------------------------------- router
const main = $('#main');
const state = { token: 0, timers: [], settings: null, practice: null };

const VIEWS = {
  dashboard: { title: 'Dashboard', render: viewDashboard },
  upload: { title: 'Upload PDF', render: viewUpload },
  documents: { title: 'My Documents', render: viewDocuments },
  notes: { title: 'AI Notes', render: viewNotes },
  practice: { title: 'Practice', render: viewPractice },
  history: { title: 'Chat History', render: viewHistory },
  settings: { title: 'Settings', render: viewSettings },
};

function cleanup() {
  state.timers.forEach(clearTimeout);
  state.timers = [];
  stopListening();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  state.practice = null;
}

async function route() {
  cleanup();
  const token = ++state.token;
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const name = VIEWS[parts[0]] ? parts[0] : 'dashboard';
  const view = VIEWS[name];

  $$('#nav a').forEach((a) => a.classList.toggle('active', a.dataset.view === name));
  $('#pageTitle').textContent = view.title;
  document.title = `${view.title} · Lumen`;
  $('#sidebar').classList.remove('open');
  main.innerHTML = '<div class="loading"><span class="spinner spinner-lg"></span>Loading…</div>';

  try {
    await view.render(token, ...parts.slice(1).map(decodeURIComponent));
  } catch (err) {
    if (token !== state.token) return;
    main.innerHTML = `<div class="card empty"><h3>Something went wrong</h3><p>${esc(err.message)}</p><button class="btn" onclick="route()">Try again</button></div>`;
  }
  if (token === state.token) {
    hydrateIcons(main);
    main.classList.remove('view-enter');
    void main.offsetWidth;
    main.classList.add('view-enter');
    highlightRecentChat();
  }
}
const stale = (token) => token !== state.token;
const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };

function paint(token, html) {
  if (stale(token)) return false;
  main.innerHTML = html;
  hydrateIcons(main);
  return true;
}

// -------------------------------------------------------------- sidebar
async function refreshSidebar() {
  try {
    const [sessions, settings] = await Promise.all([api.get('/api/sessions'), api.get('/api/settings')]);
    state.settings = settings;
    const box = $('#recentChats');
    box.innerHTML = sessions.length
      ? sessions.slice(0, 8).map((s) => `<a href="#/practice/${s.id}" data-id="${s.id}" title="${esc(s.title)}">${esc(s.title)}</a>`).join('')
      : '<div class="empty-mini">No chats yet</div>';
    const p = settings.provider;
    const ok = settings[p]?.configured;
    $('#providerBadge').innerHTML = `AI: <b>${p === 'claude' ? 'Claude' : 'Gemini'}</b> · ${ok ? 'key set' : '<span style="color:var(--red)">no API key</span>'}`;
    highlightRecentChat();
  } catch { /* server down: route() will show the error */ }
}
function highlightRecentChat() {
  const id = location.hash.match(/^#\/practice\/([a-f0-9]{16})/)?.[1];
  $$('#recentChats a').forEach((a) => a.classList.toggle('active', a.dataset.id === id));
}

// ============================================================ DASHBOARD
async function viewDashboard(token) {
  const stats = await api.get('/api/stats');
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const lastActive = stats.recentSessions.find((s) => s.status === 'active');

  const statCard = (label, value) => `<div class="card stat"><div class="label">${label}</div><div class="value">${value}</div></div>`;

  const ok = paint(token, `
    <div class="stack">
      <div class="card welcome">
        <div>
          <h2>${greet} 👋</h2>
          <p>Upload a PDF, get clean study notes, then practise out loud with your AI teacher.</p>
        </div>
        <div class="row">
          ${lastActive ? `<a class="btn" href="#/practice/${lastActive.id}">Continue practice</a>` : ''}
          <button class="btn btn-gold" data-action="new-chat">${icon('plus')} New practice chat</button>
        </div>
      </div>

      <div class="grid grid-4">
        ${statCard('Overall accuracy', stats.overallAccuracy === null ? '—' : `${stats.overallAccuracy}<small>%</small>`)}
        ${statCard('Questions attempted', stats.questionsAttempted)}
        ${statCard('Answered correctly', stats.correct)}
        ${statCard('Documents', stats.documents)}
      </div>

      <div class="grid grid-2">
        <div class="card">
          <h2>Upload PDF</h2>
          <div class="dropzone" id="dashDrop">
            <div class="big-icon">${ICONS.cloud}</div>
            <h3>Drop a PDF here</h3>
            <div class="muted small">or click to choose a file</div>
          </div>
          <div id="dashUploadStatus" class="mt" hidden></div>
        </div>
        <div class="card">
          <div class="card-head"><h2>Weak topics</h2><a class="small" href="#/practice/new">Practise</a></div>
          ${stats.weakTopics.length ? stats.weakTopics.map((w) => `
            <div class="weak-item">
              <div class="grow">
                <div class="row"><span class="text-2">${esc(w.chapter)}</span><span class="spacer"></span><span class="small" style="color:${scoreColor(w.averageScore)}">${w.averageScore}%</span></div>
                <div class="muted small">${esc(w.docName)} · ${plural(w.attempts, 'answer')}</div>
                <div class="progress"><span style="width:${w.averageScore}%;background:${scoreColor(w.averageScore)}"></span></div>
              </div>
            </div>`).join('') : '<div class="empty" style="padding:24px 0"><p>No weak topics yet. Practise a few questions and the chapters you struggle with will show up here.</p></div>'}
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-head"><h2>Recent documents</h2><a class="small" href="#/documents">View all</a></div>
          ${stats.recentDocuments.length ? `<div class="list">${stats.recentDocuments.map(docRow).join('')}</div>` : '<div class="empty" style="padding:24px 0"><p>No documents yet.</p></div>'}
        </div>
        <div class="card">
          <div class="card-head"><h2>Recent practice sessions</h2><a class="small" href="#/history">View all</a></div>
          ${stats.recentSessions.length ? `<div class="list">${stats.recentSessions.map(sessionRow).join('')}</div>` : '<div class="empty" style="padding:24px 0"><p>No practice sessions yet.</p></div>'}
        </div>
      </div>
    </div>`);
  if (!ok) return;

  setupDropzone($('#dashDrop'), async (file) => {
    const status = $('#dashUploadStatus');
    status.hidden = false;
    status.innerHTML = '<div class="row"><span class="spinner"></span><span class="muted">Uploading and extracting text…</span></div>';
    try {
      const doc = await uploadPdf(file);
      sessionStorage.setItem('lumen.lastUpload', JSON.stringify(doc));
      toast(`"${doc.name}" uploaded — ${plural(doc.pages, 'page')} extracted.`, 'success');
      go('#/upload');
    } catch (err) {
      status.innerHTML = `<div class="notice notice-error">${esc(err.message)}</div>`;
    }
  });
}

function statusBadge(d) {
  if (d.status === 'ready') return '<span class="badge badge-green">Notes ready</span>';
  if (d.status === 'processing') return `<span class="badge badge-gold"><span class="spinner" style="width:10px;height:10px;border-width:1.5px"></span>Generating${d.progress ? ` ${d.progress.done}/${d.progress.total}` : ''}</span>`;
  if (d.status === 'error') return '<span class="badge badge-red">Failed</span>';
  return '<span class="badge">Text extracted</span>';
}

function docRow(d) {
  return `<div class="list-item">
    <div class="doc-icon">${icon('file')}</div>
    <div class="grow">
      <a class="title" href="#/notes/${d.id}">${esc(d.name)}</a>
      <div class="sub">${plural(d.pages, 'page')} · ${d.questionCount ? plural(d.questionCount, 'question') + ' · ' : ''}${timeAgo(d.createdAt)}</div>
    </div>
    ${statusBadge(d)}
  </div>`;
}

function sessionRow(s) {
  return `<div class="list-item">
    <div class="grow">
      <a class="title" href="#/practice/${s.id}">${esc(s.title)}</a>
      <div class="sub">${esc(s.modeLabel)} · ${plural(s.answered, 'answer')}${s.averageScore !== null ? ` · ${s.averageScore}% avg` : ''} · ${timeAgo(s.updatedAt)}</div>
    </div>
    ${s.status === 'completed' ? '<span class="badge">Completed</span>' : '<span class="badge badge-gold">Active</span>'}
  </div>`;
}

function setupDropzone(zone, onFile) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/pdf,.pdf';
  input.hidden = true;
  zone.appendChild(input);
  zone.tabIndex = 0;
  zone.setAttribute('role', 'button');
  const handle = (file) => {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { toast('Please choose a PDF file.', 'error'); return; }
    onFile(file);
  };
  zone.addEventListener('click', (e) => { if (e.target !== input) input.click(); });
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { handle(input.files[0]); input.value = ''; });
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
  zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('drag'); handle(e.dataTransfer.files[0]); });
}

// =============================================================== UPLOAD
async function viewUpload(token) {
  let last = null;
  try { last = JSON.parse(sessionStorage.getItem('lumen.lastUpload') || 'null'); } catch { /* ignore */ }

  paint(token, `
    <div class="stack">
      <div class="card">
        <h2>Upload a PDF</h2>
        <p class="muted small" style="margin-top:-6px">Text-based PDFs work best (textbooks, notes, slides exported as PDF). Scanned images need OCR first.</p>
        <div class="dropzone" id="drop">
          <div class="big-icon">${ICONS.cloud}</div>
          <h3>Drag & drop your PDF here</h3>
          <div class="muted small">or click to browse your laptop</div>
        </div>
        <div id="uploadProgress" class="mt" hidden>
          <div class="row small muted" style="justify-content:space-between;margin-bottom:6px"><span id="upLabel">Uploading…</span><span id="upPct">0%</span></div>
          <div class="progress"><span id="upBar" style="width:0%"></span></div>
        </div>
      </div>
      <div id="uploadResult"></div>
    </div>`);

  const showResult = (doc) => {
    $('#uploadResult').innerHTML = `
      <div class="card">
        <div class="card-head"><h2>${esc(doc.name)}</h2>${statusBadge(doc)}</div>
        <div class="row small muted" style="margin-bottom:12px">
          <span>${plural(doc.pages, 'page')}</span>·<span>${fmtSize(doc.size)}</span>·<span>${doc.textLength.toLocaleString()} characters</span>${doc.chunks > 1 ? `·<span>processed in ${doc.chunks} parts</span>` : ''}
        </div>
        ${doc.preview ? `<div class="section-label">Text preview</div><div class="preview-text">${esc(doc.preview)}…</div>` : ''}
        <div class="row mt">
          <button class="btn btn-gold" id="genBtn">Generate AI notes</button>
          <a class="btn btn-ghost" href="#/documents">My documents</a>
        </div>
      </div>`;
    $('#genBtn').onclick = async (e) => {
      e.target.disabled = true;
      try {
        await api.post(`/api/documents/${doc.id}/notes`);
        sessionStorage.removeItem('lumen.lastUpload');
        go(`#/notes/${doc.id}`);
      } catch (err) {
        e.target.disabled = false;
        toast(err.message, 'error');
      }
    };
  };

  if (last) showResult(last);

  setupDropzone($('#drop'), async (file) => {
    const prog = $('#uploadProgress');
    prog.hidden = false;
    $('#upLabel').textContent = `Uploading ${file.name}…`;
    $('#uploadResult').innerHTML = '';
    try {
      const doc = await uploadPdf(file, (pct) => {
        $('#upPct').textContent = `${pct}%`;
        $('#upBar').style.width = `${pct}%`;
        if (pct === 100) $('#upLabel').textContent = 'Extracting text from PDF…';
      });
      prog.hidden = true;
      sessionStorage.setItem('lumen.lastUpload', JSON.stringify(doc));
      toast('PDF uploaded and text extracted.', 'success');
      showResult(doc);
    } catch (err) {
      prog.hidden = true;
      $('#uploadResult').innerHTML = `<div class="notice notice-error">${esc(err.message)}</div>`;
    }
  });
}

// ============================================================ DOCUMENTS
async function viewDocuments(token) {
  const docs = await api.get('/api/documents');
  if (!docs.length) {
    paint(token, `<div class="card empty"><h3>No documents yet</h3><p>Upload your first PDF to generate study notes.</p><a class="btn btn-gold" href="#/upload">${icon('upload')} Upload PDF</a></div>`);
    return;
  }
  paint(token, `
    <div class="card">
      <div class="card-head"><h2>${plural(docs.length, 'document')}</h2><a class="btn btn-gold btn-sm" href="#/upload">${icon('plus')} Upload</a></div>
      <div class="list">
        ${docs.map((d) => `
          <div class="list-item">
            <div class="doc-icon">${icon('file')}</div>
            <div class="grow">
              <a class="title" href="#/notes/${d.id}">${esc(d.name)}</a>
              <div class="sub">${plural(d.pages, 'page')} · ${fmtSize(d.size)}${d.chapterCount ? ` · ${plural(d.chapterCount, 'chapter')} · ${plural(d.questionCount, 'question')}` : ''} · ${timeAgo(d.createdAt)}</div>
              ${d.status === 'error' && d.error ? `<div class="sub" style="color:var(--red)">${esc(d.error)}</div>` : ''}
            </div>
            ${statusBadge(d)}
            <div class="row">
              ${d.status === 'ready'
                ? `<a class="btn btn-sm" href="#/notes/${d.id}">Notes</a><a class="btn btn-sm btn-gold" href="#/practice/new/${d.id}">Practice</a>`
                : d.status === 'processing'
                  ? `<a class="btn btn-sm" href="#/notes/${d.id}">View progress</a>`
                  : `<button class="btn btn-sm btn-gold" data-gen="${d.id}">Generate notes</button>`}
              <button class="icon-btn" data-del="${d.id}" data-name="${esc(d.name)}" title="Delete document" ${d.status === 'processing' ? 'disabled' : ''}>${icon('trash')}</button>
            </div>
          </div>`).join('')}
      </div>
    </div>`);

  $$('[data-gen]').forEach((b) => b.onclick = async () => {
    b.disabled = true;
    try { await api.post(`/api/documents/${b.dataset.gen}/notes`); go(`#/notes/${b.dataset.gen}`); }
    catch (err) { b.disabled = false; toast(err.message, 'error'); }
  });
  $$('[data-del]').forEach((b) => b.onclick = async () => {
    if (!await confirmModal('Delete document?', `"${b.dataset.name}", its notes and all its practice sessions will be permanently deleted.`)) return;
    try { await api.del(`/api/documents/${b.dataset.del}`); toast('Document deleted.', 'success'); refreshSidebar(); route(); }
    catch (err) { toast(err.message, 'error'); }
  });
}

// ================================================================ NOTES
async function viewNotes(token, docId) {
  const docs = await api.get('/api/documents');
  if (stale(token)) return;
  if (!docs.length) {
    paint(token, `<div class="card empty"><h3>No notes yet</h3><p>Upload a PDF first — notes are generated from it.</p><a class="btn btn-gold" href="#/upload">${icon('upload')} Upload PDF</a></div>`);
    return;
  }
  if (!docId || !docs.some((d) => d.id === docId)) {
    const pick = docs.find((d) => d.id === prefs.lastDocId) || docs.find((d) => d.status === 'ready') || docs[0];
    history.replaceState(null, '', `#/notes/${pick.id}`);
    docId = pick.id;
  }
  const doc = await api.get(`/api/documents/${docId}`);
  if (stale(token)) return;
  prefs.lastDocId = doc.id; savePrefs();

  const picker = `<select class="select" id="docPicker">${docs.map((d) => `<option value="${d.id}" ${d.id === doc.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>`;
  const providerName = state.settings?.provider === 'claude' ? 'Claude' : 'Gemini';

  let body;
  if (doc.status === 'processing') {
    const p = doc.progress || { done: 0, total: 1 };
    const pct = Math.round((p.done / p.total) * 100);
    body = `<div class="card" style="text-align:center;padding:40px 24px">
      <span class="spinner spinner-lg"></span>
      <h2 style="margin-top:16px">Generating study notes…</h2>
      <p class="muted">Processed ${p.done} of ${plural(p.total, 'part')}. Large PDFs can take a few minutes — you can leave this page, it keeps running.</p>
      <div class="progress" style="max-width:380px;margin:16px auto 0"><span style="width:${Math.max(4, pct)}%"></span></div>
    </div>`;
    state.timers.push(setTimeout(() => { if (!stale(token)) route(); }, 2500));
  } else if (doc.status !== 'ready') {
    body = `<div class="card empty">
      <h3>${doc.status === 'error' ? 'Notes generation failed' : 'Notes not generated yet'}</h3>
      ${doc.error ? `<div class="notice notice-error" style="max-width:620px;margin:0 auto 16px;text-align:left">${esc(doc.error)}</div>` : `<p>Text has been extracted (${plural(doc.pages, 'page')}). Generate notes with ${providerName}.</p>`}
      <button class="btn btn-gold" id="genBtn">${doc.status === 'error' ? 'Try again' : 'Generate AI notes'}</button>
      ${doc.error && /key/i.test(doc.error) ? '<a class="btn btn-ghost" href="#/settings">Open settings</a>' : ''}
    </div>`;
  } else {
    body = renderNotesBody(doc);
  }

  const ok = paint(token, `
    <div class="notes-toolbar">
      ${picker}
      <span class="spacer"></span>
      ${doc.status === 'ready' ? `
        <button class="btn btn-sm btn-ghost" id="regenBtn">Regenerate</button>
        <button class="btn btn-sm" onclick="window.print()">Print / PDF</button>
        <a class="btn btn-sm btn-gold" href="#/practice/new/${doc.id}">${icon('practice')} Practise this</a>` : ''}
    </div>
    ${body}`);
  if (!ok) return;

  $('#docPicker').onchange = (e) => go(`#/notes/${e.target.value}`);
  const generate = async (btn) => {
    btn.disabled = true;
    try { await api.post(`/api/documents/${doc.id}/notes`); route(); }
    catch (err) { btn.disabled = false; toast(err.message, 'error'); }
  };
  $('#genBtn')?.addEventListener('click', (e) => generate(e.currentTarget));
  $('#regenBtn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (!await modal({ title: 'Regenerate notes?', body: 'The notes and question bank will be replaced with a fresh version from the AI. Old practice sessions stay in your history.', okText: 'Regenerate' })) return;
    generate(btn);
  });

  // Tabs
  $$('.tabs button').forEach((b) => b.onclick = () => {
    $$('.tabs button').forEach((x) => x.classList.toggle('active', x === b));
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== b.dataset.tab; });
  });
}

function renderNotesBody(doc) {
  const { chapters = [], faq = [] } = doc.notes || {};
  const qs = doc.questions || [];
  const byType = (t) => qs.filter((q) => q.type === t);
  const imp = (q) => (q.important ? ' <span class="badge badge-gold">Important</span>' : '');

  const qaList = (list) => list.length ? list.map((q, i) => `
    <details class="qa">
      <summary><span><b>${i + 1}.</b> ${esc(q.question)}${imp(q)}<br><span class="muted small">${esc(q.chapter)}</span></span></summary>
      <div class="answer">${q.type === 'mcq'
        ? `<ol type="A">${q.options.map((o, k) => `<li class="${k === q.correctOption ? 'correct' : ''}">${esc(o)}</li>`).join('')}</ol>${q.answer && q.answer !== q.options[q.correctOption] ? esc(q.answer) : ''}`
        : esc(q.answer)}</div>
    </details>`).join('') : '<p class="muted">None generated for this document.</p>';

  return `
    ${doc.warning ? `<div class="notice notice-warn" style="margin-bottom:14px">${esc(doc.warning)}</div>` : ''}
    ${doc.error ? `<div class="notice notice-error" style="margin-bottom:14px">Last regeneration failed: ${esc(doc.error)} (showing previous notes)</div>` : ''}
    <div class="card" style="margin-bottom:16px">
      <div class="row small muted" style="margin-bottom:10px">
        <span>${plural(chapters.length, 'chapter')}</span>·<span>${plural(qs.length, 'question')}</span>·<span>${plural(qs.filter((q) => q.important).length, 'important question')}</span>
        ${doc.meta ? `·<span>by ${doc.meta.provider === 'claude' ? 'Claude' : 'Gemini'} (${esc(doc.meta.model)})</span>` : ''}
      </div>
      <div class="toc">${chapters.map((c, i) => `<a href="javascript:void 0" onclick="document.getElementById('ch-${i}').scrollIntoView({behavior:'smooth'})">${i + 1}. ${esc(c.title)}</a>`).join('')}</div>
    </div>

    <div class="tabs no-print">
      <button class="active" data-tab="notes">Notes</button>
      <button data-tab="short">Short answers (${byType('short').length})</button>
      <button data-tab="long">Long answers (${byType('long').length})</button>
      <button data-tab="mcq">MCQs (${byType('mcq').length})</button>
      <button data-tab="faq">Exam FAQs (${faq.length})</button>
    </div>

    <div data-panel="notes" class="stack">
      ${chapters.map((c, i) => `
        <div class="card chapter" id="ch-${i}">
          <h2><span class="num">${String(i + 1).padStart(2, '0')}</span>${esc(c.title)}</h2>
          ${c.summary ? `<div class="section-label">Summary</div><div class="summary">${esc(c.summary)}</div>` : ''}
          ${c.definitions.length ? `<div class="section-label">Important definitions</div><div class="defs">${c.definitions.map((d) => `<div class="def"><b>${esc(d.term)}</b> — <span>${esc(d.definition)}</span></div>`).join('')}</div>` : ''}
          ${c.keyConcepts.length ? `<div class="section-label">Key concepts</div><ul>${c.keyConcepts.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
          ${c.importantPoints.length ? `<div class="section-label">Important points</div><ul>${c.importantPoints.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
        </div>`).join('')}
    </div>
    <div data-panel="short" hidden>${qaList(byType('short'))}</div>
    <div data-panel="long" hidden>${qaList(byType('long'))}</div>
    <div data-panel="mcq" hidden>${qaList(byType('mcq'))}</div>
    <div data-panel="faq" hidden>
      <div class="card">${faq.length ? `<ol style="margin:0;padding-left:20px">${faq.map((f) => `<li style="margin:8px 0">${esc(f.question)}${f.chapter ? ` <span class="muted small">— ${esc(f.chapter)}</span>` : ''}</li>`).join('')}</ol>` : '<p class="muted">None generated.</p>'}</div>
    </div>`;
}

// ============================================================= PRACTICE
async function viewPractice(token, idOrNew, docId) {
  if (idOrNew && idOrNew !== 'new') return renderSession(token, idOrNew);
  return renderPracticeSetup(token, docId);
}

async function renderPracticeSetup(token, preselect) {
  const [docs, sessions] = await Promise.all([api.get('/api/documents'), api.get('/api/sessions')]);
  const ready = docs.filter((d) => d.status === 'ready');
  if (!ready.length) {
    paint(token, `<div class="card empty"><h3>No practice material yet</h3><p>${docs.length ? 'Generate AI notes for a document first — the question bank comes from the notes.' : 'Upload a PDF and generate notes to start practising.'}</p><a class="btn btn-gold" href="${docs.length ? '#/documents' : '#/upload'}">${docs.length ? 'My documents' : 'Upload PDF'}</a></div>`);
    return;
  }
  const docSel = ready.find((d) => d.id === preselect) || ready.find((d) => d.id === prefs.lastDocId) || ready[0];
  const active = sessions.filter((s) => s.status === 'active').slice(0, 5);

  const ok = paint(token, `
    <div class="stack" style="max-width:860px">
      <div class="card">
        <h2>Start a new practice chat</h2>
        <div class="grid grid-2">
          <div class="field">
            <label for="docSel">Document</label>
            <select class="select" id="docSel">${ready.map((d) => `<option value="${d.id}" ${d.id === docSel.id ? 'selected' : ''}>${esc(d.name)} (${d.questionCount} questions)</option>`).join('')}</select>
          </div>
          <div class="field" id="extraField"></div>
        </div>
        <div class="section-label">Mode</div>
        <div class="setup-modes">
          ${Object.entries(MODE_INFO).map(([k, m], i) => `<button type="button" class="mode-opt ${i === 0 ? 'selected' : ''}" data-mode="${k}"><b>${m.label}</b><span>${m.desc}</span></button>`).join('')}
        </div>
        <div class="row mt">
          <button class="btn btn-gold btn-lg" id="startBtn">${icon('practice')} Start practice</button>
          <span class="muted small">Answer by voice or typing. Each chat keeps its own history.</span>
        </div>
      </div>
      ${active.length ? `<div class="card"><div class="card-head"><h2>Resume a session</h2><a class="small" href="#/history">All chats</a></div><div class="list">${active.map(sessionRow).join('')}</div></div>` : ''}
    </div>`);
  if (!ok) return;

  let mode = 'random';
  let chapters = [];

  const renderExtra = () => {
    const box = $('#extraField');
    if (mode === 'chapter') {
      box.innerHTML = `<label for="chapterSel">Chapter</label><select class="select" id="chapterSel">${chapters.length ? chapters.map((c) => `<option value="${esc(c.title)}">${esc(c.title)} (${c.questionCount})</option>`).join('') : '<option>Loading…</option>'}</select>`;
    } else if (mode === 'mock') {
      box.innerHTML = `<label for="mockSize">Number of questions</label><select class="select" id="mockSize">${[5, 10, 15, 20, 30].map((n) => `<option ${n === prefs.mockSize ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
    } else {
      box.innerHTML = '';
    }
  };
  const loadChapters = async () => {
    chapters = [];
    try { chapters = (await api.get(`/api/documents/${$('#docSel').value}`)).chapters; } catch (err) { toast(err.message, 'error'); }
    if (mode === 'chapter') renderExtra();
  };

  $$('.mode-opt').forEach((b) => b.onclick = () => {
    $$('.mode-opt').forEach((x) => x.classList.toggle('selected', x === b));
    mode = b.dataset.mode;
    renderExtra();
  });
  $('#docSel').onchange = loadChapters;
  loadChapters();

  $('#startBtn').onclick = async (e) => {
    const btn = e.currentTarget;
    const body = { docId: $('#docSel').value, mode };
    if (mode === 'chapter') body.chapter = $('#chapterSel')?.value;
    if (mode === 'mock') { body.mockSize = Number($('#mockSize').value); prefs.mockSize = body.mockSize; }
    prefs.lastDocId = body.docId; savePrefs();
    btn.disabled = true;
    try {
      const s = await api.post('/api/sessions', body);
      refreshSidebar();
      go(`#/practice/${s.id}`);
    } catch (err) {
      btn.disabled = false;
      toast(err.message, 'error');
    }
  };
}

// ---------- chat session
async function renderSession(token, id) {
  const session = await api.get(`/api/sessions/${id}`);
  if (stale(token)) return;
  state.practice = { token, session, busy: false, selectedOption: null, lastSpokenId: null };
  drawSession(true);
}

function currentQuestionMsg(s) {
  if (s.status !== 'active' || !s.currentQuestionId || s.answeredCurrent) return null;
  for (let i = s.messages.length - 1; i >= 0; i--) {
    if (s.messages[i].role === 'question') return s.messages[i].questionId === s.currentQuestionId ? s.messages[i] : null;
  }
  return null;
}

function drawSession(autoSpeak = false) {
  const p = state.practice;
  if (!p) return;
  const s = p.session;
  const cur = currentQuestionMsg(s);
  const prog = s.progress;
  const pct = prog.total ? Math.min(100, Math.round((prog.asked / prog.total) * 100)) : 0;

  const html = `
    <div class="practice">
      <div class="practice-head">
        <div class="titles">
          <div class="session-title" id="renameTitle" title="Click to rename">${esc(s.title)} ${icon('edit')}</div>
          <div class="meta">${esc(s.docName)} · ${esc(s.modeLabel)}${s.chapter ? ` · ${esc(s.chapter)}` : ''}</div>
        </div>
        <div class="progress-box">
          <div class="row"><span>${s.mode === 'mock' ? 'Question' : `Round ${prog.round} ·`} ${prog.asked}/${prog.total}</span><span>${prog.answered ? `${prog.averageScore}% avg · ${prog.correct}/${prog.answered} correct` : 'No answers yet'}</span></div>
          <div class="progress"><span style="width:${pct}%"></span></div>
        </div>
        <button class="btn btn-sm btn-ghost" data-action="new-chat" title="New chat">${icon('plus')} New</button>
        <button class="icon-btn" id="deleteSession" title="Delete chat">${icon('trash')}</button>
      </div>
      <div class="thread" id="thread">${s.messages.map((m) => renderMessage(m, s, cur)).join('')}</div>
      <div class="composer" id="composer">${renderComposer(s, cur)}</div>
    </div>`;
  if (!paint(p.token, html)) return;
  bindSession(cur);
  const thread = $('#thread');
  thread.style.scrollBehavior = 'auto';
  thread.scrollTop = thread.scrollHeight;
  thread.style.scrollBehavior = '';

  if (autoSpeak && cur && prefs.autoRead && p.lastSpokenId !== cur.id) {
    p.lastSpokenId = cur.id;
    speakQuestion(cur);
  }
}

function renderMessage(m, s, cur) {
  switch (m.role) {
    case 'system':
      return `<div class="msg-system">${esc(m.text)}</div>`;
    case 'question': {
      const isCur = cur && cur.id === m.id;
      const opts = m.options ? `<div class="options">${m.options.map((o, i) => isCur
        ? `<button type="button" class="option ${state.practice.selectedOption === i ? 'selected' : ''}" data-opt="${i}"><span class="letter">${letter(i)}.</span><span>${esc(o)}</span></button>`
        : `<div class="option"><span class="letter">${letter(i)}.</span><span>${esc(o)}</span></div>`).join('')}</div>` : '';
      return `<div class="q-card ${isCur ? 'current' : ''}">
        <div class="q-meta">
          <span class="badge badge-gold">Q${m.number}</span><span>${TYPE_LABEL[m.type] || ''}</span>·<span>${esc(m.chapter)}</span>
          ${m.important ? '<span class="badge">Important</span>' : ''}
          <span class="spacer"></span>
          <button class="icon-btn" data-speak="${m.id}" title="Read aloud">${icon('speaker')}</button>
        </div>
        <div class="q-text">${esc(m.text)}</div>
        ${opts}
      </div>`;
    }
    case 'answer':
      return `<div class="msg-answer"><div class="via">${icon(m.inputMethod === 'voice' ? 'mic' : 'keyboard')} ${m.inputMethod === 'voice' ? 'Voice answer' : m.inputMethod === 'option' ? 'Selected option' : 'Typed answer'}</div>${esc(m.text)}</div>`;
    case 'evaluation': {
      const r = m.result;
      return `<div class="eval">
        <div class="eval-head">
          <div class="score-ring" style="--p:${r.score};--c:${scoreColor(r.score)}"><span>${r.score}%</span></div>
          <div>
            ${verdictBadge(r.verdict)}
            <div class="muted small" style="margin-top:4px">Accuracy ${r.score}% · ${r.method === 'ai' ? 'AI semantic evaluation' : 'Option check'}</div>
          </div>
        </div>
        ${r.explanation ? `<p>${esc(r.explanation)}</p>` : ''}
        ${r.missingPoints?.length ? `<h4>Missing important points</h4><ul>${r.missingPoints.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <h4>Correct answer</h4><p class="correct-ans">${esc(r.correctAnswer)}</p>
        ${r.improvedAnswer && r.method === 'ai' ? `<h4>Suggested improved answer</h4><p>${esc(r.improvedAnswer)}</p>` : ''}
      </div>`;
    }
    case 'summary':
      return `<div class="card summary-card">
        <div class="muted small" style="text-transform:uppercase;letter-spacing:1px">Mock test complete</div>
        <div class="big">${m.score}%</div>
        <div class="text-2">${m.correct} correct · ${m.partial} partially correct · ${m.total - m.correct - m.partial - m.skipped} incorrect${m.skipped ? ` · ${m.skipped} skipped` : ''} — out of ${m.total}</div>
      </div>`;
    default:
      return '';
  }
}

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

function renderComposer(s, cur) {
  const p = state.practice;
  if (s.status === 'completed') {
    return `<div class="row" style="justify-content:center;padding:8px 0">
      <span class="muted">This session is complete.</span>
      <button class="btn btn-gold" data-action="new-chat">${icon('plus')} New practice chat</button>
      <a class="btn" href="#/history">Chat history</a>
    </div>`;
  }
  if (!cur) {
    return `<div class="row" style="justify-content:center;padding:6px 0">
      <button class="btn btn-gold btn-lg" id="nextBtn" ${p.busy ? 'disabled' : ''}>${p.busy ? '<span class="spinner"></span>' : ''} Next question ${icon('send')}</button>
    </div>`;
  }
  return `
    <div class="composer-box">
      <textarea id="answerInput" rows="2" placeholder="${cur.type === 'mcq' ? 'Pick an option above, or type / say the letter (e.g. “B”)…' : 'Type your answer, or press the mic and speak…'}" ${p.busy ? 'disabled' : ''}></textarea>
      <button class="mic-btn" id="micBtn" type="button" title="${SpeechRec ? 'Answer by voice' : 'Voice input is not supported in this browser'}" ${SpeechRec && !p.busy ? '' : 'disabled'}>${icon('mic')}</button>
      <button class="btn btn-gold" id="submitBtn" ${p.busy ? 'disabled' : ''}>${p.busy ? '<span class="spinner"></span> Evaluating…' : `Submit ${icon('send')}`}</button>
    </div>
    <div class="composer-foot">
      <span id="voiceStatus">${SpeechRec ? 'Enter to submit · Shift+Enter for new line' : 'Voice input needs Chrome or Edge — you can type your answer instead.'}</span>
      <span class="spacer"></span>
      <button class="btn btn-sm btn-ghost" id="skipBtn" ${p.busy ? 'disabled' : ''}>Skip</button>
    </div>`;
}

function bindSession(cur) {
  const p = state.practice;
  const s = p.session;

  $$('[data-speak]').forEach((b) => b.onclick = () => {
    const m = s.messages.find((x) => x.id === b.dataset.speak);
    if (m) speakQuestion(m);
  });

  $('#renameTitle').onclick = async () => {
    const title = await promptModal('Rename chat', s.title);
    if (!title || title === s.title) return;
    try {
      await api.patch(`/api/sessions/${s.id}`, { title });
      s.title = title;
      drawSession();
      refreshSidebar();
    } catch (err) { toast(err.message, 'error'); }
  };

  $('#deleteSession').onclick = async () => {
    if (!await confirmModal('Delete this chat?', 'Its questions, answers and scores will be removed.')) return;
    try {
      await api.del(`/api/sessions/${s.id}`);
      toast('Chat deleted.', 'success');
      refreshSidebar();
      go('#/practice/new');
    } catch (err) { toast(err.message, 'error'); }
  };

  $('#nextBtn')?.addEventListener('click', nextQuestion);
  $('#skipBtn')?.addEventListener('click', nextQuestion);

  const input = $('#answerInput');
  if (!input) return;
  if (!('ontouchstart' in window)) input.focus();
  const autoGrow = () => { input.style.height = 'auto'; input.style.height = `${Math.min(200, input.scrollHeight)}px`; };
  input.addEventListener('input', () => { p.inputMethod = p.listening ? 'voice' : (p.inputMethod === 'voice' ? 'voice' : 'text'); autoGrow(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submitAnswer(); }
  });

  $$('[data-opt]').forEach((b) => b.onclick = () => {
    const i = Number(b.dataset.opt);
    p.selectedOption = i;
    $$('[data-opt]').forEach((x) => x.classList.toggle('selected', x === b));
    input.value = `${letter(i)}. ${cur.options[i]}`;
    p.inputMethod = 'option';
  });

  $('#submitBtn').onclick = submitAnswer;
  $('#micBtn').onclick = () => (p.listening ? stopListening() : startListening());
}

async function submitAnswer() {
  const p = state.practice;
  if (!p || p.busy) return;
  const input = $('#answerInput');
  const answer = input.value.trim();
  const inputMethod = p.inputMethod || 'text';
  if (!answer) { toast('Type or speak an answer first.', 'error'); input.focus(); return; }
  stopListening();
  window.speechSynthesis?.cancel();

  p.busy = true;
  const typed = input.value;
  drawSession();
  try {
    const s = await api.post(`/api/sessions/${p.session.id}/answer`, { answer, inputMethod });
    if (state.practice !== p) return;
    p.session = s;
    p.selectedOption = null;
    p.inputMethod = null;
    p.busy = false;
    drawSession();
    const ev = [...s.messages].reverse().find((m) => m.role === 'evaluation');
    if (ev && prefs.autoRead) speak(`${ev.result.verdict}. ${ev.result.score} percent.`);
    $('#nextBtn')?.focus();
    refreshSidebar();
  } catch (err) {
    if (state.practice !== p) return;
    p.busy = false;
    drawSession();
    const inp = $('#answerInput');
    if (inp) inp.value = typed;
    toast(err.message, 'error');
  }
}

async function nextQuestion() {
  const p = state.practice;
  if (!p || p.busy) return;
  p.busy = true;
  stopListening();
  drawSession();
  try {
    const s = await api.post(`/api/sessions/${p.session.id}/next`);
    if (state.practice !== p) return;
    p.session = s;
    p.busy = false;
    p.selectedOption = null;
    p.inputMethod = null;
    drawSession(true);
    refreshSidebar();
  } catch (err) {
    if (state.practice !== p) return;
    p.busy = false;
    drawSession();
    toast(err.message, 'error');
  }
}

// =============================================================== VOICE
let recognition = null;

function startListening() {
  const p = state.practice;
  if (!SpeechRec || !p) return;
  window.speechSynthesis?.cancel();
  const input = $('#answerInput');
  const base = input.value.trim() ? `${input.value.trim()} ` : '';
  let finalText = '';

  recognition = new SpeechRec();
  recognition.lang = prefs.lang;
  recognition.interimResults = true;
  recognition.continuous = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) finalText += `${t.trim()} `;
      else interim += t;
    }
    const field = $('#answerInput');
    if (field) {
      field.value = (base + finalText + interim).trimStart();
      field.dispatchEvent(new Event('input'));
    }
    p.inputMethod = 'voice';
    p.selectedOption = null;
  };
  recognition.onerror = (e) => {
    const messages = {
      'not-allowed': 'Microphone permission was blocked. Allow the mic in your browser (lock icon in the address bar).',
      'service-not-allowed': 'Speech recognition is not allowed in this browser. Please type your answer.',
      'no-speech': 'No speech detected. Try again and speak clearly.',
      'audio-capture': 'No microphone found. Check that a mic is connected.',
      network: 'Speech recognition needs an internet connection (the browser sends audio to its speech service).',
    };
    if (e.error !== 'aborted') toast(messages[e.error] || `Voice error: ${e.error}`, 'error');
  };
  recognition.onend = () => setListening(false);

  try {
    recognition.start();
    setListening(true);
  } catch (err) {
    toast(`Could not start voice input: ${err.message}`, 'error');
  }
}

function stopListening() {
  if (recognition) {
    try { recognition.stop(); } catch { /* ignore */ }
    recognition = null;
  }
  setListening(false);
}

function setListening(on) {
  if (state.practice) state.practice.listening = on;
  const mic = $('#micBtn');
  if (!mic) return;
  mic.classList.toggle('listening', on);
  mic.innerHTML = on ? ICONS.stop : `<span data-icon="mic">${ICONS.mic}</span>`;
  mic.title = on ? 'Stop listening' : 'Answer by voice';
  const status = $('#voiceStatus');
  if (status) status.innerHTML = on ? '<span class="listening-label"><span class="dot"></span>Listening… press the mic again to stop</span>' : 'Enter to submit · Shift+Enter for new line';
}

function pickVoice() {
  const voices = speechSynthesis.getVoices();
  return voices.find((v) => v.lang === prefs.lang) || voices.find((v) => v.lang.startsWith(prefs.lang.split('-')[0])) || null;
}

function speak(text) {
  if (!('speechSynthesis' in window) || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = prefs.lang;
  u.rate = prefs.rate;
  const v = pickVoice();
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

function speakQuestion(m) {
  let text = `Question ${m.number}. ${m.text}`;
  if (m.options) text += ' ' + m.options.map((o, i) => `Option ${letter(i)}: ${o}.`).join(' ');
  speak(text);
}

// ============================================================== HISTORY
async function viewHistory(token, filterDoc) {
  const [sessions, docs] = await Promise.all([api.get('/api/sessions'), api.get('/api/documents')]);
  const list = filterDoc ? sessions.filter((s) => s.docId === filterDoc) : sessions;
  const ok = paint(token, `
    <div class="card">
      <div class="card-head">
        <h2>${plural(list.length, 'chat')}</h2>
        <div class="row">
          <select class="select" id="histFilter" style="width:auto">
            <option value="">All documents</option>
            ${docs.map((d) => `<option value="${d.id}" ${d.id === filterDoc ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}
          </select>
          <button class="btn btn-gold btn-sm" data-action="new-chat">${icon('plus')} New Chat</button>
        </div>
      </div>
      ${list.length ? `<div class="list">${list.map((s) => `
        <div class="list-item">
          <div class="grow">
            <a class="title" href="#/practice/${s.id}">${esc(s.title)}</a>
            <div class="sub">${esc(s.docName)} · ${esc(s.modeLabel)} · ${plural(s.answered, 'answer')}${s.averageScore !== null ? ` · ${s.averageScore}% avg` : ''} · ${timeAgo(s.updatedAt)}</div>
          </div>
          ${s.status === 'completed' ? '<span class="badge">Completed</span>' : '<span class="badge badge-gold">Active</span>'}
          <a class="btn btn-sm" href="#/practice/${s.id}">${s.status === 'completed' ? 'Open' : 'Resume'}</a>
          <button class="icon-btn" data-rename="${s.id}" data-title="${esc(s.title)}" title="Rename">${icon('edit')}</button>
          <button class="icon-btn" data-del="${s.id}" title="Delete">${icon('trash')}</button>
        </div>`).join('')}</div>` : '<div class="empty"><p>No chats here yet. Start one with “New Chat”.</p></div>'}
    </div>`);
  if (!ok) return;

  $('#histFilter').onchange = (e) => go(e.target.value ? `#/history/${e.target.value}` : '#/history');
  $$('[data-rename]').forEach((b) => b.onclick = async () => {
    const title = await promptModal('Rename chat', b.dataset.title);
    if (!title) return;
    try { await api.patch(`/api/sessions/${b.dataset.rename}`, { title }); refreshSidebar(); route(); }
    catch (err) { toast(err.message, 'error'); }
  });
  $$('[data-del]').forEach((b) => b.onclick = async () => {
    if (!await confirmModal('Delete this chat?', 'Its questions, answers and scores will be removed.')) return;
    try { await api.del(`/api/sessions/${b.dataset.del}`); toast('Chat deleted.', 'success'); refreshSidebar(); route(); }
    catch (err) { toast(err.message, 'error'); }
  });
}

// ============================================================= SETTINGS
async function viewSettings(token) {
  const s = await api.get('/api/settings');
  state.settings = s;
  const keyStatus = (k) => k.configured
    ? `<span class="badge badge-green">Configured</span><span class="muted">${esc(k.masked)} · from ${k.source === 'env' ? '.env file' : 'Settings'}</span>`
    : '<span class="badge badge-red">Not set</span>';
  const providerBlock = (id, name, k, model, keyHelp) => `
    <div class="card">
      <div class="card-head"><h2>${name}</h2><div class="key-status">${keyStatus(k)}</div></div>
      <div class="stack" style="gap:12px">
        <div class="field">
          <label for="${id}Key">API key</label>
          <input class="input" id="${id}Key" type="password" autocomplete="off" placeholder="${k.configured ? 'Leave empty to keep the current key' : 'Paste your API key'}" />
          <div class="hint">${keyHelp} The key is stored only on your computer by the backend and never sent back to the browser.</div>
        </div>
        <div class="field">
          <label for="${id}Model">Model</label>
          <input class="input" id="${id}Model" value="${esc(model)}" />
        </div>
        <div class="row">
          <button class="btn btn-sm" data-test="${id}">Test connection</button>
          ${k.configured && k.source === 'settings' ? `<button class="btn btn-sm btn-ghost btn-danger" data-remove="${id}">Remove saved key</button>` : ''}
          <span class="small" id="${id}TestResult"></span>
        </div>
      </div>
    </div>`;

  const voices = 'speechSynthesis' in window;
  const ok = paint(token, `
    <div class="stack" style="max-width:820px">
      <div class="card">
        <h2>Active AI provider</h2>
        <div class="provider-pick">
          ${[['gemini', 'Google Gemini', 'Fast and has a free tier'], ['claude', 'Anthropic Claude', 'Careful, high-quality grading']].map(([id, name, desc]) => `
            <button type="button" class="mode-opt ${s.provider === id ? 'selected' : ''}" data-provider="${id}"><b>${name}</b><span>${desc}</span></button>`).join('')}
        </div>
        <p class="hint" style="margin-bottom:0">Used for notes generation and answer evaluation. Switch any time.</p>
      </div>

      ${providerBlock('gemini', 'Gemini', s.gemini, s.geminiModel, 'Get a key at aistudio.google.com/apikey.')}
      ${providerBlock('claude', 'Claude', s.claude, s.claudeModel, 'Get a key at console.anthropic.com.')}

      <div class="row"><button class="btn btn-gold btn-lg" id="saveSettings">Save settings</button></div>

      <div class="card">
        <h2>Voice</h2>
        <div class="stack" style="gap:14px">
          <div class="small">
            Speech recognition: ${SpeechRec ? '<span class="badge badge-green">Supported</span>' : '<span class="badge badge-red">Not supported</span> <span class="muted">Use Chrome or Edge for voice answers. Typing always works.</span>'}
            &nbsp; Text-to-speech: ${voices ? '<span class="badge badge-green">Supported</span>' : '<span class="badge badge-red">Not supported</span>'}
          </div>
          <label class="switch"><input type="checkbox" id="autoRead" ${prefs.autoRead ? 'checked' : ''} /> Read questions and results aloud automatically</label>
          <div class="grid grid-2">
            <div class="field">
              <label for="lang">Speech language / accent</label>
              <select class="select" id="lang">
                ${[['en-IN', 'English (India)'], ['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['hi-IN', 'Hindi']].map(([v, l]) => `<option value="${v}" ${prefs.lang === v ? 'selected' : ''}>${l}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="rate">Speaking speed: <span id="rateVal">${prefs.rate}×</span></label>
              <input type="range" id="rate" min="0.6" max="1.6" step="0.1" value="${prefs.rate}" style="accent-color:var(--gold)" />
            </div>
          </div>
          <div class="row"><button class="btn btn-sm" id="testVoice" ${voices ? '' : 'disabled'}>${icon('speaker')} Test voice</button><span class="hint">Voice settings are saved in this browser.</span></div>
        </div>
      </div>
    </div>`);
  if (!ok) return;

  let provider = s.provider;
  $$('[data-provider]').forEach((b) => b.onclick = () => {
    provider = b.dataset.provider;
    $$('[data-provider]').forEach((x) => x.classList.toggle('selected', x === b));
  });

  const collect = () => ({
    provider,
    geminiApiKey: $('#geminiKey').value.trim(),
    claudeApiKey: $('#claudeKey').value.trim(),
    geminiModel: $('#geminiModel').value.trim(),
    claudeModel: $('#claudeModel').value.trim(),
  });

  const save = async (quiet) => {
    await api.put('/api/settings', collect());
    if (!quiet) toast('Settings saved.', 'success');
    refreshSidebar();
  };

  $('#saveSettings').onclick = async (e) => {
    e.currentTarget.disabled = true;
    try { await save(); route(); } catch (err) { toast(err.message, 'error'); e.currentTarget.disabled = false; }
  };

  $$('[data-test]').forEach((b) => b.onclick = async () => {
    const id = b.dataset.test;
    const out = $(`#${id}TestResult`);
    b.disabled = true;
    out.innerHTML = '<span class="row"><span class="spinner"></span> Testing…</span>';
    try {
      await save(true); // test what is typed in the form
      const r = await api.post('/api/settings/test', { provider: id });
      out.innerHTML = `<span style="color:var(--green)">✓ Connected to ${esc(r.model)} in ${(r.ms / 1000).toFixed(1)}s</span>`;
      $(`#${id}Key`).value = '';
    } catch (err) {
      out.innerHTML = `<span style="color:var(--red)">${esc(err.message)}</span>`;
    } finally {
      b.disabled = false;
    }
  });

  $$('[data-remove]').forEach((b) => b.onclick = async () => {
    if (!await confirmModal('Remove saved key?', 'The key saved from this page will be deleted. A key in the .env file (if any) will be used instead.', 'Remove')) return;
    try { await api.put('/api/settings', { [`${b.dataset.remove}ApiKey`]: null }); toast('Key removed.', 'success'); refreshSidebar(); route(); }
    catch (err) { toast(err.message, 'error'); }
  });

  $('#autoRead').onchange = (e) => { prefs.autoRead = e.target.checked; savePrefs(); };
  $('#lang').onchange = (e) => { prefs.lang = e.target.value; savePrefs(); };
  $('#rate').oninput = (e) => { prefs.rate = Number(e.target.value); $('#rateVal').textContent = `${prefs.rate}×`; savePrefs(); };
  $('#testVoice').onclick = () => speak('Hello! I will read your practice questions aloud like this.');
}

// ================================================================= BOOT
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action="new-chat"]');
  if (btn) { e.preventDefault(); go('#/practice/new'); }
});
$('#newChatBtn').onclick = () => go('#/practice/new');
$('#menuBtn').onclick = () => $('#sidebar').classList.add('open');
$('#backdrop').onclick = () => $('#sidebar').classList.remove('open');
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => {};

window.addEventListener('hashchange', route);
hydrateIcons();
refreshSidebar();
route();
