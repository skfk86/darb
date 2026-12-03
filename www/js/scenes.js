// رسوم توضيحية للأسئلة والدروس (SVG مسطّح). يُختار المشهد تلقائياً من كلمات السؤال،
// أو من الحقل img في السؤال/الدرس إن وُجد، وإلا مشهد الموضوع الافتراضي.
const C = { road: '#475569', line: '#F8FAFC', grass: '#86EFAC', sky: '#E0F2FE', me: '#14B8A6', car: '#F59E0B', car2: '#6366F1', red: '#DC2626', dark: '#1E293B' };

// سيارة من الأعلى: x,y المركز، rot زاوية الدوران، اللون
const car = (x, y, rot = 0, col = C.car, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
  <rect x="-11" y="-19" width="22" height="38" rx="6" fill="${col}"/><rect x="-8" y="-11" width="16" height="9" rx="2" fill="#E0F2FE"/>
  <rect x="-8" y="6" width="16" height="6" rx="2" fill="#E0F2FE" opacity=".8"/><rect x="-13" y="-13" width="3" height="7" rx="1" fill="${C.dark}"/><rect x="10" y="-13" width="3" height="7" rx="1" fill="${C.dark}"/>
  <rect x="-13" y="7" width="3" height="7" rx="1" fill="${C.dark}"/><rect x="10" y="7" width="3" height="7" rx="1" fill="${C.dark}"/></g>`;
const arrow = (d, col = C.me) => `<path d="${d}" stroke="${col}" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="2 8"/>`;
const person = (x, y, col = '#0F172A') => `<g transform="translate(${x} ${y})" fill="${col}"><circle cy="-16" r="5"/><path d="M-4-10h8l2 14h-3l-1 12h-3l-1-12h-3z"/></g>`;
const bg = (inner, sky = C.grass) => `<svg viewBox="0 0 320 170" class="scene" role="img"><rect width="320" height="170" rx="18" fill="${sky}"/>${inner}</svg>`;
const dashH = (y) => `<path d="M0 ${y}H320" stroke="${C.line}" stroke-width="3" stroke-dasharray="16 12"/>`;
const dashV = (x) => `<path d="M${x} 0V170" stroke="${C.line}" stroke-width="3" stroke-dasharray="16 12"/>`;

export const SCENES = {
  roundabout: () => bg(`<rect x="0" y="62" width="320" height="46" fill="${C.road}"/><rect x="137" y="0" width="46" height="170" fill="${C.road}"/>
    <circle cx="160" cy="85" r="62" fill="${C.road}"/><circle cx="160" cy="85" r="26" fill="${C.grass}" stroke="#fff" stroke-width="3"/>
    <circle cx="160" cy="85" r="44" fill="none" stroke="${C.line}" stroke-width="2" stroke-dasharray="10 8"/>
    ${car(160, 30, 90, C.car2)}${car(260, 96, -90)}${arrow('M232 96 Q205 96 205 80')}
    <path d="M196 102l14 12" stroke="#FBBF24" stroke-width="3"/>`),
  intersection: () => bg(`<rect x="0" y="62" width="320" height="46" fill="${C.road}"/><rect x="137" y="0" width="46" height="170" fill="${C.road}"/>
    ${car(170, 140, 0)}${car(250, 74, -90, C.car2)}${arrow('M170 118 V96')}
    
    <rect x="137" y="108" width="46" height="4" fill="#fff"/>`),
  light: () => bg(`<rect x="0" y="100" width="320" height="70" fill="${C.road}"/>${dashH(135)}${car(120, 135, 90)}
    <rect x="232" y="40" width="5" height="62" fill="${C.dark}"/><rect x="220" y="8" width="30" height="74" rx="8" fill="${C.dark}"/>
    <circle cx="235" cy="22" r="8" fill="${C.red}"/><circle cx="235" cy="45" r="8" fill="#FBBF24" opacity=".35"/><circle cx="235" cy="68" r="8" fill="#22C55E" opacity=".35"/>
    <rect x="196" y="104" width="4" height="62" fill="#fff"/>`, C.sky),
  overtake: () => bg(`<rect x="0" y="50" width="320" height="80" fill="${C.road}"/>${dashH(90)}
    ${car(150, 110, 90, C.car2)}${car(70, 110, 90)}${arrow('M90 110 Q120 70 160 70 Q210 70 230 108')}
    `),
  lanes: () => bg(`<rect x="0" y="30" width="320" height="120" fill="${C.road}"/>${dashH(70)}${dashH(110)}
    ${car(90, 130, 90)}${car(200, 90, 90, C.car2)}${car(140, 50, 90, '#EF4444')}${arrow('M115 130 Q150 128 170 110')}`),
  crosswalk: () => bg(`<rect x="0" y="50" width="320" height="80" fill="${C.road}"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="150" y="${56 + i * 12}" width="30" height="7" fill="#fff"/>`).join('')}
    ${person(165, 82)}${car(80, 108, 90)}<rect x="125" y="50" width="4" height="80" fill="#fff"/>`),
  rain: () => bg(`<rect x="0" y="100" width="320" height="70" fill="#334155"/>${dashH(135)}${car(150, 135, 90)}
    ${Array.from({ length: 28 }, (_, i) => `<path d="M${(i * 37) % 320} ${(i * 23) % 90}l-6 14" stroke="#60A5FA" stroke-width="3" stroke-linecap="round"/>`).join('')}
    <path d="M40 30q20-24 46-6q24-16 40 8" fill="#CBD5E1"/>`, '#94A3B8'),
  night: () => bg(`<rect x="0" y="100" width="320" height="70" fill="#1E293B"/>${dashH(135)}
    <path d="M178 125L320 100V170L178 145z" fill="#FDE68A" opacity=".45"/>${car(160, 135, 90)}
    <circle cx="270" cy="34" r="16" fill="#FEF3C7"/><circle cx="262" cy="28" r="14" fill="#0F172A"/>
    ${[40, 90, 150, 200].map((x, i) => `<circle cx="${x}" cy="${20 + (i % 2) * 22}" r="2" fill="#fff"/>`).join('')}`, '#0F172A'),
  speed: () => bg(`<circle cx="160" cy="105" r="70" fill="${C.dark}"/><circle cx="160" cy="105" r="60" fill="none" stroke="#334155" stroke-width="10"/>
    <path d="M110 145 A60 60 0 0 1 210 70" fill="none" stroke="#22C55E" stroke-width="10"/><path d="M210 70 A60 60 0 0 1 216 130" fill="none" stroke="${C.red}" stroke-width="10"/>
    <path d="M160 105 L200 72" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/><circle cx="160" cy="105" r="7" fill="#F59E0B"/>
    <text x="160" y="142" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="Cairo">كم/س</text>`, C.sky),
  distance: () => bg(`<rect x="0" y="70" width="320" height="70" fill="${C.road}"/>${dashH(105)}
    ${car(70, 120, 90)}${car(240, 120, 90, C.car2)}
    <path d="M95 88H215" stroke="#F59E0B" stroke-width="3"/><path d="M95 80v16M215 80v16" stroke="#F59E0B" stroke-width="3"/>
    <rect x="118" y="44" width="74" height="30" rx="10" fill="#fff"/><text x="155" y="65" text-anchor="middle" font-size="15" font-weight="900" fill="${C.dark}" font-family="Cairo">٢ ثانية+</text>`, C.sky),
  tire: () => bg(`<circle cx="160" cy="88" r="62" fill="${C.dark}"/><circle cx="160" cy="88" r="34" fill="#94A3B8"/><circle cx="160" cy="88" r="10" fill="#475569"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="157" y="28" width="6" height="14" rx="2" fill="#334155" transform="rotate(${i * 30} 160 88)"/>`).join('')}
    <g transform="translate(240 40)"><circle r="22" fill="#fff"/><path d="M0 0L10-12" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/><text y="16" text-anchor="middle" font-size="9" font-weight="800" fill="${C.dark}" font-family="Cairo">ضغط</text></g>`, C.sky),
  dashboard: () => bg(`<rect x="20" y="30" width="280" height="110" rx="24" fill="${C.dark}"/>
    <g font-family="Cairo" font-weight="900" font-size="22" text-anchor="middle"><circle cx="80" cy="85" r="26" fill="${C.red}" opacity=".9"/><text x="80" y="93" fill="#fff">🌡</text>
    <circle cx="160" cy="85" r="26" fill="#F59E0B"/><text x="160" y="93" fill="#fff">⚙</text>
    <circle cx="240" cy="85" r="26" fill="#22C55E"/><text x="240" y="93" fill="#fff">💡</text></g>`, C.sky),
  accident: () => bg(`<rect x="0" y="80" width="320" height="70" fill="${C.road}"/>${dashH(115)}${car(200, 130, -80)}${car(232, 122, -110, C.car2)}
    <path d="M80 135l14-26 14 26z" fill="none" stroke="${C.red}" stroke-width="5" stroke-linejoin="round"/>
    ${arrow('M110 140 H170', '#F59E0B')}<path d="M250 40 l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#F59E0B"/>`, C.sky),
  emergency: () => bg(`<rect x="0" y="60" width="320" height="80" fill="${C.road}"/>${dashH(100)}
    <g transform="translate(70 80) rotate(90)"><rect x="-13" y="-26" width="26" height="52" rx="5" fill="#fff" stroke="${C.red}" stroke-width="2"/><rect x="-3" y="-8" width="6" height="16" fill="${C.red}"/><rect x="-8" y="-3" width="16" height="6" fill="${C.red}"/><rect x="-10" y="-24" width="20" height="5" fill="#3B82F6"/></g>
    ${car(200, 122, 90)}${arrow('M215 118 Q240 132 270 132', '#F59E0B')}`, C.sky),
  seatbelt: () => bg(`<rect x="110" y="30" width="100" height="120" rx="26" fill="#334155"/><circle cx="160" cy="58" r="20" fill="#FCD34D"/>
    <rect x="132" y="80" width="56" height="62" rx="14" fill="${C.me}"/><path d="M135 82 L186 140" stroke="${C.dark}" stroke-width="9"/><path d="M134 128 H188" stroke="${C.dark}" stroke-width="8"/>
    <circle cx="186" cy="140" r="6" fill="#94A3B8"/><path d="M230 60l14 14 26-30" stroke="#22C55E" stroke-width="8" fill="none" stroke-linecap="round"/>`, C.sky),
  parking: () => bg(`<rect x="0" y="40" width="320" height="100" fill="${C.road}"/><rect x="0" y="120" width="320" height="20" fill="#CBD5E1"/>
    ${[40, 110, 180, 250].map((x) => `<path d="M${x} 120 v-30" stroke="#fff" stroke-width="3"/>`).join('')}${car(145, 106, 90)}
    <rect x="270" y="20" width="34" height="34" rx="8" fill="#2563EB"/><text x="287" y="45" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="Cairo">P</text>`, C.sky),
  phone: () => bg(`<circle cx="160" cy="85" r="60" fill="#FEE2E2"/><rect x="134" y="40" width="52" height="90" rx="10" fill="${C.dark}"/><rect x="140" y="50" width="40" height="66" rx="4" fill="#60A5FA"/>
    <path d="M100 30 L220 140" stroke="${C.red}" stroke-width="12" stroke-linecap="round"/>`, '#FFF1F2'),
  documents: () => bg(`<rect x="70" y="40" width="120" height="78" rx="10" fill="#fff" transform="rotate(-6 130 80)"/><rect x="130" y="52" width="120" height="78" rx="10" fill="#fff" stroke="${C.me}" stroke-width="3"/>
    <circle cx="160" cy="88" r="16" fill="#FCD34D"/><rect x="186" y="74" width="50" height="6" rx="3" fill="#CBD5E1"/><rect x="186" y="88" width="40" height="6" rx="3" fill="#CBD5E1"/><rect x="186" y="102" width="46" height="6" rx="3" fill="#CBD5E1"/>`, C.sky),
  turn: () => bg(`<rect x="0" y="62" width="320" height="46" fill="${C.road}"/><rect x="137" y="62" width="46" height="108" fill="${C.road}"/>
    ${car(170, 145, 0)}${arrow('M170 124 Q170 74 120 74')}<path d="M126 66l-10 8 10 8" stroke="${C.me}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  car: () => bg(`<rect x="0" y="120" width="320" height="50" fill="${C.road}"/><g transform="translate(160 100)"><path d="M-90 10q4-28 30-32l20-24h70l26 24q34 2 38 32z" fill="${C.me}"/>
    <path d="M-34-42h28v22h-46zM2-42h26l22 22H2z" fill="#E0F2FE"/><circle cx="-52" cy="14" r="16" fill="${C.dark}"/><circle cx="56" cy="14" r="16" fill="${C.dark}"/><circle cx="-52" cy="14" r="6" fill="#94A3B8"/><circle cx="56" cy="14" r="6" fill="#94A3B8"/></g>`, C.sky),
};

const RULES = [
  [/دوّار|الدوار|دوار/, 'roundabout'], [/إشارة ضوئية|الإشارة الضوئية|الضوء الأحمر|الأصفر|الأخضر|الإشارة الحمراء/, 'light'],
  [/مشاة|المشاة|عبور المشاة|الحمار الوحشي/, 'crosswalk'], [/إسعاف|مطافئ|طوارئ|صفارة|الشرطة/, 'emergency'],
  [/حادث|مصاب|المثلث|العاكس|حريق/, 'accident'], [/تجاوز|التجاوز/, 'overtake'], [/مطر|زلق|ضباب|غبار|الرؤية/, 'rain'],
  [/ليل|الأضواء العالية|المنخفضة|الإبهار/, 'night'], [/الثانيتين|مسافة الأمان|مسافة التوقف|المسافة/, 'distance'],
  [/سرعة|كم\/س/, 'speed'], [/إطار|الإطارات|العجلة/, 'tire'], [/لوحة العدادات|زيت|حرارة|مؤشر|ضوء تحذيري|البطارية|المحرك|الفرامل|الكوابح/, 'dashboard'],
  [/حزام|طفل|الأطفال|الوسادة الهوائية/, 'seatbelt'], [/وقوف|الوقوف|موقف|التوقف/, 'parking'], [/هاتف|الجوال|نعاس|تعب|التشتت/, 'phone'],
  [/رخصة|وثائق|تأمين|الاستمارة|مخالفة|غرامة/, 'documents'], [/انعطاف|الانعطاف|الدوران/, 'turn'], [/مسار|المسار|الحارة/, 'lanes'], [/تقاطع|أولوية|الأولوية/, 'intersection'],
];
const TOPIC_DEFAULT = { priority: 'intersection', rules: 'lanes', speed: 'speed', safety: 'night', car: 'car', emergency: 'accident', law: 'documents' };

export function sceneFor(text, topic, explicit) {
  const key = explicit || RULES.find(([re]) => re.test(text))?.[0] && RULES.find(([re]) => re.test(text))[1] || TOPIC_DEFAULT[topic];
  return key && SCENES[key] ? SCENES[key]() : '';
}
