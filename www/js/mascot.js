// «رفيق» — شخصية درب: سيارة صغيرة ودودة مرسومة SVG بالكامل.
// الحالات: idle | happy | cheer | sad | think | wow | wave | sleep
let uid = 0;
let PRO = false;
// للمشتركين: تاج ذهبي ولوحة ذهبية وبريق
export const setPro = (v) => { PRO = !!v; };

const EYES = {
  idle: (L, R) => eye(L) + eye(R),
  wave: (L, R) => eye(L) + eye(R),
  happy: (L, R) => arcEye(L) + arcEye(R),
  cheer: (L, R) => starEye(L) + starEye(R),
  sad: (L, R) => eye(L, 0, 4) + eye(R, 0, 4) + `<path class="tear" d="M${R[0] + 14} ${R[1] + 12}q5 9 0 13q-5-4 0-13z" fill="#60A5FA"/>`,
  think: (L, R) => eye(L, -4, -5) + eye(R, -4, -5),
  wow: (L, R) => eye(L, 0, 0, 1.4) + eye(R, 0, 0, 1.4),
  sleep: (L, R) => `<path d="M${L[0] - 11} ${L[1] + 2}q11 7 22 0" stroke="#0B3B37" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${R[0] - 11} ${R[1] + 2}q11 7 22 0" stroke="#0B3B37" stroke-width="5" fill="none" stroke-linecap="round"/>`,
};
function eye([x, y], dx = 0, dy = 0, s = 1.22) {
  return `<g class="eye" style="transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="${15 * s}" ry="${18 * s}" fill="#fff"/>
  <ellipse cx="${x + dx}" cy="${y + 3 + dy}" rx="${9.5 * s}" ry="${11 * s}" fill="#0B3B37"/>
  <circle cx="${x + dx + 3.5}" cy="${y - 2 + dy}" r="${3.6 * s}" fill="#fff"/><circle cx="${x + dx - 3}" cy="${y + 7 + dy}" r="1.6" fill="#fff" opacity=".8"/></g>`;
}
const arcEye = ([x, y]) => `<path d="M${x - 15} ${y + 6}q15-22 30 0" stroke="#0B3B37" stroke-width="6" fill="none" stroke-linecap="round"/>`;
const starEye = ([x, y]) => `<path d="M${x} ${y - 14}l4.2 8.6 9.4 1.4-6.8 6.6 1.6 9.4-8.4-4.4-8.4 4.4 1.6-9.4-6.8-6.6 9.4-1.4z" fill="#F59E0B" stroke="#B45309" stroke-width="1.5" stroke-linejoin="round"/>`;

const MOUTH = {
  idle: '<path d="M88 141q12 9 24 0" stroke="#0B3B37" stroke-width="5" fill="none" stroke-linecap="round"/>',
  wave: '<path d="M86 139q14 13 28 0z" fill="#0B3B37"/><path d="M93 145q7 4 14 0" fill="#F472B6"/>',
  happy: '<path d="M84 137q16 18 32 0z" fill="#0B3B37"/><path d="M92 146q8 5 16 0" fill="#F472B6"/>',
  cheer: '<path d="M82 135q18 24 36 0z" fill="#0B3B37"/><path d="M91 147q9 6 18 0" fill="#F472B6"/>',
  sad: '<path d="M88 146q12-9 24 0" stroke="#0B3B37" stroke-width="5" fill="none" stroke-linecap="round"/>',
  think: '<path d="M90 143q8-3 18 1" stroke="#0B3B37" stroke-width="5" fill="none" stroke-linecap="round"/>',
  wow: '<ellipse cx="100" cy="142" rx="8" ry="10" fill="#0B3B37"/>',
  sleep: '<path d="M93 142q7 4 14 0" stroke="#0B3B37" stroke-width="4" fill="none" stroke-linecap="round"/>',
};
const BROWS = {
  sad: '<path d="M56 66l20 7M144 66l-20 7" stroke="#0B3B37" stroke-width="4.5" stroke-linecap="round"/>',
  think: '<path d="M58 68l18-3M124 60l18 5" stroke="#0B3B37" stroke-width="4.5" stroke-linecap="round"/>',
  wow: '<path d="M64 58q12-8 24 0M112 58q12-8 24 0" stroke="#0B3B37" stroke-width="4.5" fill="none" stroke-linecap="round"/>',
};
const EXTRA = {
  cheer: '<g class="confetti"><rect x="20" y="30" width="8" height="8" rx="2" fill="#F59E0B" transform="rotate(20 24 34)"/><rect x="172" y="40" width="8" height="8" rx="2" fill="#F472B6" transform="rotate(-15 176 44)"/><circle cx="34" cy="70" r="4" fill="#60A5FA"/><circle cx="168" cy="78" r="4" fill="#A78BFA"/><rect x="150" y="18" width="7" height="7" rx="2" fill="#34D399" transform="rotate(35 153 21)"/></g>',
  think: '<g class="bubble-dots"><circle cx="160" cy="44" r="5" fill="currentColor" opacity=".35"/><circle cx="172" cy="28" r="7" fill="currentColor" opacity=".45"/><circle cx="186" cy="10" r="9" fill="currentColor" opacity=".55"/></g>',
  sleep: '<text x="150" y="40" font-size="22" font-weight="900" fill="currentColor" opacity=".5" font-family="Cairo,sans-serif">z</text><text x="166" y="24" font-size="16" font-weight="900" fill="currentColor" opacity=".35" font-family="Cairo,sans-serif">z</text>',
};

export function mascot(mood = 'idle', size = 120, { anim = true } = {}) {
  const id = 'm' + (++uid);
  const L = [76, 88], R = [124, 88];
  const eyes = (EYES[mood] || EYES.idle)(L, R);
  return `<svg class="mascot ${anim ? 'm-' + mood : ''}" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="رفيق">
  <defs>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2DD4BF"/><stop offset=".55" stop-color="#14B8A6"/><stop offset="1" stop-color="#0F766E"/></linearGradient>
    <linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0FDFA"/><stop offset="1" stop-color="#CCFBF1"/></linearGradient>
    <radialGradient id="${id}l" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#FEF3C7"/><stop offset=".6" stop-color="#FBBF24"/><stop offset="1" stop-color="#D97706"/></radialGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE68A"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>
  </defs>
  ${EXTRA[mood] || ''}
  ${PRO ? `<g class="m-sparkle"><path d="M22 52l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FBBF24"/><path d="M178 112l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FBBF24"/></g>` : ''}
  <ellipse class="m-shadow" cx="100" cy="190" rx="62" ry="7" fill="#0F172A" opacity=".12"/>
  <g class="m-body">
    <!-- العجلات -->
    <rect x="34" y="150" width="30" height="36" rx="11" fill="#1E293B"/><rect x="136" y="150" width="30" height="36" rx="11" fill="#1E293B"/>
    <rect x="40" y="158" width="18" height="6" rx="3" fill="#475569"/><rect x="142" y="158" width="18" height="6" rx="3" fill="#475569"/>
    <!-- الهوائي -->
    <g class="m-antenna" style="transform-origin:128px 38px"><path d="M128 38L140 12" stroke="#0F766E" stroke-width="4" stroke-linecap="round"/><circle cx="141" cy="10" r="7" fill="#F59E0B"/><circle cx="139" cy="8" r="2.4" fill="#FEF3C7"/></g>
    <!-- المرايا الجانبية (أذنان) -->
    <g class="m-ear-l" style="transform-origin:34px 100px"><path d="M36 96q-20-6-22 8q2 8 22 4z" fill="#0F766E"/><path d="M33 99q-13-3-15 5" stroke="#99F6E4" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <g class="m-ear-r" style="transform-origin:166px 100px"><path d="M164 96q20-6 22 8q-2 8-22 4z" fill="#0F766E"/><path d="M167 99q13-3 15 5" stroke="#99F6E4" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <!-- الجسم -->
    <path d="M44 106Q46 40 100 36Q154 40 156 106L166 120Q172 128 172 140V156Q172 170 158 170H42Q28 170 28 156V140Q28 128 34 120Z" fill="url(#${id}b)"/>
    <path d="M56 58Q70 40 100 39" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45" fill="none"/>
    ${PRO ? `<g class="m-crown"><path d="M70 44l8-22 14 14 8-20 8 20 14-14 8 22z" fill="url(#${id}g)" stroke="#B45309" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="16" r="4" fill="#F472B6"/><circle cx="78" cy="22" r="3" fill="#60A5FA"/><circle cx="122" cy="22" r="3" fill="#60A5FA"/></g>` : ''}
    <!-- الزجاج الأمامي (الوجه) -->
    <path d="M54 104Q56 56 100 54Q144 56 146 104Q146 112 138 112H62Q54 112 54 104Z" fill="url(#${id}w)"/>
    <path d="M64 70Q72 60 86 58" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9" fill="none"/>
    ${BROWS[mood] || ''}
    ${eyes}
    <!-- الخدود -->
    <ellipse cx="62" cy="114" rx="9" ry="5" fill="#F472B6" opacity=".45"/><ellipse cx="138" cy="114" rx="9" ry="5" fill="#F472B6" opacity=".45"/>
    <!-- المصابيح -->
    <circle cx="50" cy="134" r="11" fill="url(#${id}l)" stroke="#0F766E" stroke-width="3"/><circle cx="150" cy="134" r="11" fill="url(#${id}l)" stroke="#0F766E" stroke-width="3"/>
    <!-- الفم -->
    ${MOUTH[mood] || MOUTH.idle}
    <!-- المصد واللوحة -->
    <rect x="40" y="156" width="120" height="9" rx="4.5" fill="#0F766E"/>
    <rect x="84" y="155" width="32" height="11" rx="3" fill="${PRO ? `url(#${id}g)` : '#FEF3C7'}" stroke="#D97706" stroke-width="1.5"/><text x="100" y="164" text-anchor="middle" font-size="8.5" font-weight="900" fill="#92400E" font-family="Cairo,sans-serif">درب</text>
  </g>
</svg>`;
}

// عبارات رفيق
const LINES = {
  correct: ['أحسنت! 👏', 'إجابة صحيحة، استمر!', 'رائع، أنت تتقدم!', 'ممتاز! هذه نقطة لصالحك', 'بالضبط! 🎯', 'قيادة ذكية!'],
  wrong: ['لا بأس، من الخطأ نتعلم', 'قريب! اقرأ الشرح جيداً', 'سأذكّرك بهذا السؤال لاحقاً', 'ركّز على الشرح، ستتقنه المرة القادمة'],
  streak3: ['ثلاث صحيحة متتالية! 🔥', 'سلسلة رائعة، لا تتوقف!'],
  greet: ['جاهز لجولة اليوم؟', 'عشرة أسئلة فقط تصنع الفرق', 'أنا رفيق، وسأرافقك حتى الرخصة!', 'كل يوم تدريب = اختبار أسهل'],
  tips: [
    'نصيحة: الإشارات الحمراء الدائرية تمنع، والزرقاء تُلزم.',
    'نصيحة: قاعدة الثانيتين تحميك من الاصطدام الخلفي.',
    'نصيحة: في الدوّار الأولوية لمن بداخله.',
    'نصيحة: ضاعف مسافة الأمان في المطر والغبار.',
    'نصيحة: إشارة «قف» تعني توقفاً تاماً حتى لو كان الطريق خالياً.',
    'نصيحة: افحص النقطة العمياء بالالتفات قبل تغيير المسار.',
  ],
};
export const say = (kind) => { const a = LINES[kind] || LINES.greet; return a[Math.floor(Math.random() * a.length)]; };
export const dailyTip = () => { const d = new Date(); const n = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); return LINES.tips[n % LINES.tips.length]; };

// رفيق مع فقاعة كلام
export const buddy = (mood, text, size = 72, cls = '') =>
  `<div class="buddy ${cls}">${mascot(mood, size)}<div class="speech">${text}</div></div>`;
