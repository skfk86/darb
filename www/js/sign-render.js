// يحوّل بيانات الإشارة إلى SVG. كل الرسوم داخل مربع 100×100.
const K = '#111827';
const s = (d, w = 6, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const f = (d, c = K) => `<path d="${d}" fill="${c}"/>`;
const arrowHead = (x, y, dir, c = K) => {
  const m = { up: `M${x - 9} ${y + 8}L${x} ${y - 4}L${x + 9} ${y + 8}Z`, left: `M${x + 8} ${y - 9}L${x - 4} ${y}L${x + 8} ${y + 9}Z`, right: `M${x - 8} ${y - 9}L${x + 4} ${y}L${x - 8} ${y + 9}Z`, down: `M${x - 9} ${y - 8}L${x} ${y + 4}L${x + 9} ${y - 8}Z` };
  return f(m[dir], c);
};
const person = (x, y, sc = 1, c = K) => `<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="0" cy="-16" r="4.5" fill="${c}"/>${s('M0 -10L-2 4M-2 4L-8 16M-2 4L5 16M-1 -6L-9 1M-1 -6L8 0', 4.5, c)}</g>`;

// glyph(color) → svg markup. y-centre ~58 للمثلث، 50 لغيره (يُزاح تلقائياً)
export const GLYPHS = {
  none: () => '',
  exclaim: () => `<rect x="46" y="38" width="8" height="24" rx="3" fill="${K}"/><circle cx="50" cy="70" r="4.5" fill="${K}"/>`,
  curveR: () => s('M42 76L42 56Q42 44 56 40') + arrowHead(58, 40, 'right'),
  curveL: () => s('M58 76L58 56Q58 44 44 40') + arrowHead(42, 40, 'left'),
  zigzag: () => s('M46 78L46 66Q46 60 54 58Q60 56 58 50Q56 44 48 42') + arrowHead(48, 38, 'up'),
  cross: () => s('M50 36V78M34 58H66', 7),
  sideRoad: () => s('M46 36V78M46 56H64', 7),
  roundabout: () => `<g fill="none" stroke="${K}" stroke-width="5"><path d="M38 50A13 13 0 0 1 60 46"/><path d="M62 60A13 13 0 0 1 44 70"/><path d="M40 66A13 13 0 0 1 38 52"/></g>` + f('M57 40L64 47L55 50Z') + f('M48 74L40 70L47 64Z') + f('M33 55L38 47L42 56Z'),
  narrow: () => s('M38 36Q38 56 44 60L44 78M62 36Q62 56 56 60L56 78', 5),
  bump: () => s('M28 70H38Q50 50 62 70H72', 6),
  slippery: () => s('M32 74Q40 68 48 74T64 74', 4) + `<rect x="38" y="44" width="24" height="14" rx="4" fill="${K}" transform="rotate(-12 50 51)"/>`,
  walker: () => person(50, 64, 1.1),
  walkerTri: () => `<path d="M50 20L82 76H18Z" fill="#fff"/>` + person(50, 64, .95),
  children: () => person(42, 64, .9) + person(60, 68, .7),
  camel: () => f('M30 72L32 58Q30 50 36 44Q42 40 46 48Q50 40 56 44Q60 50 62 50Q66 42 70 42L72 46Q68 48 68 54L66 72H62L62 60H40L38 72Z'),
  trafficLight: () => `<rect x="42" y="36" width="16" height="40" rx="4" fill="${K}"/><circle cx="50" cy="44" r="4" fill="#EF4444"/><circle cx="50" cy="56" r="4" fill="#F59E0B"/><circle cx="50" cy="68" r="4" fill="#22C55E"/>`,
  works: () => person(46, 64, 1) + s('M54 60L66 74M62 76H72', 5),
  twoWay: () => s('M42 76V44', 5) + arrowHead(42, 42, 'up') + s('M58 40V70', 5) + arrowHead(58, 72, 'down'),
  slopeDown: () => f('M28 74L72 74L28 46Z') + `<text x="56" y="62" font-size="13" font-weight="700" fill="${K}" font-family="sans-serif">10%</text>`,
  rocks: () => f('M30 74L70 74L70 50Z') + `<circle cx="46" cy="50" r="5" fill="${K}"/><circle cx="38" cy="62" r="4" fill="${K}"/><circle cx="52" cy="40" r="3" fill="${K}"/>`,
  train: () => `<rect x="34" y="44" width="32" height="24" rx="5" fill="${K}"/><rect x="40" y="48" width="8" height="7" fill="#fff"/><rect x="52" y="48" width="8" height="7" fill="#fff"/>` + s('M30 74H70', 4),
  sand: () => s('M28 74Q38 62 50 70T72 64', 5) + s('M34 58Q42 50 52 56T68 52', 4),
  turnL: () => s('M56 78V54Q56 44 46 44H40', 7) + arrowHead(38, 44, 'left'),
  turnR: () => s('M44 78V54Q44 44 54 44H60', 7) + arrowHead(62, 44, 'right'),
  uturn: () => s('M38 74V44Q38 30 50 30Q62 30 62 44V60', 7) + arrowHead(62, 62, 'down'),
  twoCars: () => `<rect x="24" y="40" width="22" height="26" rx="5" fill="#DC2626"/><rect x="54" y="40" width="22" height="26" rx="5" fill="${K}"/><rect x="28" y="46" width="14" height="7" rx="2" fill="#fff"/><rect x="58" y="46" width="14" height="7" rx="2" fill="#fff"/>`,
  horn: () => f('M30 42H40L62 30V70L40 58H30Z') + s('M68 40Q74 50 68 60', 4),
  truck: () => `<rect x="24" y="40" width="34" height="22" rx="2" fill="${K}"/><path d="M58 46H70L76 54V62H58Z" fill="${K}"/><circle cx="34" cy="66" r="5" fill="${K}"/><circle cx="66" cy="66" r="5" fill="${K}"/>`,
  arrowUp: (c = '#fff') => s('M50 78V34', 9, c) + `<path d="M34 42L50 22L66 42Z" fill="${c}"/>`,
  keepRight: (c = '#fff') => s('M36 32L60 64', 9, c) + `<path d="M50 70L70 76L66 56Z" fill="${c}"/>`,
  deadEnd: () => `<rect x="44" y="40" width="12" height="40" fill="#fff"/><rect x="28" y="24" width="44" height="16" fill="#DC2626"/>`,
  highway: () => `<path d="M30 80L44 24H56L70 80Z" fill="#fff"/>` + s('M50 32V44M50 54V66', 4, '#16A34A') + s('M24 30H76', 5, '#fff'),
  fuel: () => `<rect x="34" y="28" width="24" height="46" rx="3" fill="#fff"/><rect x="39" y="34" width="14" height="12" fill="#2563EB"/>` + s('M58 40H64V64Q64 70 70 66V36', 4, '#fff'),
};

const shapes = {
  tri: (g) => `<path d="M50 8L95 88H5Z" fill="#DC2626" stroke="#DC2626" stroke-width="4" stroke-linejoin="round"/><path d="M50 24L81 80H19Z" fill="#fff"/><g transform="translate(0 4)">${g}</g>`,
  yield: () => `<path d="M5 12H95L50 92Z" fill="#DC2626" stroke="#DC2626" stroke-width="4" stroke-linejoin="round"/><path d="M21 20H79L50 72Z" fill="#fff"/>`,
  octagon: (g, sg) => `<path d="M31 4H69L96 31V69L69 96H31L4 69V31Z" fill="#DC2626"/><path d="M33 9H67L91 33V67L67 91H33L9 67V33Z" fill="none" stroke="#fff" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-size="32" font-weight="800" fill="#fff" font-family="Cairo, sans-serif">${sg.text || ''}</text>`,
  'circle-red': (g, sg) => `<circle cx="50" cy="50" r="46" fill="#DC2626"/><circle cx="50" cy="50" r="36" fill="#fff"/>${g}${sg.slash ? '<path d="M24 24L76 76" stroke="#DC2626" stroke-width="8"/>' : ''}`,
  'no-entry': () => `<circle cx="50" cy="50" r="46" fill="#DC2626"/><rect x="20" y="42" width="60" height="16" rx="2" fill="#fff"/>`,
  'no-park': (g, sg) => `<circle cx="50" cy="50" r="46" fill="#DC2626"/><circle cx="50" cy="50" r="36" fill="#2563EB"/><path d="M24 24L76 76" stroke="#DC2626" stroke-width="9"/>${sg.cross ? '<path d="M76 24L24 76" stroke="#DC2626" stroke-width="9"/>' : ''}`,
  end: () => `<circle cx="50" cy="50" r="45" fill="#fff" stroke="#111827" stroke-width="3"/><g stroke="#6B7280" stroke-width="3"><path d="M22 70L70 22M28 76L76 28M18 62L62 18"/></g>`,
  'circle-blue': (g) => `<circle cx="50" cy="50" r="46" fill="#2563EB"/><circle cx="50" cy="50" r="42" fill="none" stroke="#fff" stroke-width="2.5"/>${g}`,
  diamond: () => `<path d="M50 4L96 50L50 96L4 50Z" fill="#fff" stroke="#111827" stroke-width="2"/><path d="M50 18L82 50L50 82L18 50Z" fill="#FACC15"/>`,
  'rect-blue': (g) => `<rect x="8" y="8" width="84" height="84" rx="10" fill="#2563EB"/><rect x="13" y="13" width="74" height="74" rx="7" fill="none" stroke="#fff" stroke-width="2.5"/>${g}`,
  'rect-green': (g) => `<rect x="8" y="8" width="84" height="84" rx="10" fill="#16A34A"/><rect x="13" y="13" width="74" height="74" rx="7" fill="none" stroke="#fff" stroke-width="2.5"/>${g}`,
};

function lightSVG(kind) {
  const on = { red: 0, yellow: 1, flashYellow: 1, green: 2, greenArrow: 2 }[kind];
  const cols = ['#EF4444', '#F59E0B', '#22C55E'];
  let out = `<rect x="30" y="4" width="40" height="92" rx="12" fill="#1F2937"/>`;
  [22, 50, 78].forEach((cy, i) => {
    const lit = i === on;
    const c = lit ? cols[i] : '#374151';
    if (lit && kind === 'greenArrow') {
      out += `<circle cx="50" cy="${cy}" r="11" fill="#111"/>` + s(`M42 ${cy}H56`, 4, c) + `<path d="M54 ${cy - 6}L60 ${cy}L54 ${cy + 6}Z" fill="${c}"/>`;
    } else {
      out += `<circle cx="50" cy="${cy}" r="11" fill="${c}"${lit && kind === 'flashYellow' ? ' class="blink"' : ''}/>`;
      if (lit) out += `<circle cx="50" cy="${cy}" r="15" fill="${c}" opacity=".25"/>`;
    }
  });
  return out;
}

function roadSVG(kind) {
  let out = `<rect x="4" y="4" width="92" height="92" rx="10" fill="#475569"/>`;
  const W = '#fff';
  if (kind === 'solid') out += `<rect x="47" y="4" width="6" height="92" fill="${W}"/>`;
  if (kind === 'broken') for (let y = 8; y < 96; y += 22) out += `<rect x="47" y="${y}" width="6" height="12" fill="${W}"/>`;
  if (kind === 'double') out += `<rect x="42" y="4" width="5" height="92" fill="#FACC15"/><rect x="53" y="4" width="5" height="92" fill="#FACC15"/>`;
  if (kind === 'zebra') for (let x = 12; x < 92; x += 16) out += `<rect x="${x}" y="22" width="9" height="56" fill="${W}"/>`;
  if (kind === 'stopLine') out += `<rect x="4" y="56" width="92" height="8" fill="${W}"/><path d="M30 86V72" stroke="#FACC15" stroke-width="6"/><path d="M22 74L30 66L38 74Z" fill="#FACC15"/>`;
  return out;
}

export function renderSign(sign, size = 96) {
  let inner;
  if (sign.shape === 'light') inner = lightSVG(sign.glyph);
  else if (sign.shape === 'road') inner = roadSVG(sign.glyph);
  else {
    const blueBg = ['circle-blue', 'rect-blue', 'rect-green'].includes(sign.shape);
    let g = '';
    if (sign.glyph === 'text' && sign.shape !== 'octagon') {
      const col = blueBg ? '#fff' : K;
      const fs = (sign.text || '').length > 2 ? 30 : 38;
      g = `<text x="50" y="${50 + fs * 0.36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${col}" font-family="Cairo, sans-serif">${sign.text}</text>`;
    } else if (GLYPHS[sign.glyph]) {
      g = GLYPHS[sign.glyph](blueBg ? '#fff' : undefined);
      if (blueBg) g = g.replaceAll(K, '#fff');
      if (sign.shape !== 'tri') g = `<g transform="translate(0 -6)">${g}</g>`;
    }
    inner = (shapes[sign.shape] || shapes['rect-blue'])(g, sign);
  }
  return `<svg class="sign-svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${sign.name}">${inner}</svg>`;
}
