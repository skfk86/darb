import { QUESTIONS, QMAP, SIGNS, SIGN_CATEGORIES, SIGNMAP, TOPICS, TOPICMAP, byTopic } from './bank.js';
import { renderSign } from './sign-render.js';
import * as S from './store.js';
import * as Billing from './billing.js';
import * as Notify from './notify.js';
import { call, hasPlugin, isNative } from './native.js';
import { EXAM_PRESETS, EXAM_MIX, FREE_EXAMS_PER_DAY } from '../data/exams.js';
import { PRODUCTS } from '../data/products.js';
import { icon } from './icons.js';
import { LESSONS } from '../data/lessons.js';
import { sceneFor } from './scenes.js';
import { mascot, buddy, say, dailyTip, setPro } from './mascot.js';

const $app = document.getElementById('app');
const $nav = document.getElementById('nav');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (x) => Math.round((x || 0) * 100);
const AR = ['أ', 'ب', 'ج', 'د'];
const num = (n) => String(n);
const st = () => S.state;
const premium = () => Billing.isPremium();
const canAccess = (q) => premium() || q.free;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ═════════ التنقل ═════════
const stack = [];
let current = null;
let session = null; // جلسة تدريب أو اختبار نشطة
let examTimer = null;

function go(name, params = {}, { replace = false } = {}) {
  if (current && !replace) stack.push(current);
  current = { name, params };
  render();
  window.scrollTo(0, 0);
}
function back() {
  if (document.querySelector('.scrim')) { closeSheet(); return true; }
  if (current?.name === 'exam' && session && !session.done) { confirmLeaveExam(); return true; }
  if (stack.length) { current = stack.pop(); render(); return true; }
  if (current?.name !== 'home') { current = { name: 'home', params: {} }; render(); return true; }
  return false;
}
function tab(name) { closeSheet(); stack.length = 0; current = { name, params: {} }; render(); window.scrollTo(0, 0); }

const TABS = [
  { id: 'home', label: 'الرئيسية', ic: 'home' },
  { id: 'learn', label: 'التعلّم', ic: 'book' },
  { id: 'signs', label: 'الإشارات', ic: 'sign' },
  { id: 'progress', label: 'تقدّمي', ic: 'chart' },
];

function renderNav() {
  const show = TABS.some((t) => t.id === current.name) && st().onboarded;
  $nav.classList.toggle('hidden', !show);
  $app.classList.toggle('no-nav', !show);
  if (!show) return;
  $nav.innerHTML = TABS.map((t) => `<button data-tab="${t.id}" class="${current.name === t.id ? 'on' : ''}" aria-label="${t.label}">${icon(t.ic)}<span>${t.label}</span></button>`).join('');
}

function render() {
  clearInterval(examTimer);
  setPro(premium());
  document.body.classList.toggle('is-pro', premium());
  if (!st().onboarded && current.name !== 'onboarding') current = { name: 'onboarding', params: { step: 0 } };
  const fn = SCREENS[current.name] || SCREENS.home;
  $app.innerHTML = `<div class="screen">${fn(current.params)}</div>`;
  renderNav();
  AFTER[current.name]?.(current.params);
}

const header = (title, { backBtn = true, sub = '', right = '' } = {}) => `
  <div class="top">
    ${backBtn ? `<button class="icon-btn back" data-act="back" aria-label="رجوع">${icon('arrow')}</button>` : ''}
    <div style="flex:1"><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>
    ${right}
  </div>`;

// تفعيل التذكير دون أن يتجمّد الزر: مهلة 20 ثانية ورسالة واضحة لكل نتيجة
async function enableReminder(h, m) {
  const timeout = new Promise((r) => setTimeout(() => r({ ok: false, reason: 'timeout' }), 20000));
  const res = await Promise.race([Notify.enable(h, m).catch((e) => ({ ok: false, reason: 'error', e })), timeout]);
  st().reminder.on = !!res.ok; S.save();
  const t = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  toast(res.ok ? `تم ✓ سأذكّرك يومياً الساعة ${t}` : res.reason === 'denied' ? 'اسمح لدرب بالإشعارات من إعدادات الجهاز ثم فعّل التذكير من الإعدادات'
    : res.reason === 'web' ? 'التذكير متاح في تطبيق أندرويد' : 'تعذّر تفعيل التذكير، جرّب من الإعدادات');
  if (current.name === 'settings') render();
  return res;
}

function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

function ring(value, size = 104, stroke = 10, color = '#fff', track = 'rgba(255,255,255,.18)') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${track}" stroke-width="${stroke}" fill="none"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${color}" stroke-width="${stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - value / 100)}" style="transition:stroke-dashoffset .8s"/></svg>`;
}

const readinessLabel = (r) => r >= 85 ? 'جاهز للاختبار 🎉' : r >= 65 ? 'قريب جداً — استمر' : r >= 35 ? 'تقدّم جيد' : 'بداية الطريق';

// ═════════ الشاشات ═════════
const SCREENS = {};
const AFTER = {};

SCREENS.onboarding = ({ step = 0 }) => {
  const dots = `<div class="dots">${[0, 1, 2].map((i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>`;
  if (step === 0) return `<div class="onb">
    <div><div class="art">${mascot('wave', 140)}</div>
    <h1>أهلاً! أنا رفيق 👋</h1><p>سأرافقك في درب، طريقك الأقصر لاجتياز اختبار رخصة القيادة: بنك أسئلة شامل، شرح لكل إشارة، واختبارات تحاكي الاختبار الحقيقي.</p></div>
    <div>${dots}<button class="btn" data-act="onb" data-step="1">ابدأ</button></div></div>`;
  if (step === 1) return `<div class="onb">
    <div><div class="art" style="margin:0 0 8px">${mascot('think', 90)}</div><h1>ما مستواك الآن؟</h1><p>نضبط لك نوع الاختبار التجريبي الافتراضي. يمكنك تغييره لاحقاً.</p>
    <div style="margin-top:20px">${EXAM_PRESETS.map((p) => `<button class="plan ${st().examPreset === p.id ? 'on' : ''}" data-act="pick-preset" data-id="${p.id}"><span class="radio"></span><div><b>${p.name}</b><div class="tiny">${p.questions} سؤالاً · ${p.minutes} دقيقة · النجاح ${p.passPct}%</div></div></button>`).join('')}</div></div>
    <div>${dots}<button class="btn" data-act="onb" data-step="2">التالي</button></div></div>`;
  return `<div class="onb">
    <div><div class="art">${mascot('happy', 120)}</div><h1>سأذكّرك كل يوم</h1><p>عشر دقائق يومياً تكفي. اختر وقت التذكير المناسب لك.</p>
    <div class="card" style="margin-top:20px;display:flex;align-items:center;justify-content:space-between"><b>وقت التذكير</b><input type="time" id="onb-time" value="${String(st().reminder.hour).padStart(2, '0')}:${String(st().reminder.minute).padStart(2, '0')}"></div></div>
    <div>${dots}<button class="btn" data-act="onb-finish" data-remind="1">فعّل التذكير وابدأ</button>
    <button class="btn ghost" style="margin-top:10px" data-act="onb-finish">لاحقاً</button></div></div>`;
};

SCREENS.home = () => {
  const r = S.readiness();
  const mist = S.mistakes().filter(canAccess).length;
  const weak = S.weakTopics(1)[0];
  const todayN = st().days[S.today()] || 0;
  const goal = st().dailyGoal;
  const exams = st().exams;
  const last = exams[exams.length - 1];
  let preset = EXAM_PRESETS.find((p) => p.id === st().examPreset) || EXAM_PRESETS[0];
  if (!premium() && !preset.free) preset = EXAM_PRESETS.find((p) => p.free) || preset;
  return `
  ${header(st().name ? `مرحباً ${esc(st().name)}` : 'درب', { backBtn: false, sub: premium() ? '<span class="pro-tag">👑 مشترك درب الكامل</span>' : 'استعد لاختبار الرخصة بثقة', right: `<button class="icon-btn" data-act="go" data-to="settings" aria-label="الإعدادات">${icon('settings')}</button>` })}
  ${buddy(r >= 85 ? 'cheer' : 'idle', todayN >= goal ? 'أنجزت هدف اليوم! 🎉 ' + dailyTip() : dailyTip(), 64)}
  <div class="hero">
    <div class="ring">${ring(r)}<b><span>${r}%<small>جاهزية</small></span></b></div>
    <div style="position:relative;z-index:1"><h2>${readinessLabel(r)}</h2>
      <p>${last ? `آخر اختبار: ${last.pct}% ${last.passed ? '✓ ناجح' : '— لم تنجح بعد'}` : 'أجرِ اختباراً تجريبياً لقياس جاهزيتك بدقة'}</p></div>
  </div>
  <div class="stats-row">
    <div class="stat"><b>${S.streak()}🔥</b><span>أيام متتالية</span></div>
    <div class="stat"><b>${todayN}/${goal}</b><span>هدف اليوم</span></div>
    <div class="stat"><b>${Object.keys(st().q).length}</b><span>من ${QUESTIONS.length} سؤال</span></div>
  </div>
  <div class="section-title">ماذا نفعل اليوم؟</div>
  <div class="tiles">
    <button class="tile wide" data-act="practice" data-mode="smart">
      <div class="ic" style="background:var(--brand);color:var(--brand-ink)">${icon('play')}</div>
      <div><b>تدريب ذكي (10 أسئلة)</b><span>يختار لك أسئلة تحتاجها: أخطاؤك أولاً ثم الجديد</span></div>
    </button>
    <button class="tile" data-act="exam-start" data-id="${preset.id}">
      <div class="ic" style="background:#EDE9FE;color:#6D28D9">${icon('clock')}</div>
      <b>اختبار تجريبي</b><span>${preset.questions} سؤالاً في ${preset.minutes} دقيقة</span>
      ${!preset.free && !premium() ? `<span class="pro">${icon('crown', 12)} كامل</span>` : ''}
    </button>
    <button class="tile" data-act="practice" data-mode="mistakes">
      ${mist ? `<span class="badge">${mist}</span>` : ''}
      <div class="ic" style="background:var(--err-soft);color:var(--err)">${icon('refresh')}</div>
      <b>مراجعة الأخطاء</b><span>${mist ? 'أعد الأسئلة التي أخطأت فيها' : 'لا أخطاء حالياً 👌'}</span>
    </button>
    ${weak ? `<button class="tile wide" data-act="practice" data-mode="topic" data-topic="${weak.t.id}">
      <div class="ic" style="background:var(--accent-soft);color:var(--warn)">${icon('target')}</div>
      <div><b>أضعف نقطة: ${weak.t.name}</b><span>إتقانك ${pct(weak.st.mastery)}% — تدرّب عليها الآن</span></div>
    </button>` : ''}
  </div>
  ${!premium() ? `<button class="card" data-act="paywall" style="display:flex;gap:12px;align-items:center;width:100%;text-align:start;margin-top:14px;background:linear-gradient(135deg,var(--accent-soft),var(--surface))">
    <div style="color:var(--warn)">${icon('crown', 32)}</div><div style="flex:1"><b>افتح درب الكامل</b><div class="tiny">${QUESTIONS.length} سؤالاً، كل الإشارات، اختبارات غير محدودة، وتحليل نقاط الضعف</div></div>${icon('chev')}</button>` : ''}
  `;
};

SCREENS.learn = () => `
  ${header('التعلّم', { backBtn: false, sub: `${TOPICS.length} مواضيع · ${QUESTIONS.length} سؤالاً` })}
  ${TOPICS.map((t) => {
    const s = S.topicStats(t.id);
    const total = byTopic(t.id).length;
    const free = byTopic(t.id).filter((q) => q.free).length;
    return `<button class="row" data-act="go" data-to="topic" data-id="${t.id}">
      <div class="ic" style="background:${t.color}1A;color:${t.color}">${icon(t.icon)}</div>
      <div class="body"><b>${t.name}</b><span>${(LESSONS[t.id] || []).length} دروس · ${total} سؤالاً${!premium() ? ` · ${free} مجاناً` : ''} · إتقان ${pct(s.mastery)}%</span>
      <div class="bar"><i style="width:${pct(s.mastery)}%;background:${t.color}"></i></div></div>
      <span class="chev">${icon('arrow')}</span></button>`;
  }).join('')}`;

SCREENS.topic = ({ id }) => {
  const t = TOPICMAP[id];
  const s = S.topicStats(id);
  const qs = byTopic(id);
  const open = qs.filter(canAccess).length;
  return `${header(t.name, { sub: t.desc })}
  <div class="card" style="display:flex;gap:16px;align-items:center">
    <div class="ring" style="width:84px;height:84px">${ring(pct(s.mastery), 84, 9, t.color, 'var(--surface-2)')}<b style="font-size:20px;color:var(--text)">${pct(s.mastery)}%</b></div>
    <div style="flex:1"><b>الإتقان</b><div class="tiny">شاهدت ${s.seen} من ${s.total} · الدقة ${s.acc == null ? '—' : pct(s.acc) + '%'}</div>
    ${!premium() ? `<div class="tiny" style="margin-top:4px">متاح لك ${open} من ${s.total} <span class="pro">${icon('lock', 11)} الباقي في الكامل</span></div>` : ''}</div>
  </div>
  <div class="section-title">الدروس <small>اقرأ أولاً ثم اختبر نفسك</small></div>
  ${(LESSONS[id] || []).map((l, n) => {
    const read = (st().read || {})[l.id];
    return `<button class="row" data-act="go" data-to="lesson" data-id="${l.id}">
      <div class="ic" style="background:${t.color}1A;color:${t.color};font-weight:900">${read ? icon('check', 20) : n + 1}</div>
      <div class="body"><b>${esc(l.title)}</b><span>${l.min === 2 ? 'دقيقتان' : l.min + ' دقائق'} قراءة${read ? ' · مقروء' : ''}</span></div><span class="chev">${icon('arrow')}</span></button>`;
  }).join('')}
  <div class="section-title">الاختبار</div>
  <button class="btn" data-act="practice" data-mode="topic" data-topic="${id}">${icon('play')} اختبر نفسك في هذا الموضوع</button>
  ${id === 'signs' ? `<button class="btn ghost" style="margin-top:10px" data-act="tab" data-to="signs">${icon('sign')} تصفّح دليل الإشارات</button>` : ''}`;
};

const LESSON_LIST = Object.entries(LESSONS).flatMap(([topic, ls]) => ls.map((l) => ({ ...l, topic })));
SCREENS.lesson = ({ id }) => {
  const k = LESSON_LIST.findIndex((l) => l.id === id);
  const l = LESSON_LIST[k];
  const t = TOPICMAP[l.topic];
  const siblings = LESSONS[l.topic];
  const n = siblings.findIndex((x) => x.id === l.id);
  (st().read ||= {})[l.id] = true; S.save();
  const next = siblings[n + 1];
  const mins = (m) => m === 2 ? 'دقيقتان' : `${m} دقائق`;
  const esc2 = (x) => esc(x).replace(/كم\/س/g, '<span style="white-space:nowrap">كم/س</span>');
  // تقسيم الدرس إلى أقسام عند كل عنوان فرعي
  const secs = [[]];
  l.body.forEach((b) => { if (b.h && secs[secs.length - 1].length) secs.push([]); secs[secs.length - 1].push(b); });
  const block = (b) => b.h ? `<h2><i style="background:${t.color}"></i>${esc(b.h)}</h2>`
    : b.p ? `<p>${esc2(b.p)}</p>`
    : b.li ? `<ul class="pts">${b.li.map((x, q) => `<li><span class="pn" style="color:${t.color};background:${t.color}17">${q + 1}</span><span>${esc2(x)}</span></li>`).join('')}</ul>`
    : b.tip ? `<div class="callout tip"><b>💡 تذكّر</b><span>${esc2(b.tip)}</span></div>`
    : b.warn ? `<div class="callout warn"><b>⚠️ انتبه</b><span>${esc2(b.warn)}</span></div>` : '';
  // سؤال سريع من الموضوع في نهاية الدرس
  const pool = byTopic(l.topic).filter(canAccess);
  const qq = pool[(k * 7) % pool.length];
  return `<div class="read-bar"><i style="background:${t.color}"></i></div>
  <div class="lesson-hero" style="--tc:${t.color}">
    <div class="lh-top"><button class="icon-btn back" data-act="back" aria-label="رجوع">${icon('arrow')}</button>
      <span class="lh-chip">${icon(t.icon, 16)} ${t.name}</span></div>
    <div class="lh-step">الدرس ${n + 1} من ${siblings.length} · ${icon('clock', 14)} ${mins(l.min)}</div>
    <h1>${esc(l.title)}</h1>
    <div class="lh-dots">${siblings.map((_, q) => `<i class="${q < n ? 'done' : q === n ? 'on' : ''}"></i>`).join('')}</div>
  </div>
  ${(() => { const used = new Set(); return secs.map((sec, si) => {
    const txt = sec.map((b) => b.h || b.p || (b.li || []).join(' ') || '').join(' ');
    const img = sec.find((b) => b.img)?.img;
    let sc = l.topic === 'signs' ? '' : sceneFor(txt, si === 0 ? l.topic : '', img);
    if (sc && used.has(sc)) sc = ''; else used.add(sc);
    return `<section class="lesson">${sc ? `<div class="scene-wrap">${sc}</div>` : ''}${sec.map(block).join('')}</section>`; }).join(''); })()}
  ${qq ? `<div class="lesson quick" id="lq">${quickQ(qq)}</div>` : ''}
  <div class="lesson-end">${buddy(next ? 'happy' : 'cheer', next ? 'أحسنت! درس واحد كل مرة يكفي.' : 'أنهيت دروس هذا الموضوع! 💪', 56)}
  <div class="row2">
    ${next ? `<button class="btn" data-act="go" data-to="lesson" data-id="${next.id}">الدرس التالي ${icon('chev', 18)}</button>` : ''}
    <button class="btn ${next ? 'ghost' : ''}" data-act="practice" data-mode="topic" data-topic="${l.topic}">${icon('play', 18)} اختبر نفسك</button>
  </div></div>`;
};
function quickQ(q, pick = null) {
  const done = pick !== null;
  return `<div class="qk-h">⚡ سؤال سريع</div><p class="qk-q">${esc(q.q)}</p>
  ${q.sign ? `<div style="text-align:center;margin-bottom:10px">${renderSign(SIGNMAP[q.sign], 90)}</div>` : ''}
  <div class="opts">${q.o.map((o, k) => done
    ? `<div class="opt ${k === q.c ? 'ok' : k === pick ? 'bad' : ''}"><span class="k">${AR[k]}</span><span>${esc(o)}</span></div>`
    : `<button class="opt" data-act="lq" data-id="${q.id}" data-k="${k}"><span class="k">${AR[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
  ${done ? `<div class="explain"><b>${pick === q.c ? '✓ صحيح!' : 'الإجابة الصحيحة باللون الأخضر'}</b>${esc(q.x)}</div>` : ''}`;
}
AFTER.lesson = () => {
  const bar = document.querySelector('.read-bar i');
  const upd = () => { if (!bar?.isConnected) return removeEventListener('scroll', upd); const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 100) + '%'; };
  addEventListener('scroll', upd, { passive: true }); upd();
};

let signCat = 'all';
SCREENS.signs = () => {
  const list = SIGNS.filter((s) => signCat === 'all' || s.cat === signCat);
  return `${header('دليل الإشارات', { backBtn: false, sub: `${SIGNS.length} إشارة وعلامة مع الشرح` })}
  <div class="chips">${[{ id: 'all', name: 'الكل' }, ...SIGN_CATEGORIES].map((c) => `<button class="chip ${signCat === c.id ? 'on' : ''}" data-act="sign-cat" data-id="${c.id}">${c.name}</button>`).join('')}</div>
  ${signCat !== 'all' ? `<p class="tiny" style="margin:0 4px 10px">${SIGN_CATEGORIES.find((c) => c.id === signCat).desc}</p>` : ''}
  <div class="signs">${list.map((s) => {
    const locked = !premium() && !s.free;
    return `<button class="sign-card ${locked ? 'locked' : ''}" data-act="${locked ? 'paywall' : 'sign'}" data-id="${s.id}">
      ${locked ? `<span class="lock">${icon('lock', 16)}</span>` : ''}${renderSign(s, 64)}<span>${s.name}</span></button>`;
  }).join('')}</div>`;
};

SCREENS.progress = () => {
  const r = S.readiness();
  const exams = st().exams.slice().reverse();
  const mist = S.mistakes().filter(canAccess);
  const weak = S.weakTopics(3);
  const detail = premium() ? analysis() : teaser();
  return `${header('تقدّمي', { backBtn: false })}
  <div class="hero"><div class="ring">${ring(r)}<b><span>${r}%<small>جاهزية</small></span></b></div>
    <div style="position:relative;z-index:1"><h2>${readinessLabel(r)}</h2><p>تُحسب من إتقانك لكل موضوع بحسب وزنه في الاختبار، ومن نتائج آخر 3 اختبارات تجريبية.</p></div></div>
  <div class="stats-row">
    <div class="stat"><b>${st().exams.length}</b><span>اختبارات</span></div>
    <div class="stat"><b>${st().exams.filter((e) => e.passed).length}</b><span>نجاح</span></div>
    <div class="stat"><b>${mist.length}</b><span>أخطاء للمراجعة</span></div>
  </div>
  ${detail}
  ${mist.length ? `<button class="btn ghost" style="margin-top:12px" data-act="practice" data-mode="mistakes">${icon('refresh')} راجع ${mist.length} خطأ</button>` : ''}
  <div class="section-title">سجل الاختبارات</div>
  ${exams.length ? exams.slice(0, 15).map((e) => `<div class="row"><div class="ic" style="background:${e.passed ? 'var(--ok-soft)' : 'var(--err-soft)'};color:${e.passed ? 'var(--ok)' : 'var(--err)'}">${icon(e.passed ? 'check' : 'x')}</div>
    <div class="body"><b>${e.pct}% — ${e.passed ? 'ناجح' : 'راسب'}</b><span>${(EXAM_PRESETS.find((p) => p.id === e.preset) || {}).name || ''} · ${e.score}/${e.total} · ${new Date(e.at).toLocaleDateString('ar-EG')}</span></div></div>`).join('')
    : `<div class="empty">${icon('clock')}<div>لم تُجرِ أي اختبار بعد</div></div>`}`;
};

// ═════════ تحليل نقاط الضعف (للمشترك) ═════════
function radar(vals, colors, size = 260) {
  const n = vals.length, c = size / 2, R = c - 34;
  const pt = (i, r) => { const a = -Math.PI / 2 - i * 2 * Math.PI / n; return [c + r * Math.cos(a), c + r * Math.sin(a)]; };
  const poly = (r) => vals.map((_, i) => pt(i, r).join(',')).join(' ');
  const data = vals.map((v, i) => pt(i, R * Math.max(.04, v.val)).join(',')).join(' ');
  return `<svg viewBox="0 0 ${size} ${size}" class="radar">
    ${[.25, .5, .75, 1].map((k) => `<polygon points="${poly(R * k)}" fill="none" stroke="var(--line)" stroke-width="1"/>`).join('')}
    ${vals.map((_, i) => `<line x1="${c}" y1="${c}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" stroke="var(--line)"/>`).join('')}
    <polygon points="${data}" fill="rgba(245,158,11,.28)" stroke="#F59E0B" stroke-width="2.5" stroke-linejoin="round"/>
    ${vals.map((v, i) => { const [x, y] = pt(i, R * Math.max(.04, v.val)); const [lx, ly] = pt(i, R + 18); return `<circle cx="${x}" cy="${y}" r="4.5" fill="${colors[i]}" stroke="#fff" stroke-width="1.5"/><text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--text-2)" font-family="Cairo">${v.short}</text>`; }).join('')}
  </svg>`;
}
const SHORT = { signs: 'الإشارات', priority: 'الأولوية', rules: 'القواعد', speed: 'السرعة', safety: 'الأمان', car: 'السيارة', emergency: 'الطوارئ', law: 'الأنظمة' };
function analysis() {
  const rows = TOPICS.map((t) => { const s = S.topicStats(t.id); const score = s.seen ? s.mastery * .6 + (s.acc ?? 0) * .4 : 0; return { t, s, score, w: EXAM_MIX[t.id] ?? .05 }; });
  const tried = rows.filter((r) => r.s.seen >= 3).sort((a, b) => a.score - b.score);
  const worst = tried[0];
  const untouched = rows.filter((r) => r.s.seen < 3);
  // احتمال النجاح: الدقة المرجّحة بوزن كل موضوع مقارنة بنسبة النجاح
  const preset = EXAM_PRESETS.find((p) => p.id === st().examPreset) || EXAM_PRESETS[1] || EXAM_PRESETS[0];
  const wsum = rows.reduce((a, r) => a + r.w, 0);
  const exp = rows.reduce((a, r) => a + r.w * (r.s.acc ?? .45) * (0.6 + 0.4 * Math.min(1, r.s.coverage * 3)), 0) / wsum;
  const recent = st().exams.slice(-3);
  const blend = recent.length ? exp * .5 + recent.reduce((x, e) => x + e.pct, 0) / recent.length / 100 * .5 : exp;
  const enough = recent.length || tried.length >= 3;
  const pass = Math.round(100 / (1 + Math.exp(-(blend * 100 - preset.passPct) / 6)));
  const level = (sc) => sc >= .75 ? ['قوي', 'ok'] : sc >= .45 ? ['متوسط', 'mid'] : ['حرِج', 'bad'];
  // الأسئلة العنيدة
  const stubborn = Object.entries(st().q).filter(([id, r]) => r.w >= 2 && QMAP[id]).sort((a, b) => b[1].w - a[1].w).slice(0, 4);
  // نشاط آخر 7 أيام
  const days = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); return { n: st().days[S.today(d)] || 0, l: d.toLocaleDateString('ar', { weekday: 'narrow' }) }; });
  const maxD = Math.max(5, ...days.map((d) => d.n));
  const ex = st().exams.slice(-8);
  const spark = ex.length > 1 ? `<svg viewBox="0 0 200 50" class="spark"><polyline fill="none" stroke="#F59E0B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${ex.map((e, k) => `${k * 200 / (ex.length - 1)},${46 - e.pct * .42}`).join(' ')}"/><line x1="0" x2="200" y1="${46 - preset.passPct * .42}" y2="${46 - preset.passPct * .42}" stroke="var(--ok)" stroke-dasharray="4 4"/></svg>` : '<div class="tiny">أجرِ اختبارين على الأقل لرؤية المنحنى</div>';
  const nextLesson = worst && (LESSONS[worst.t.id] || []).find((l) => !(st().read || {})[l.id]);
  const diag = !tried.length ? 'أجب عن بعض الأسئلة في كل موضوع، وسأكتب لك تشخيصاً دقيقاً لنقاط ضعفك.'
    : `أضعف نقطة عندك الآن هي <b>${worst.t.name}</b> بدقة ${worst.s.acc == null ? '—' : pct(worst.s.acc) + '%'}، ووزنها في الاختبار ${Math.round(worst.w * 100)}%. ${untouched.length ? `ولم تبدأ بعد في: ${untouched.slice(0, 3).map((r) => r.t.name).join('، ')}.` : 'غطّيت كل المواضيع، ممتاز!'}`;
  return `<div class="an">
  <div class="an-head"><span class="pro-tag">👑 تحليل حصري</span><b>تقرير المدرّب</b></div>
  ${buddy('think', diag, 60, 'an-buddy')}
  <div class="an-grid">
    <div class="an-card an-pass"><div class="an-k">احتمال النجاح اليوم</div>${enough ? `<div class="an-big" style="color:${pass >= 70 ? 'var(--ok)' : pass >= 40 ? 'var(--warn)' : 'var(--err)'}">${pass}%</div><div class="tiny">في «${preset.name}»</div>` : '<div class="an-big" style="color:var(--text-3)">؟</div><div class="tiny">تدرّب على 3 مواضيع أو أجرِ اختباراً</div>'}</div>
    <div class="an-card"><div class="an-k">منحنى الاختبارات</div>${spark}</div>
  </div>
  <div class="an-card"><div class="an-k">خريطة الإتقان</div>${radar(rows.map((r) => ({ val: r.score, short: SHORT[r.t.id] || r.t.name })), rows.map((r) => r.t.color))}</div>
  <div class="an-k" style="margin:16px 4px 8px">الترتيب من الأضعف</div>
  ${(tried.length ? tried : rows).map((r) => { const [lv, cls] = r.s.seen >= 3 ? level(r.score) : ['لم يبدأ', 'none']; return `<button class="row an-row" data-act="practice" data-mode="topic" data-topic="${r.t.id}">
    <div class="ic" style="background:${r.t.color}1A;color:${r.t.color}">${icon(r.t.icon)}</div>
    <div class="body"><b>${r.t.name} <span class="lv ${cls}">${lv}</span></b><span>دقة ${r.s.acc == null ? '—' : pct(r.s.acc) + '%'} · وزنه ${Math.round(r.w * 100)}% من الاختبار</span>
    <div class="bar"><i style="width:${pct(r.score)}%;background:${r.t.color}"></i></div></div><span class="chev">${icon('arrow')}</span></button>`; }).join('')}
  ${untouched.length && tried.length ? untouched.map((r) => `<button class="row an-row" data-act="go" data-to="topic" data-id="${r.t.id}"><div class="ic" style="background:${r.t.color}1A;color:${r.t.color}">${icon(r.t.icon)}</div><div class="body"><b>${r.t.name} <span class="lv none">لم يبدأ</span></b><span>ابدأ بقراءة الدروس</span></div><span class="chev">${icon('arrow')}</span></button>`).join('') : ''}
  <div class="an-card"><div class="an-k">نشاطك آخر 7 أيام</div><div class="week">${days.map((d) => `<div><i style="height:${Math.max(4, d.n / maxD * 70)}px;${d.n ? '' : 'opacity:.25'}"></i><span>${d.l}</span></div>`).join('')}</div></div>
  ${stubborn.length ? `<div class="an-card"><div class="an-k">الأسئلة العنيدة <small class="tiny">أخطأت فيها أكثر من مرة</small></div>${stubborn.map(([id, r]) => `<button class="stub" data-act="peek" data-id="${id}"><span class="lv bad">×${r.w}</span><span>${esc(QMAP[id].q)}</span></button>`).join('')}</div>` : ''}
  <div class="an-card an-plan"><div class="an-k">🎯 خطتك لليوم</div>
    ${nextLesson ? `<button class="plan-step" data-act="go" data-to="lesson" data-id="${nextLesson.id}"><i>1</i><span>اقرأ درس «${esc(nextLesson.title)}»</span></button>` : ''}
    <button class="plan-step" data-act="practice" data-mode="weak"><i>${nextLesson ? 2 : 1}</i><span>10 أسئلة من نقاط ضعفك</span></button>
    <button class="plan-step" data-act="practice" data-mode="mistakes"><i>${nextLesson ? 3 : 2}</i><span>راجع أخطاءك السابقة</span></button>
  </div>
  <button class="btn gold" data-act="practice" data-mode="weak">${icon('target')} ابدأ خطة العلاج</button>
  </div>`;
}
function teaser() {
  return `<div class="an an-lock" data-act="paywall">
  <div class="an-head"><span class="pro-tag">👑 للمشتركين</span><b>تحليل نقاط الضعف</b></div>
  <div class="an-blur">${radar(TOPICS.map((t, i) => ({ val: [.8, .35, .6, .9, .5, .7, .3, .65][i], short: SHORT[t.id] })), TOPICS.map((t) => t.color), 220)}</div>
  <ul class="an-feats"><li>🎯 احتمال نجاحك في الاختبار اليوم</li><li>🕸️ خريطة إتقان لكل المواضيع</li><li>🧠 تشخيص من رفيق وخطة يومية مخصّصة</li><li>🔁 الأسئلة العنيدة ومنحنى تقدّمك</li></ul>
  <span class="btn gold">${icon('lock', 18)} افتح التحليل الكامل</span></div>`;
}

SCREENS.settings = () => {
  const s = st();
  const rem = s.reminder;
  return `${header('الإعدادات')}
  <div class="card">
    <div class="set-row" style="flex-direction:column;align-items:stretch;gap:8px"><b>المظهر</b>
      <div class="seg">${[['system', 'تلقائي'], ['light', 'فاتح'], ['dark', 'داكن']].map(([k, l]) => `<button class="${s.theme === k ? 'on' : ''}" data-act="theme" data-id="${k}">${l}</button>`).join('')}</div></div>
    <div class="set-row"><div class="body"><b>التذكير اليومي</b><span class="tiny">${Notify.available() ? 'إشعار يومي للتدريب' : 'متاح في تطبيق أندرويد'}</span></div>
      <input type="time" id="rem-time" value="${String(rem.hour).padStart(2, '0')}:${String(rem.minute).padStart(2, '0')}">
      <button class="switch ${rem.on ? 'on' : ''}" data-act="reminder" aria-label="تفعيل التذكير"></button></div>
    <div class="set-row"><div class="body"><b>هدف الأسئلة اليومي</b></div>
      <div class="seg" style="width:160px">${[10, 20, 40].map((n) => `<button class="${s.dailyGoal === n ? 'on' : ''}" data-act="goal" data-n="${n}">${n}</button>`).join('')}</div></div>
    <div class="set-row" style="flex-direction:column;align-items:stretch;gap:8px"><b>الاختبار التجريبي الافتراضي</b>
      <div class="seg">${EXAM_PRESETS.map((p) => `<button class="${s.examPreset === p.id ? 'on' : ''}" data-act="set-preset" data-id="${p.id}">${p.questions} سؤال</button>`).join('')}</div></div>
  </div>
  <div class="card">
    <div class="set-row"><div style="color:var(--warn)">${icon('crown')}</div><div class="body"><b>${premium() ? 'درب الكامل مفعّل ✓' : 'النسخة المجانية'}</b><span class="tiny">${premium() ? (s.premium.source || '').includes('lifetime') ? 'شراء مدى الحياة' : 'اشتراك' : 'افتح كل المحتوى والميزات'}</span></div>
      ${premium() ? '' : `<button class="pro" data-act="paywall">ترقية</button>`}</div>
    <button class="set-row" style="width:100%;text-align:start" data-act="restore"><div>${icon('refresh')}</div><div class="body"><b>استعادة المشتريات</b></div></button>
    ${premium() && isNative() ? `<button class="set-row" style="width:100%;text-align:start" data-act="manage-sub"><div>${icon('card')}</div><div class="body"><b>إدارة الاشتراك في Google Play</b></div></button>` : ''}
  </div>
  <div class="card">
    <button class="set-row" style="width:100%;text-align:start" data-act="privacy"><div>${icon('shield')}</div><div class="body"><b>سياسة الخصوصية</b></div></button>
    <button class="set-row" style="width:100%;text-align:start" data-act="reset"><div style="color:var(--err)">${icon('trash')}</div><div class="body"><b style="color:var(--err)">مسح التقدّم</b><span class="tiny">لا يؤثر على مشترياتك</span></div></button>
  </div>
  <p class="tiny" style="text-align:center;margin-top:10px">درب 2.1.0 · المحتوى تعليمي ولا يغني عن كتيّب المرور الرسمي في بلدك</p>`;
};

// ═════════ جلسة التدريب ═════════
function startPractice(mode, topic) {
  let pool, title;
  if (mode === 'mistakes') {
    pool = S.mistakes().filter(canAccess); title = 'مراجعة الأخطاء';
    if (!pool.length) { toast('لا توجد أخطاء للمراجعة 👏'); return; }
  } else if (mode === 'topic') {
    pool = byTopic(topic).filter(canAccess); title = TOPICMAP[topic].name;
  } else if (mode === 'weak') {
    const ids = S.weakTopics(3).map((w) => w.t.id);
    pool = QUESTIONS.filter((q) => ids.includes(q.topic) && canAccess(q)); title = 'خطة علاج نقاط الضعف';
    if (!pool.length) pool = QUESTIONS.filter(canAccess);
  } else {
    pool = QUESTIONS.filter(canAccess); title = 'تدريب ذكي';
  }
  const qs = mode === 'mistakes' ? pool.slice(0, 15) : S.pickPractice(pool, 10);
  session = { kind: 'practice', mode, topic, title, qs: qs.map((q) => q.id), i: 0, answers: {}, revealed: false };
  go('practice');
}

const qCard = (q, n, total) => `
  <div class="q-card">
    <div class="q-meta"><span>${TOPICMAP[q.topic].name}</span><span>·</span><span>سؤال ${num(n)} من ${num(total)}</span></div>
    ${q.sign ? `<div class="sign-wrap">${renderSign(SIGNMAP[q.sign], 120)}</div>` : `<div class="scene-wrap">${sceneFor(q.q, q.topic, q.img)}</div>`}
    <h3>${esc(q.q)}</h3>
  </div>`;

SCREENS.practice = () => {
  const s = session;
  if (!s) return SCREENS.home();
  if (s.i >= s.qs.length) {
    const ok = s.qs.filter((id) => s.answers[id] === QMAP[id].c).length;
    const p = Math.round(ok / s.qs.length * 100);
    return `${header(s.title)}
    <div class="card result ${p >= 80 ? 'pass' : p >= 50 ? 'mid' : 'fail'}"><div style="display:grid;place-items:center">${mascot(p >= 80 ? 'cheer' : p >= 50 ? 'happy' : 'sad', 130)}</div><div class="big">${ok}/${s.qs.length}</div><h2>${p >= 80 ? 'أداء ممتاز!' : p >= 50 ? 'جيد — راجع أخطاءك' : 'لا بأس، التكرار يصنع الإتقان'}</h2>
    <p class="muted" style="margin-top:6px">${S.readiness() ? `جاهزيتك الآن ${S.readiness()}%` : 'تبدأ نسبة جاهزيتك بالظهور كلما أجبت عن أسئلة أكثر'}</p></div>
    <button class="btn" data-act="practice" data-mode="${s.mode}" data-topic="${s.topic || ''}">${icon('refresh')} جولة أخرى</button>
    <button class="btn ghost" style="margin-top:10px" data-act="tab" data-to="home">العودة للرئيسية</button>`;
  }
  const q = QMAP[s.qs[s.i]];
  const a = s.answers[q.id];
  const rev = a !== undefined;
  return `
  <div class="q-head"><button class="icon-btn" data-act="back" aria-label="إغلاق">${icon('x')}</button>
    <div class="progress"><div class="bar" style="height:8px;margin:0"><i style="width:${(s.i + (rev ? 1 : 0)) / s.qs.length * 100}%"></i></div></div>
    <b class="tiny">${s.i + 1}/${s.qs.length}</b></div>
  ${qCard(q, s.i + 1, s.qs.length)}
  <div class="opts">${q.o.map((o, k) => {
    let cls = '';
    if (rev) { if (k === q.c) cls = 'ok'; else if (k === a) cls = 'bad'; }
    return `<button class="opt ${cls}" data-act="answer" data-k="${k}" ${rev ? 'disabled' : ''}><span class="k">${AR[k]}</span><span>${esc(o)}</span></button>`;
  }).join('')}</div>
  ${rev ? buddy(a === q.c ? (s.run >= 3 ? 'cheer' : 'happy') : 'sad', s.line, 64, a === q.c ? 'ok' : 'bad') : ''}
  ${rev ? `<div class="explain ${a === q.c ? '' : 'bad'}"><b>${a === q.c ? '✓ إجابة صحيحة' : '✗ الإجابة الصحيحة: ' + esc(q.o[q.c])}</b>${esc(q.x)}</div>
  <div class="sticky-foot"><button class="btn" data-act="next">${s.i + 1 < s.qs.length ? 'التالي' : 'النتيجة'}</button></div>` : ''}`;
};

// ═════════ الاختبار ═════════
function buildExam(preset) {
  const usable = QUESTIONS.filter(canAccess);
  const picked = new Set();
  for (const [topic, w] of Object.entries(EXAM_MIX)) {
    const n = Math.round(preset.questions * w);
    shuffle(usable.filter((q) => q.topic === topic)).slice(0, n).forEach((q) => picked.add(q.id));
  }
  for (const q of shuffle(usable)) { if (picked.size >= preset.questions) break; picked.add(q.id); }
  return shuffle([...picked].slice(0, preset.questions));
}

function startExam(id) {
  const preset = EXAM_PRESETS.find((p) => p.id === id) || EXAM_PRESETS[0];
  if (!premium()) {
    if (!preset.free) { openPaywall('الاختبارات الكاملة متاحة في درب الكامل'); return; }
    const d = S.today();
    if (st().freeExamDay !== d) { st().freeExamDay = d; st().freeExamsUsed = 0; }
    if (st().freeExamsUsed >= FREE_EXAMS_PER_DAY) { openPaywall('استخدمت اختبارك المجاني لليوم. اختبارات غير محدودة في النسخة الكاملة'); return; }
    st().freeExamsUsed++; S.save();
  }
  session = { kind: 'exam', preset, qs: buildExam(preset), i: 0, answers: {}, flags: {}, start: Date.now(), done: false };
  go('exam');
}

const remaining = () => Math.max(0, session.preset.minutes * 60 - Math.floor((Date.now() - session.start) / 1000));
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

SCREENS.exam = () => {
  const s = session;
  if (!s) return SCREENS.home();
  const q = QMAP[s.qs[s.i]];
  const a = s.answers[q.id];
  const answered = Object.keys(s.answers).length;
  const rem = remaining();
  return `
  <div class="q-head"><button class="icon-btn" data-act="back" aria-label="خروج">${icon('x')}</button>
    <div class="progress"><div class="tiny" style="font-weight:700">${s.preset.name} · أجبت ${answered}/${s.qs.length}</div><div class="bar" style="margin:2px 0 0"><i style="width:${answered / s.qs.length * 100}%"></i></div></div>
    <div class="timer ${rem < 120 ? 'low' : ''}" id="timer">${icon('clock', 16)}<span>${mmss(rem)}</span></div></div>
  ${qCard(q, s.i + 1, s.qs.length)}
  <div class="opts">${q.o.map((o, k) => `<button class="opt ${a === k ? 'sel' : ''}" data-act="exam-answer" data-k="${k}"><span class="k">${AR[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
  <div class="btn-row">
    <button class="btn ghost" data-act="exam-nav" data-d="-1" ${s.i === 0 ? 'disabled' : ''}>السابق</button>
    <button class="btn ghost" data-act="flag" style="flex:.6;color:${s.flags[q.id] ? 'var(--warn)' : ''}" aria-label="علّم للمراجعة">${icon('flag')}</button>
    ${s.i + 1 < s.qs.length ? `<button class="btn" data-act="exam-nav" data-d="1">التالي</button>` : `<button class="btn" data-act="exam-submit">إنهاء</button>`}
  </div>
  <div class="card" style="margin-top:14px"><div class="qgrid">${s.qs.map((id, k) => `<button class="${k === s.i ? 'cur' : ''} ${s.flags[id] ? 'flag' : s.answers[id] !== undefined ? 'done' : ''}" data-act="exam-jump" data-k="${k}">${k + 1}</button>`).join('')}</div></div>
  <button class="btn ghost" style="margin-top:6px" data-act="exam-submit">تسليم الاختبار</button>`;
};
AFTER.exam = () => {
  const tick = () => {
    if (!session || session.done) return;
    const r = remaining();
    const el = document.querySelector('#timer span');
    if (el) { el.textContent = mmss(r); el.parentElement.classList.toggle('low', r < 120); }
    if (r <= 0) { finishExam(true); }
  };
  examTimer = setInterval(tick, 1000);
};

function finishExam(timeout = false) {
  const s = session;
  if (s.done) return;
  s.done = true;
  clearInterval(examTimer);
  let score = 0;
  const topics = {};
  for (const id of s.qs) {
    const q = QMAP[id];
    const ok = s.answers[id] === q.c;
    if (ok) score++;
    topics[q.topic] = topics[q.topic] || [0, 0];
    topics[q.topic][1]++; if (ok) topics[q.topic][0]++;
    if (s.answers[id] !== undefined) S.record(id, ok); else S.record(id, false);
  }
  const p = Math.round(score / s.qs.length * 100);
  const rec = { at: Date.now(), preset: s.preset.id, score, total: s.qs.length, pct: p, passed: p >= s.preset.passPct, secs: Math.round((Date.now() - s.start) / 1000), topics, timeout };
  st().exams.push(rec);
  if (st().exams.length > 100) st().exams.shift();
  S.save();
  s.result = rec;
  go('exam-result', {}, { replace: true });
}

SCREENS['exam-result'] = () => {
  const s = session; const r = s.result;
  const wrong = s.qs.filter((id) => s.answers[id] !== QMAP[id].c);
  return `${header('نتيجة الاختبار', { backBtn: false })}
  <div class="card result ${r.passed ? 'pass' : 'fail'}">
    <div style="display:grid;place-items:center">${mascot(r.passed ? 'cheer' : 'sad', 140)}</div>
    <div class="big">${r.pct}%</div><h2>${r.passed ? 'مبروك! اجتزت الاختبار 🎉' : 'لم تجتز هذه المرة'}</h2>
    <p class="muted">${r.score} من ${r.total} · نسبة النجاح ${s.preset.passPct}% · الوقت ${mmss(r.secs)}${r.timeout ? ' (انتهى الوقت)' : ''}</p></div>
  ${r.passed && premium() ? `<div class="cert"><div class="cert-in">
    <div class="cert-k">شهادة جاهزية</div>${mascot('cheer', 84, { anim: false })}
    <h2>${esc(st().name || 'سائق المستقبل')}</h2>
    <p>اجتاز «${s.preset.name}» بنسبة <b>${r.pct}%</b></p>
    <div class="cert-f"><span>درب 👑</span><span>${new Date().toLocaleDateString('ar')}</span></div></div></div>` : ''}
  <div class="section-title">الأداء حسب الموضوع</div>
  <div class="card">${Object.entries(r.topics).map(([t, [ok, n]]) => `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700"><span>${TOPICMAP[t].name}</span><span>${ok}/${n}</span></div><div class="bar"><i style="width:${ok / n * 100}%;background:${ok / n >= .8 ? 'var(--ok)' : ok / n >= .5 ? 'var(--warn)' : 'var(--err)'}"></i></div></div>`).join('')}</div>
  ${wrong.length ? `<div class="section-title">أخطاؤك (${wrong.length}) <small>تُضاف تلقائياً لمراجعة الأخطاء</small></div>
  ${wrong.map((id) => { const q = QMAP[id]; const a = s.answers[id]; return `<div class="card"><div style="display:flex;gap:12px;align-items:flex-start">${q.sign ? renderSign(SIGNMAP[q.sign], 56) : ''}<div style="flex:1"><b>${esc(q.q)}</b>
    ${a !== undefined ? `<div style="color:var(--err);font-size:13px;margin-top:4px">✗ ${esc(q.o[a])}</div>` : `<div class="tiny">لم تُجب</div>`}
    <div style="color:var(--ok);font-size:13px;font-weight:700">✓ ${esc(q.o[q.c])}</div><div class="tiny" style="margin-top:4px;color:var(--text-2)">${esc(q.x)}</div></div></div></div>`; }).join('')}` : ''}
  <div class="btn-row"><button class="btn" data-act="exam-start" data-id="${s.preset.id}">اختبار جديد</button><button class="btn ghost" data-act="tab" data-to="home">الرئيسية</button></div>`;
};

function confirmLeaveExam() {
  openSheet(`<h3 style="font-weight:900;font-size:18px">إنهاء الاختبار؟</h3><p class="muted" style="margin:6px 0 16px">يمكنك تسليمه الآن ورؤية النتيجة، أو المتابعة.</p>
    <button class="btn" data-act="sheet-close">متابعة الاختبار</button>
    <button class="btn ghost" style="margin-top:10px" data-act="exam-submit">تسليم الآن</button>`);
}

// ═════════ النوافذ السفلية ═════════
function openSheet(html) {
  closeSheet();
  const el = document.createElement('div');
  el.className = 'scrim';
  el.innerHTML = `<div class="sheet" role="dialog"><div class="grab"></div>${html}</div>`;
  el.addEventListener('click', (e) => { if (e.target === el) closeSheet(); });
  document.body.appendChild(el);
}
function closeSheet() { document.querySelector('.scrim')?.remove(); }

function signSheet(id) {
  const s = SIGNMAP[id];
  const cat = SIGN_CATEGORIES.find((c) => c.id === s.cat);
  const q = QMAP['sg-' + id];
  openSheet(`<div style="text-align:center">${renderSign(s, 150)}<h2 style="font-size:20px;font-weight:900;margin-top:10px">${s.name}</h2><span class="chip" style="display:inline-block;margin-top:6px;color:${cat.color}">${cat.name}</span></div>
    <div class="card" style="margin-top:14px"><b>المعنى</b><p class="muted">${s.meaning}</p></div>
    <div class="card"><b>ماذا تفعل؟</b><p class="muted">${s.action}</p></div>
    ${q ? `<button class="btn" data-act="practice-one" data-id="${q.id}">اختبر نفسك على هذه الإشارة</button>` : ''}`);
}

function peekSheet(id, pick = null) {
  const q = QMAP[id];
  const done = pick !== null;
  openSheet(`${q.sign ? `<div style="text-align:center">${renderSign(SIGNMAP[q.sign], 110)}</div>` : ''}<h3 style="font-weight:800;font-size:17px;margin:8px 0 12px">${esc(q.q)}</h3>
    ${done ? '' : '<p class="tiny" style="margin:-4px 0 10px">اختر إجابتك أولاً، ثم يظهر الشرح.</p>'}
    <div class="opts">${q.o.map((o, k) => done
      ? `<div class="opt ${k === q.c ? 'ok' : k === pick ? 'bad' : ''}"><span class="k">${AR[k]}</span><span>${esc(o)}</span></div>`
      : `<button class="opt" data-act="peek-answer" data-id="${q.id}" data-k="${k}"><span class="k">${AR[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
    ${done ? `${buddy(pick === q.c ? 'happy' : 'sad', pick === q.c ? say('correct') : say('wrong'), 52)}<div class="explain"><b>الشرح</b>${esc(q.x)}</div>` : ''}`);
}

let selectedPlan = 'lifetime';
function openPaywall(reason = '') {
  const price = (k) => Billing.prices[k] || (Billing.available() ? '…' : PRODUCTS[k].fallbackPrice);
  const feats = [
    `بنك أسئلة كامل: ${QUESTIONS.length} سؤالاً في ${TOPICS.length} مواضيع`,
    `دليل ${SIGNS.length} إشارة وعلامة مع شرح لكل منها`,
    'اختبارات تجريبية غير محدودة تحاكي الاختبار الرسمي',
    'تحليل نقاط الضعف والتدريب الموجّه عليها',
    'مراجعة ذكية للأخطاء بالتكرار المتباعد',
    'بدون إعلانات، ويعمل دون إنترنت',
    'مظهر ذهبي حصري: تاج لرفيق، وواجهة ذهبية، وشهادة جاهزية',
  ];
  openSheet(`<div style="display:grid;place-items:center">${mascot('wow', 110)}</div>
    <h2 style="text-align:center;font-size:22px;font-weight:900">درب الكامل</h2>
    ${reason ? `<p style="text-align:center" class="muted">${reason}</p>` : ''}
    <div class="card" style="margin-top:12px">${feats.map((f) => `<div class="feat">${icon('check', 18)}<span>${f}</span></div>`).join('')}</div>
    ${['lifetime', 'monthly'].map((k) => `<button class="plan ${selectedPlan === k ? 'on' : ''}" data-act="plan" data-id="${k}"><span class="radio"></span><div><b>${PRODUCTS[k].label}</b>${PRODUCTS[k].badge ? ` <span class="pro">${PRODUCTS[k].badge}</span>` : ''}<div class="tiny">${PRODUCTS[k].note}</div></div><span class="price" dir="ltr">${price(k)}</span></button>`).join('')}
    <button class="btn gold" data-act="buy">متابعة الدفع</button>
    <button class="btn ghost" style="margin-top:10px;min-height:42px;font-size:14px" data-act="restore">استعادة المشتريات</button>
    <p class="tiny" style="text-align:center;margin-top:10px">الدفع عبر Google Play. يُجدَّد الاشتراك الشهري تلقائياً ويمكن إلغاؤه في أي وقت من Google Play.${!isNative() ? '<br><b>وضع المتصفح: الشراء هنا تجريبي فقط.</b>' : ''}</p>`);
}

function privacySheet() {
  openSheet(`<h2 style="font-weight:900;font-size:20px">سياسة الخصوصية</h2>
  <div class="muted" style="font-size:14px;margin-top:8px">
  <p>درب لا يطلب إنشاء حساب ولا يجمع أي بيانات شخصية.</p>
  <p style="margin-top:8px">• تقدّمك وإجاباتك وإعداداتك تُحفظ على جهازك فقط ولا تُرسل لأي خادم.</p>
  <p>• الدفع تتم معالجته بالكامل عبر Google Play؛ لا نرى ولا نخزّن بيانات الدفع.</p>
  <p>• الإشعارات اليومية محلية تُجدول على جهازك، ويمكنك إيقافها في أي وقت.</p>
  <p>• لا نستخدم إعلانات ولا أدوات تتبّع أو تحليلات.</p>
  <p style="margin-top:8px">النص الكامل متاح عبر رابط سياسة الخصوصية في صفحة التطبيق على Google Play.</p></div>
  <button class="btn" style="margin-top:14px" data-act="sheet-close">حسناً</button>`);
}

// ═════════ الأحداث ═════════
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-act],[data-tab]');
  if (!t || t.disabled) return;
  if (t.dataset.tab) { tab(t.dataset.tab); return; }
  const d = t.dataset;
  switch (d.act) {
    case 'back': back(); break;
    case 'tab': closeSheet(); tab(d.to); break;
    case 'go': go(d.to, { id: d.id }); break;
    case 'onb': current.params.step = +d.step; render(); break;
    case 'pick-preset': st().examPreset = d.id; S.save(); render(); break;
    case 'onb-finish': {
      st().onboarded = true;
      let hm = null;
      if (d.remind) {
        hm = (document.getElementById('onb-time')?.value || '20:00').split(':').map(Number);
        st().reminder = { on: false, hour: hm[0], minute: hm[1] };
      }
      S.save(); tab('home');
      if (hm) enableReminder(hm[0], hm[1]);
      break;
    }
    case 'practice': closeSheet(); startPractice(d.mode, d.topic); break;
    case 'practice-one': closeSheet(); session = { kind: 'practice', mode: 'smart', title: 'سؤال إشارة', qs: [d.id], i: 0, answers: {} }; go('practice'); break;
    case 'answer': {
      const q = QMAP[session.qs[session.i]];
      const k = +d.k;
      session.answers[q.id] = k;
      S.record(q.id, k === q.c);
      session.run = k === q.c ? (session.run || 0) + 1 : 0;
      session.line = k === q.c ? (session.run >= 3 && session.run % 3 === 0 ? say('streak3') : say('correct')) : say('wrong');
      if (navigator.vibrate) navigator.vibrate(k === q.c ? 15 : [30, 40, 30]);
      render();
      document.querySelector('.buddy')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      break;
    }
    case 'next': session.i++; render(); window.scrollTo(0, 0); break;
    case 'exam-start': closeSheet(); startExam(d.id); break;
    case 'exam-answer': session.answers[session.qs[session.i]] = +d.k; render(); break;
    case 'exam-nav': session.i = Math.min(session.qs.length - 1, Math.max(0, session.i + +d.d)); render(); window.scrollTo(0, 0); break;
    case 'exam-jump': session.i = +d.k; render(); window.scrollTo(0, 0); break;
    case 'flag': { const id = session.qs[session.i]; session.flags[id] = !session.flags[id]; render(); break; }
    case 'exam-submit': {
      const left = session.qs.length - Object.keys(session.answers).length;
      if (left > 0 && !document.querySelector('.scrim [data-confirm]')) {
        openSheet(`<h3 style="font-weight:900;font-size:18px">تسليم الاختبار؟</h3><p class="muted" style="margin:6px 0 16px">لديك ${left} سؤالاً دون إجابة وستُحسب خاطئة.</p>
          <button class="btn" data-act="exam-submit" data-confirm="1">تسليم</button><button class="btn ghost" style="margin-top:10px" data-act="sheet-close">العودة للأسئلة</button>`);
        break;
      }
      closeSheet(); finishExam(); break;
    }
    case 'sheet-close': closeSheet(); break;
    case 'sign-cat': signCat = d.id; render(); break;
    case 'sign': signSheet(d.id); break;
    case 'peek': peekSheet(d.id); break;
    case 'lq': { const k = +d.k; S.record(d.id, k === QMAP[d.id].c); document.getElementById('lq').innerHTML = quickQ(QMAP[d.id], k); if (navigator.vibrate) navigator.vibrate(k === QMAP[d.id].c ? 15 : [30, 40, 30]); break; }
    case 'peek-answer': { const k = +d.k; S.record(d.id, k === QMAP[d.id].c); peekSheet(d.id, k); break; }
    case 'paywall': openPaywall(); break;
    case 'plan': selectedPlan = d.id; document.querySelectorAll('.plan').forEach((p) => p.classList.toggle('on', p.dataset.id === d.id)); break;
    case 'buy': {
      t.disabled = true; t.textContent = 'جارٍ فتح Google Play…';
      try { await Billing.buy(selectedPlan); closeSheet(); toast('تم تفعيل درب الكامل 🎉'); render(); }
      catch (err) { const m = String(err?.message || err); toast(/cancel/i.test(m) ? 'تم إلغاء الشراء' : 'تعذّر إتمام الشراء، حاول مجدداً'); t.disabled = false; t.textContent = 'متابعة الدفع'; }
      break;
    }
    case 'restore': { const ok = await Billing.restore(); toast(ok ? 'تمت استعادة مشترياتك ✓' : 'لا توجد مشتريات سابقة لهذا الحساب'); closeSheet(); render(); break; }
    case 'manage-sub': window.open('https://play.google.com/store/account/subscriptions', '_system'); break;
    case 'theme': st().theme = d.id; applyTheme(); S.save(); render(); break;
    case 'goal': st().dailyGoal = +d.n; S.save(); render(); break;
    case 'set-preset': st().examPreset = d.id; S.save(); render(); break;
    case 'reminder': {
      const r = st().reminder;
      if (r.on) { r.on = false; S.save(); render(); Notify.disable(); }
      else {
        const [h, m] = document.getElementById('rem-time').value.split(':').map(Number);
        Object.assign(r, { hour: h, minute: m }); S.save();
        t.disabled = true;
        await enableReminder(h, m);
        render();
      }
      break;
    }
    case 'privacy': privacySheet(); break;
    case 'reset':
      openSheet(`<h3 style="font-weight:900;font-size:18px">مسح كل التقدّم؟</h3><p class="muted" style="margin:6px 0 16px">ستُحذف الإجابات والاختبارات والسلسلة. مشترياتك تبقى.</p>
        <button class="btn" style="background:var(--err);color:#fff" data-act="reset-yes">نعم، امسح</button><button class="btn ghost" style="margin-top:10px" data-act="sheet-close">إلغاء</button>`);
      break;
    case 'reset-yes': S.reset(); closeSheet(); toast('تم مسح التقدّم'); tab('home'); break;
  }
});

document.addEventListener('change', async (e) => {
  if (e.target.id === 'rem-time' && st().reminder.on) {
    const [h, m] = e.target.value.split(':').map(Number);
    Object.assign(st().reminder, { hour: h, minute: m });
    await Notify.enable(h, m).catch(() => {});
    S.save(); toast('تم تحديث وقت التذكير');
  }
});

function applyTheme() {
  const t = st().theme;
  if (t === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name=theme-color]').content = dark ? '#0B1120' : '#F6F7F9';
  if (hasPlugin('StatusBar')) {
    call('StatusBar', 'setStyle', { style: dark ? 'DARK' : 'LIGHT' }).catch(() => {});
    call('StatusBar', 'setBackgroundColor', { color: dark ? '#0B1120' : '#F6F7F9' }).catch(() => {});
  }
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

// زر الرجوع في أندرويد
function bindBackButton() {
  if (!hasPlugin('App')) return;
  window.Capacitor.nativeCallback('App', 'addListener', { eventName: 'backButton' }, () => {
    if (!back()) call('App', 'exitApp').catch(() => {});
  });
  window.Capacitor.nativeCallback('App', 'addListener', { eventName: 'resume' }, () => { Billing.refresh().then(() => render()); });
}

// للاختبار في المتصفح: ?demo=1 يملأ بيانات تجريبية
function demoSeed() {
  const s = st();
  s.onboarded = true; s.name = 'سارة';
  QUESTIONS.slice(0, 90).forEach((q, i) => { s.q[q.id] = { n: 2, w: i % 5 === 0 ? 1 : 0, s: 1, last: i % 7 === 0 ? 0 : 1, t: Date.now() - 864e5, box: i % 7 === 0 ? 0 : 3 }; });
  for (let i = 0; i < 6; i++) { const d = new Date(); d.setDate(d.getDate() - i); s.days[S.today(d)] = 15 + i; }
  s.exams = [{ at: Date.now() - 3 * 864e5, preset: 'standard', score: 21, total: 30, pct: 70, passed: false, secs: 1300, topics: {} },
    { at: Date.now() - 864e5, preset: 'standard', score: 26, total: 30, pct: 87, passed: true, secs: 1100, topics: {} }];
  S.save();
}

// ═════════ التشغيل ═════════
(async function boot() {
  await S.load();
  const qs = new URLSearchParams(location.search);
  if (qs.has('demo')) demoSeed();
  if (qs.has('premium')) st().premium = { active: true, source: 'dev', checkedAt: Date.now() };
  if (qs.get('theme')) st().theme = qs.get('theme');
  applyTheme();
  current = { name: st().onboarded ? (qs.get('screen') || 'home') : 'onboarding', params: { step: 0 } };
  render();
  bindBackButton();
  if (hasPlugin('SplashScreen')) call('SplashScreen', 'hide').catch(() => {});
  Billing.init().then(() => render());
})();

// متاح للاختبار الآلي فقط
window.__darb = { go, tab, startPractice, startExam, openPaywall, signSheet, state: () => st(), correct: () => QMAP[session.qs[session.i]].c };
