// يجمع بنك الأسئلة من ملفات البيانات ويولّد أسئلة الإشارات تلقائياً.
import { TOPICS } from '../data/topics.js';
import { SIGNS, SIGN_CATEGORIES } from '../data/signs.js';
import signs from '../data/questions/signs.js';
import priority from '../data/questions/priority.js';
import rules from '../data/questions/rules.js';
import speed from '../data/questions/speed.js';
import safety from '../data/questions/safety.js';
import car from '../data/questions/car.js';
import emergency from '../data/questions/emergency.js';
import law from '../data/questions/law.js';

const FILES = { signs, priority, rules, speed, safety, car, emergency, law };

// مولّد أرقام شبه عشوائية ثابت حتى تبقى الأسئلة المولّدة ثابتة بين التشغيلات
function seeded(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}
const shuffleWith = (arr, rnd) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

function signQuestions() {
  const actionQs = SIGNS.map((sg) => {
    const rnd = seeded(sg.id + ':act');
    const others = SIGNS.filter((o) => o.id !== sg.id && o.action !== sg.action);
    const same = others.filter((o) => o.cat === sg.cat);
    const pool = same.length >= 3 ? same : others;
    const wrong = shuffleWith(pool, rnd).slice(0, 3).map((o) => o.action);
    return {
      id: 'sga-' + sg.id, topic: 'signs', sign: sg.id, auto: true,
      q: 'رأيت هذه الإشارة. ماذا يجب أن تفعل؟',
      o: [sg.action, ...wrong], c: 0,
      x: `هذه إشارة «${sg.name}»: ${sg.meaning}`,
      free: false,
    };
  });
  return [...nameQs(), ...actionQs];
}

function nameQs() {
  return SIGNS.map((sg) => {
    const rnd = seeded(sg.id);
    const same = SIGNS.filter((o) => o.id !== sg.id && o.cat === sg.cat);
    const pool = same.length >= 3 ? same : SIGNS.filter((o) => o.id !== sg.id);
    const wrong = shuffleWith(pool, rnd).slice(0, 3).map((o) => o.name);
    return {
      id: 'sg-' + sg.id, topic: 'signs', sign: sg.id, auto: true,
      q: 'ماذا تعني هذه الإشارة؟',
      o: [sg.name, ...wrong], c: 0,
      x: `${sg.meaning} ${sg.action}`,
      free: !!sg.free,
    };
  });
}

// ترتيب الخيارات يُخلط بشكل ثابت لكل سؤال حتى لا تكون الإجابة الصحيحة في نفس الموضع دائماً
function normalize(q, topic) {
  const rnd = seeded(q.id + ':opts');
  const idx = shuffleWith(q.o.map((_, i) => i), rnd);
  return { ...q, topic, o: idx.map((i) => q.o[i]), c: idx.indexOf(q.c) };
}

export const QUESTIONS = [];
for (const t of TOPICS) {
  const list = (FILES[t.id] || []).map((q, i) => ({ ...normalize(q, t.id), free: i < t.freeCount }));
  if (t.id === 'signs') {
    const auto = signQuestions().map((q) => normalize(q, 'signs'));
    QUESTIONS.push(...auto);
  }
  QUESTIONS.push(...list);
}
export const QMAP = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
export const SIGNMAP = Object.fromEntries(SIGNS.map((s) => [s.id, s]));
export const TOPICMAP = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
export { TOPICS, SIGNS, SIGN_CATEGORIES };

export const byTopic = (id) => QUESTIONS.filter((q) => q.topic === id);
