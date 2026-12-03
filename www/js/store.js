// حالة المستخدم وحفظها محلياً + حسابات نقاط الضعف والجاهزية.
import { call, hasPlugin } from './native.js';
import { QUESTIONS, QMAP, TOPICS } from './bank.js';

const KEY = 'darb.v2';
const DEFAULT = {
  onboarded: false,
  name: '',
  theme: 'system',            // system | light | dark
  examPreset: 'standard',
  reminder: { on: false, hour: 20, minute: 0 },
  premium: { active: false, source: null, checkedAt: 0 },
  // q[id] = { n: مرات, w: أخطاء, s: سلسلة صحيحة, last: 0|1, t: وقت آخر محاولة, box: صندوق لايتنر 0..5 }
  q: {},
  exams: [],                  // { at, preset, score, total, pct, passed, secs, topics:{id:[ok,total]} }
  days: {},                   // 'YYYY-MM-DD' => عدد الأسئلة
  freeExamDay: '', freeExamsUsed: 0,
  dailyGoal: 20,
};

export let state = structuredClone(DEFAULT);
const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);

export async function load() {
  let raw = null;
  try {
    if (hasPlugin('Preferences')) raw = (await call('Preferences', 'get', { key: KEY })).value;
  } catch { /* fallback */ }
  if (!raw) { try { raw = localStorage.getItem(KEY); } catch { /* private mode */ } }
  if (raw) { try { state = { ...structuredClone(DEFAULT), ...JSON.parse(raw) }; } catch { /* corrupt */ } }
  return state;
}

let timer = null;
export function save() {
  listeners.forEach((fn) => fn(state));
  clearTimeout(timer);
  timer = setTimeout(() => {
    const raw = JSON.stringify(state);
    try { localStorage.setItem(KEY, raw); } catch { /* ignore */ }
    if (hasPlugin('Preferences')) call('Preferences', 'set', { key: KEY, value: raw }).catch(() => {});
  }, 150);
}

export function reset() {
  const keep = { premium: state.premium, theme: state.theme, onboarded: true, name: state.name };
  state = { ...structuredClone(DEFAULT), ...keep };
  save();
}

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function record(id, correct) {
  const r = state.q[id] || { n: 0, w: 0, s: 0, last: 0, t: 0, box: 0 };
  r.n++; r.t = Date.now(); r.last = correct ? 1 : 0;
  if (correct) { r.s++; r.box = Math.min(5, r.box + 1); } else { r.w++; r.s = 0; r.box = 0; }
  state.q[id] = r;
  const d = today();
  state.days[d] = (state.days[d] || 0) + 1;
  save();
}

// ── التحليلات ──
export function topicStats(topicId) {
  const qs = QUESTIONS.filter((q) => q.topic === topicId);
  let seen = 0, mastered = 0, n = 0, ok = 0;
  for (const q of qs) {
    const r = state.q[q.id];
    if (!r) continue;
    seen++; n += r.n; ok += r.n - r.w;
    if (r.box >= 2 && r.last) mastered++;
  }
  return { total: qs.length, seen, mastered, acc: n ? ok / n : null, coverage: seen / qs.length, mastery: mastered / qs.length };
}

export function weakTopics(limit = 3) {
  return TOPICS.map((t) => ({ t, st: topicStats(t.id) }))
    .filter((x) => x.st.seen >= 3)
    .map((x) => ({ ...x, score: x.st.mastery * 0.6 + (x.st.acc ?? 0) * 0.4 }))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit);
}

export function mistakes() {
  return QUESTIONS.filter((q) => {
    const r = state.q[q.id];
    return r && r.w > 0 && (r.last === 0 || r.box < 2);
  }).sort((a, b) => (state.q[b.id].w - state.q[a.id].w) || (state.q[b.id].t - state.q[a.id].t));
}

// الجاهزية: إتقان كل موضوع موزوناً بوزنه في الاختبار + أداء آخر الاختبارات
import { EXAM_MIX } from '../data/exams.js';
export function readiness() {
  let mastery = 0, wsum = 0;
  for (const t of TOPICS) {
    const w = EXAM_MIX[t.id] ?? 0.05;
    const st = topicStats(t.id);
    // نصف الدرجة على الإتقان، ونصفها على الدقة مضروبة في التغطية
    mastery += w * (st.mastery * 0.6 + (st.acc ?? 0) * st.coverage * 0.4);
    wsum += w;
  }
  mastery /= wsum;
  const recent = state.exams.slice(-3);
  const examAvg = recent.length ? recent.reduce((a, e) => a + e.pct, 0) / recent.length / 100 : 0;
  const score = recent.length ? mastery * 0.55 + examAvg * 0.45 : mastery * 0.8;
  return Math.round(Math.min(1, score) * 100);
}

export function streak() {
  let n = 0;
  const d = new Date();
  if (!state.days[today(d)]) d.setDate(d.getDate() - 1);
  while (state.days[today(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// اختيار أسئلة تدريب ذكي: الأخطاء المستحقة أولاً ثم غير المرئية ثم الأقل إتقاناً
export function pickPractice(pool, count) {
  const now = Date.now();
  const DAY = 864e5;
  const due = (r) => now - r.t > [0, 0.5, 1, 3, 7, 14][r.box] * DAY;
  const scored = pool.map((q) => {
    const r = state.q[q.id];
    let p;
    if (!r) p = 2 + Math.random();
    else if (r.last === 0) p = 4 + Math.random();
    else if (due(r)) p = 1 + Math.random() + (5 - r.box) * 0.2;
    else p = Math.random() * 0.5;
    return { q, p };
  });
  return scored.sort((a, b) => b.p - a.p).slice(0, count).map((x) => x.q);
}

export { QMAP };
