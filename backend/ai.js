// AI provider layer (Gemini + Claude) and study-notes generation.
// Uses Node's built-in fetch (Node 18+), so no extra SDKs are needed.

const storage = require('./storage');

const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS) || 180000;
const RETRY_STATUSES = new Set([429, 500, 502, 503, 504, 529]);

class AIError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function providerName(p) {
  return p === 'claude' ? 'Claude' : 'Gemini';
}

async function postJson(url, headers, body, provider) {
  const name = providerName(provider);
  for (let attempt = 1; attempt <= 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      if (attempt < 3) { await sleep(1500 * attempt); continue; }
      const reason = err.name === 'AbortError' ? 'the request timed out' : (err.cause?.code || err.message);
      throw new AIError(`Could not reach the ${name} API (${reason}). Check your internet connection and try again.`, 503);
    }
    clearTimeout(timer);

    const raw = await res.text();
    let data = null;
    try { data = JSON.parse(raw); } catch { /* not JSON */ }

    if (res.ok) return data;

    if (RETRY_STATUSES.has(res.status) && attempt < 3) {
      await sleep(2500 * attempt);
      continue;
    }
    const apiMsg = data?.error?.message || data?.error?.error?.message || raw.slice(0, 300) || res.statusText;
    if (res.status === 401 || res.status === 403 || /api key not valid|invalid x-api-key/i.test(apiMsg)) {
      throw new AIError(`${name} rejected the API key. Please check it in Settings. (${apiMsg})`, 401);
    }
    if (res.status === 404) {
      throw new AIError(`${name} model not found. Check the model name in Settings. (${apiMsg})`, 400);
    }
    if (res.status === 429) {
      throw new AIError(`${name} rate limit or quota reached. Wait a minute and try again. (${apiMsg})`, 429);
    }
    throw new AIError(`${name} API error ${res.status}: ${apiMsg}`, 502);
  }
}

async function callGemini({ system, prompt, maxTokens, temperature, json, cfg }) {
  if (!cfg.geminiApiKey) throw new AIError('Gemini API key is missing. Add it in Settings or in the .env file.', 400);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.geminiModel)}:generateContent`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature, maxOutputTokens: maxTokens },
  };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  if (json) body.generationConfig.responseMimeType = 'application/json';

  const data = await postJson(url, { 'x-goog-api-key': cfg.geminiApiKey }, body, 'gemini');
  if (data?.promptFeedback?.blockReason) {
    throw new AIError(`Gemini blocked this request (${data.promptFeedback.blockReason}).`, 422);
  }
  const cand = data?.candidates?.[0];
  const text = (cand?.content?.parts || []).map((p) => p.text || '').join('');
  if (!text) throw new AIError(`Gemini returned an empty response (${cand?.finishReason || 'unknown reason'}).`, 502);
  return { text, truncated: cand?.finishReason === 'MAX_TOKENS' };
}

async function callClaude({ system, prompt, maxTokens, temperature, cfg }) {
  if (!cfg.claudeApiKey) throw new AIError('Claude API key is missing. Add it in Settings or in the .env file.', 400);
  const body = {
    model: cfg.claudeModel,
    max_tokens: maxTokens,
    temperature,
    messages: [{ role: 'user', content: prompt }],
  };
  if (system) body.system = system;
  const data = await postJson(
    'https://api.anthropic.com/v1/messages',
    { 'x-api-key': cfg.claudeApiKey, 'anthropic-version': '2023-06-01' },
    body,
    'claude'
  );
  const text = (data?.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  if (!text) throw new AIError('Claude returned an empty response.', 502);
  return { text, truncated: data?.stop_reason === 'max_tokens' };
}

async function callAI({ system, prompt, maxTokens = 8192, temperature = 0.3, json = false, provider, config }) {
  const cfg = config || storage.getConfig();
  const p = provider || cfg.provider;
  if (p === 'gemini') return callGemini({ system, prompt, maxTokens, temperature, json, cfg });
  if (p === 'claude') return callClaude({ system, prompt, maxTokens, temperature, cfg });
  throw new AIError(`Unknown AI provider "${p}". Choose Gemini or Claude in Settings.`, 400);
}

function parseJson(text) {
  const cleaned = text.replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(cleaned); } catch { /* try harder */ }
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end > start) {
    try { return JSON.parse(cleaned.slice(start, end + 1)); } catch { /* fall through */ }
  }
  return null;
}

// Calls the AI and parses a JSON object from the reply. Retries once if the JSON is broken.
async function callAIJson(opts) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const { text, truncated } = await callAI({ ...opts, json: true });
    const parsed = parseJson(text);
    if (parsed && typeof parsed === 'object') return parsed;
    if (attempt === 2) {
      throw new AIError(truncated
        ? 'The AI response was cut off because it was too long. Try a smaller PDF or lower CHUNK_SIZE in .env.'
        : 'The AI returned a response that could not be read. Please try again.', 502);
    }
  }
}

async function testConnection(provider) {
  const cfg = storage.getConfig();
  const p = provider || cfg.provider;
  const started = Date.now();
  const { text } = await callAI({
    provider: p,
    config: cfg,
    prompt: 'Reply with only the word: OK',
    maxTokens: 512,
    temperature: 0,
  });
  return {
    ok: true,
    provider: p,
    model: p === 'claude' ? cfg.claudeModel : cfg.geminiModel,
    reply: text.trim().slice(0, 80),
    ms: Date.now() - started,
  };
}

// ---------------------------------------------------------------------------
// Study notes + question bank generation
// ---------------------------------------------------------------------------

const NOTES_SYSTEM = `You are an expert teacher who turns textbook material into exam study notes.
You must use ONLY the information in the TEXT the user provides. Never add facts, examples, numbers,
dates, names or definitions that are not supported by the TEXT. If something is not in the TEXT, leave it out.
Always reply with valid JSON only, with no extra commentary.`;

function buildNotesPrompt(docName, chunk, index, total) {
  return `Document: "${docName}" (part ${index + 1} of ${total}).

Create exam-focused study material from the TEXT below.

RULES
- Use ONLY facts stated in the TEXT. No outside knowledge.
- Every answer must be supported by the TEXT.
- Use the chapter / unit / section headings found in the TEXT as chapter titles. If there are none, give each major topic a short descriptive title.
- Write clearly and simply for a student revising for exams.
- If the TEXT is only front matter (cover, contents, index) with no real content, return empty arrays.

Return JSON in exactly this shape:
{
  "chapters": [
    {
      "title": "Chapter title",
      "summary": "4-8 sentence summary of this chapter's content in this part",
      "definitions": [{ "term": "Term", "definition": "Definition from the text" }],
      "keyConcepts": ["Concept explained in one or two sentences"],
      "importantPoints": ["Short exam-relevant point"]
    }
  ],
  "questions": [
    {
      "type": "short",
      "question": "Question text",
      "answer": "Model answer based on the text",
      "chapter": "Matching chapter title",
      "important": true
    },
    {
      "type": "mcq",
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctOption": 0,
      "answer": "Option A — one-line reason from the text",
      "chapter": "Matching chapter title",
      "important": false
    }
  ],
  "faq": [{ "question": "A frequently asked exam question", "chapter": "Matching chapter title" }]
}

Quantity guide for this part (use fewer if the text is short):
- 4-8 "short" questions (answer: 1-3 sentences)
- 2-4 "long" questions (answer: 5-8 sentences covering all main points)
- 4-8 "mcq" questions (exactly 4 options; "correctOption" is the 0-based index; wrong options must be clearly wrong according to the text)
- 3-6 "faq" items: the questions most likely to appear in exams for this material
Set "important": true only for questions about central, frequently examined ideas.
Do not repeat the same question in different words.

TEXT:
"""
${chunk}
"""`;
}

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9ऀ-ॿ ]+/g, ' ').replace(/\s+/g, ' ').trim();

const STOPWORDS = new Set('a an the is are was were be of in on to for and or with by its it this that what which who how why when where does do did define explain describe write short note notes briefly about between give any two main'.split(' '));

function wordSet(s) {
  return new Set(norm(s).split(' ').filter((w) => w && !STOPWORDS.has(w)));
}

function similarity(a, b) {
  const A = wordSet(a);
  const B = wordSet(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

const str = (v, max = 4000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const strList = (arr) => (Array.isArray(arr) ? arr.map((x) => str(x, 1500)).filter(Boolean) : []);

function pushUnique(target, items, keyFn = norm) {
  const seen = new Set(target.map(keyFn));
  for (const item of items) {
    const k = keyFn(item);
    if (k && !seen.has(k)) { seen.add(k); target.push(item); }
  }
}

// Merge per-chunk results into one set of notes + a de-duplicated question bank.
function mergeResults(results) {
  const chapters = [];
  const chapterByKey = new Map();
  const questions = [];
  const faq = [];

  const chapterTitle = (raw) => {
    const title = str(raw, 200) || 'General';
    const key = norm(title);
    return chapterByKey.get(key)?.title || title;
  };

  for (const r of results) {
    if (!r) continue;
    for (const c of Array.isArray(r.chapters) ? r.chapters : []) {
      const title = str(c?.title, 200) || 'General';
      const key = norm(title);
      let ch = chapterByKey.get(key);
      if (!ch) {
        ch = { title, summary: '', definitions: [], keyConcepts: [], importantPoints: [] };
        chapterByKey.set(key, ch);
        chapters.push(ch);
      }
      const summary = str(c.summary, 5000);
      if (summary) ch.summary = ch.summary ? `${ch.summary}\n\n${summary}` : summary;
      const defs = (Array.isArray(c.definitions) ? c.definitions : [])
        .map((d) => ({ term: str(d?.term, 200), definition: str(d?.definition, 1500) }))
        .filter((d) => d.term && d.definition);
      pushUnique(ch.definitions, defs, (d) => norm(d.term));
      pushUnique(ch.keyConcepts, strList(c.keyConcepts));
      pushUnique(ch.importantPoints, strList(c.importantPoints));
    }

    for (const q of Array.isArray(r.questions) ? r.questions : []) {
      const type = ['short', 'long', 'mcq'].includes(q?.type) ? q.type : null;
      const question = str(q?.question, 1500);
      let answer = str(q?.answer, 5000);
      if (!type || !question) continue;

      const item = { id: storage.newId(), type, question, answer, chapter: chapterTitle(q.chapter), important: q.important === true };
      if (type === 'mcq') {
        const options = strList(q.options).slice(0, 6);
        let correct = q.correctOption;
        if (typeof correct === 'string' && /^[A-Fa-f]$/.test(correct.trim())) correct = correct.trim().toUpperCase().charCodeAt(0) - 65;
        correct = Number(correct);
        if (options.length < 2 || !Number.isInteger(correct) || correct < 0 || correct >= options.length) continue;
        item.options = options;
        item.correctOption = correct;
        if (!answer) answer = options[correct];
        item.answer = answer;
      }
      if (!item.answer) continue;

      const duplicate = questions.some((e) => norm(e.question) === norm(question) || (e.type === type && similarity(e.question, question) >= 0.8));
      if (!duplicate) questions.push(item);
    }

    const faqItems = (Array.isArray(r.faq) ? r.faq : [])
      .map((f) => (typeof f === 'string' ? { question: str(f, 1000), chapter: '' } : { question: str(f?.question, 1000), chapter: str(f?.chapter, 200) }))
      .filter((f) => f.question)
      .map((f) => ({ ...f, chapter: f.chapter ? chapterTitle(f.chapter) : '' }));
    for (const f of faqItems) {
      if (!faq.some((e) => similarity(e.question, f.question) >= 0.8)) faq.push(f);
    }
  }

  return { notes: { chapters, faq }, questions };
}

async function runPool(tasks, limit) {
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, tasks.length) }, async () => {
    while (i < tasks.length) {
      const idx = i++;
      await tasks[idx]();
    }
  });
  await Promise.all(workers);
}

async function generateStudyMaterial({ docName, chunks, onProgress }) {
  const cfg = storage.getConfig();
  const results = new Array(chunks.length);
  let done = 0;
  const tasks = chunks.map((chunk, i) => async () => {
    results[i] = await callAIJson({
      system: NOTES_SYSTEM,
      prompt: buildNotesPrompt(docName, chunk, i, chunks.length),
      maxTokens: 16000,
      temperature: 0.2,
      config: cfg,
    });
    done++;
    onProgress?.(done, chunks.length);
  });
  await runPool(tasks, Number(process.env.AI_CONCURRENCY) || 2);
  const merged = mergeResults(results);
  merged.provider = cfg.provider;
  merged.model = cfg.provider === 'claude' ? cfg.claudeModel : cfg.geminiModel;
  return merged;
}

module.exports = { AIError, callAI, callAIJson, parseJson, testConnection, generateStudyMaterial, mergeResults, norm, similarity };
