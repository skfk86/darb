// يولّد أيقونات التطبيق وصور المتجر من HTML عبر Playwright.
// التشغيل: npm run serve (في نافذة أخرى) ثم node scripts/make-art.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const logo = fs.readFileSync(path.join(root, 'www/img/logo.svg'), 'utf8');
const road = logo.replace(/<rect[^>]*\/>/, '').replace(/<defs>[\s\S]*<\/defs>/, '');
const font = `@font-face{font-family:Cairo;font-weight:200 1000;src:url(file://${root}/www/fonts/cairo-arabic-wght-normal.woff2)}@font-face{font-family:Cairo;font-weight:200 1000;src:url(file://${root}/www/fonts/cairo-latin-wght-normal.woff2);unicode-range:U+0000-00FF}`;
const GRAD = 'linear-gradient(135deg,#14B8A6,#0F766E 55%,#134E4A)';

async function shoot(b, html, w, h, out, transparent = false) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<!doctype html><html dir="rtl"><head><style>${font}*{margin:0;padding:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden;font-family:Cairo;${transparent ? 'background:transparent' : ''}}</style></head><body>${html}</body></html>`);
  await p.waitForTimeout(400);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await p.screenshot({ path: out, omitBackground: transparent });
  await p.close();
  console.log('✓', path.relative(root, out));
}

(async () => {
  const b = await chromium.launch();
  const R = (f) => path.join(root, 'resources', f);
  const S = (f) => path.join(root, 'store', f);
  // أيقونات أندرويد (يستهلكها @capacitor/assets)
  await shoot(b, `<div style="width:1024px;height:1024px">${logo.replace('rx="112"', 'rx="0"')}</div>`, 1024, 1024, R('icon-only.png'));
  await shoot(b, `<div style="width:1024px;height:1024px;padding:232px">${road.replace('<svg', '<svg width="560" height="560"')}</div>`, 1024, 1024, R('icon-foreground.png'), true);
  await shoot(b, `<div style="width:1024px;height:1024px;background:${GRAD}"></div>`, 1024, 1024, R('icon-background.png'));
  const splash = (bg) => `<div style="width:2732px;height:2732px;background:${bg};display:grid;place-items:center"><div style="width:520px;height:520px">${logo}</div></div>`;
  await shoot(b, splash('#0F766E'), 2732, 2732, R('splash.png'));
  await shoot(b, splash('#0B1120'), 2732, 2732, R('splash-dark.png'));
  // المتجر
  await shoot(b, `<div style="width:512px;height:512px">${logo.replace('rx="112"', 'rx="0"')}</div>`, 512, 512, S('icon-512.png'));
  await shoot(b, `<div style="width:1024px;height:500px;background:${GRAD};display:flex;align-items:center;gap:56px;padding:0 80px;color:#fff;position:relative;overflow:hidden">
    <div style="position:absolute;left:-80px;bottom:-140px;width:420px;height:420px;border-radius:50%;background:rgba(255,255,255,.06)"></div>
    <div style="width:230px;height:230px;flex:none;filter:drop-shadow(0 20px 40px rgba(0,0,0,.3))">${logo}</div>
    <div><div style="font-size:92px;font-weight:900;line-height:1.1">درب</div>
    <div style="font-size:36px;font-weight:700;opacity:.95;margin-top:8px">طريقك لرخصة القيادة</div>
    <div style="font-size:24px;font-weight:600;opacity:.8;margin-top:14px">أسئلة الاختبار · شرح الإشارات · اختبارات تجريبية</div></div></div>`, 1024, 500, S('feature-graphic.png'));

  // لقطات الشاشة: نلتقط التطبيق ثم نضعه داخل إطار مع عنوان تسويقي
  const shots = [
    ['1', '?demo=1&premium=1', null, '401 سؤال ونسبة جاهزيتك للاختبار', 'light'],
    ['2', '?demo=1&premium=1', "__darb.startPractice('topic','signs');document.querySelectorAll('.opt')[__darb.correct()].click()", 'رفيق يشرح لك كل إجابة', 'light'],
    ['3', '?demo=1&premium=1', "__darb.startExam('standard');document.querySelectorAll('.opt')[2].click()", 'اختبارات تحاكي الاختبار الحقيقي', 'dark'],
    ['4', '?demo=1&premium=1&screen=signs', null, `دليل الإشارات المرورية مع الشرح`, 'light'],
  ];
  for (const [n, url, act, title, theme] of shots) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, colorScheme: theme });
    const p = await ctx.newPage();
    await p.goto('http://localhost:8080/' + url); await p.waitForTimeout(800);
    if (act) { await p.evaluate(act); await p.waitForTimeout(600); }
    const raw = path.join(root, 'store/.raw-' + n + '.png');
    await p.screenshot({ path: raw }); await ctx.close();
    const img = 'data:image/png;base64,' + fs.readFileSync(raw).toString('base64');
    await shoot(b, `<div style="width:1080px;height:1920px;background:${GRAD};display:flex;flex-direction:column;align-items:center;padding-top:110px;color:#fff">
      <div style="font-size:66px;font-weight:900;text-align:center;line-height:1.3;padding:0 60px">${title}</div>
      <div style="margin-top:70px;width:820px;height:1640px;border-radius:72px;background:#0B1120;padding:22px;box-shadow:0 40px 80px rgba(0,0,0,.35)">
      <img src="${img}" style="width:776px;height:1552px;border-radius:52px;display:block;object-fit:cover;object-position:top"></div></div>`, 1080, 1920, S(`screenshot-${n}.png`));
    fs.unlinkSync(raw);
  }
  await b.close();
})();
