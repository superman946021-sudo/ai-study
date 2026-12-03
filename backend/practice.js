// Practice session logic: question selection per mode, no-repeat rotation, mock tests, progress.

const storage = require('./storage');

const MODES = {
  random: 'Random Practice',
  chapter: 'Chapter-wise',
  important: 'Important Questions',
  weak: 'Weak Topics',
  mock: 'Mock Test',
};

class PracticeError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Latest result per question across all sessions for one document.
function latestResults(docId) {
  const latest = new Map();
  for (const s of storage.listSessions()) {
    if (s.docId !== docId) continue;
    for (const a of s.attempts) {
      if (a.skipped) continue;
      const prev = latest.get(a.questionId);
      if (!prev || a.at > prev.at) latest.set(a.questionId, a);
    }
  }
  return latest;
}

function weakQuestionIds(docId) {
  const ids = new Set();
  for (const [qid, a] of latestResults(docId)) {
    if (a.result.verdict !== 'Correct') ids.add(qid);
  }
  return ids;
}

function buildPool(doc, session) {
  const all = doc.questions || [];
  switch (session.mode) {
    case 'chapter': return all.filter((q) => q.chapter === session.chapter);
    case 'important': return all.filter((q) => q.important);
    case 'weak': {
      const weak = weakQuestionIds(doc.id);
      return all.filter((q) => weak.has(q.id));
    }
    case 'mock': {
      const byId = new Map(all.map((q) => [q.id, q]));
      return session.plan.map((id) => byId.get(id)).filter(Boolean);
    }
    default: return all;
  }
}

function createSession({ doc, mode, chapter, mockSize }) {
  if (!MODES[mode]) throw new PracticeError('Unknown practice mode.');
  if (!doc.questions?.length) throw new PracticeError('This document has no question bank yet. Generate AI notes first.');

  const session = {
    id: storage.newId(),
    docId: doc.id,
    docName: doc.name,
    mode,
    chapter: null,
    title: `${doc.name.replace(/\.pdf$/i, '')} · ${MODES[mode]}`,
    status: 'active',
    round: 1,
    askedIds: [],
    currentQuestionId: null,
    answeredCurrent: false,
    attempts: [],
    messages: [],
    createdAt: storage.now(),
    updatedAt: storage.now(),
  };

  if (mode === 'chapter') {
    if (typeof chapter !== 'string' || !doc.questions.some((q) => q.chapter === chapter)) {
      throw new PracticeError('Please choose a chapter that has questions.');
    }
    session.chapter = chapter;
    session.title = `${chapter} · Chapter-wise`;
  }

  if (mode === 'mock') {
    const size = Math.max(3, Math.min(50, Number(mockSize) || 10));
    // Mix of question types, important ones first in the draw.
    const picked = shuffle(doc.questions).sort((a, b) => Number(b.important) - Number(a.important)).slice(0, size);
    session.plan = shuffle(picked).map((q) => q.id);
  }

  const pool = buildPool(doc, session);
  if (!pool.length) {
    const msg = mode === 'weak'
      ? 'No weak topics yet. Questions you answer incorrectly or partially will appear here.'
      : mode === 'important'
        ? 'No questions are marked important for this document.'
        : 'No questions available for this selection.';
    throw new PracticeError(msg);
  }

  session.messages.push({
    id: storage.newId(),
    role: 'system',
    text: mode === 'mock'
      ? `Mock test started: ${pool.length} questions. Your final score appears at the end.`
      : `${MODES[mode]} started with ${pool.length} question${pool.length === 1 ? '' : 's'}. Questions won't repeat until you've seen them all.`,
    at: storage.now(),
  });
  return session;
}

function questionMessage(q, number) {
  return {
    id: storage.newId(),
    role: 'question',
    questionId: q.id,
    number,
    type: q.type,
    text: q.question,
    options: q.type === 'mcq' ? q.options : undefined,
    chapter: q.chapter,
    important: q.important,
    at: storage.now(),
  };
}

function finishMock(session) {
  const answered = session.attempts;
  const total = session.plan.length;
  const sum = answered.reduce((acc, a) => acc + (a.skipped ? 0 : a.result.score), 0);
  const correct = answered.filter((a) => !a.skipped && a.result.verdict === 'Correct').length;
  const partial = answered.filter((a) => !a.skipped && a.result.verdict === 'Partially Correct').length;
  session.status = 'completed';
  session.currentQuestionId = null;
  session.messages.push({
    id: storage.newId(),
    role: 'summary',
    total,
    correct,
    partial,
    skipped: answered.filter((a) => a.skipped).length,
    score: total ? Math.round(sum / total) : 0,
    at: storage.now(),
  });
}

function nextQuestion(session, doc) {
  if (session.status === 'completed') throw new PracticeError('This session is finished. Start a new chat to practice again.');

  // Moving on without answering counts as a skip.
  if (session.currentQuestionId && !session.answeredCurrent) {
    session.attempts.push({ questionId: session.currentQuestionId, skipped: true, at: storage.now() });
    session.messages.push({ id: storage.newId(), role: 'system', text: 'Question skipped.', at: storage.now() });
  }

  const pool = buildPool(doc, session);

  if (session.mode === 'mock') {
    if (session.askedIds.length >= pool.length) {
      finishMock(session);
      return session;
    }
    const q = pool[session.askedIds.length];
    session.askedIds.push(q.id);
    session.currentQuestionId = q.id;
    session.answeredCurrent = false;
    session.messages.push(questionMessage(q, session.askedIds.length));
    return session;
  }

  if (!pool.length) {
    session.status = 'completed';
    session.currentQuestionId = null;
    session.messages.push({
      id: storage.newId(), role: 'system', at: storage.now(),
      text: session.mode === 'weak' ? 'No weak questions left — great work!' : 'No questions left in this set.',
    });
    return session;
  }

  let remaining = pool.filter((q) => !session.askedIds.includes(q.id));
  if (!remaining.length) {
    session.messages.push({
      id: storage.newId(), role: 'system', at: storage.now(),
      text: `You've gone through all ${pool.length} questions in this set. Starting round ${session.round + 1}.`,
    });
    session.round += 1;
    const last = session.currentQuestionId;
    session.askedIds = [];
    remaining = pool.length > 1 ? pool.filter((q) => q.id !== last) : pool;
  }

  const q = remaining[Math.floor(Math.random() * remaining.length)];
  session.askedIds.push(q.id);
  session.currentQuestionId = q.id;
  session.answeredCurrent = false;
  const number = session.messages.filter((m) => m.role === 'question').length + 1;
  session.messages.push(questionMessage(q, number));
  return session;
}

function recordAnswer(session, doc, question, answer, inputMethod, result) {
  session.messages.push({ id: storage.newId(), role: 'answer', text: answer, inputMethod, at: storage.now() });
  session.messages.push({ id: storage.newId(), role: 'evaluation', questionId: question.id, result, at: storage.now() });
  session.attempts.push({
    questionId: question.id,
    chapter: question.chapter,
    answer,
    inputMethod,
    result: { score: result.score, verdict: result.verdict },
    at: storage.now(),
  });
  session.answeredCurrent = true;
  if (session.mode === 'mock' && session.askedIds.length >= session.plan.length) finishMock(session);
}

function progressFor(session, doc) {
  const pool = doc ? buildPool(doc, session) : [];
  const done = session.attempts.filter((a) => !a.skipped);
  const avg = done.length ? Math.round(done.reduce((s, a) => s + a.result.score, 0) / done.length) : null;
  return {
    asked: session.askedIds.length,
    total: pool.length,
    round: session.round,
    answered: done.length,
    correct: done.filter((a) => a.result.verdict === 'Correct').length,
    averageScore: avg,
  };
}

function chaptersOf(doc) {
  const counts = new Map();
  for (const q of doc.questions || []) counts.set(q.chapter, (counts.get(q.chapter) || 0) + 1);
  return [...counts].map(([title, questionCount]) => ({ title, questionCount }));
}

module.exports = { MODES, PracticeError, createSession, nextQuestion, recordAnswer, progressFor, chaptersOf, weakQuestionIds, latestResults };
