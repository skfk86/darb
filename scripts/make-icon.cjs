// يولّد أيقونة التطبيق: «رفيق» على خلفية كهرمانية دافئة مع طريق.
// التشغيل: NODE_PATH=$(npm root -g) node scripts/make-icon.cjs (لا يحتاج خادماً)
const { chromium } = require('playwright');
const path = require('path');
const root = path.resolve(__dirname, '..');
const BG = `<svg viewBox="0 0 1024 1024" width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCD34D"/><stop offset=".55" stop-color="#FBBF24"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>
  <radialGradient id="h" cx=".3" cy=".2" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <rect width="1024" height="1024" fill="url(#g)"/><rect width="1024" height="1024" fill="url(#h)"/>
  <path d="M300 1024 L450 640 H574 L724 1024Z" fill="#0F766E" opacity=".9"/>
  <path d="M512 660v40M512 760v60M512 880v90" stroke="#fff" stroke-width="18" stroke-linecap="round"/>
</svg>`;
async function shoot(b, html, size, out, transparent) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  const { mascot } = await import(path.join(root, 'www/js/mascot.js'));
  await p.setContent(`<!doctype html><html><body style="margin:0;${transparent ? 'background:transparent' : ''}">${html.replace('%M%', mascot('happy', 600, { anim: false }))}</body></html>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: out, omitBackground: transparent });
  await p.close(); console.log('✓', path.relative(root, out));
}
const S = (k) => `transform:scale(${k / 1024});transform-origin:0 0`;
const full = (k) => `<div style="position:relative;width:1024px;height:1024px;${S(k)}">${BG}<div style="position:absolute;left:212px;top:150px;filter:drop-shadow(0 24px 30px rgba(120,53,15,.35))">%M%</div></div>`;
(async () => {
  const b = await chromium.launch();
  const R = (f) => path.join(root, 'resources', f);
  await shoot(b, full(1024), 1024, R('icon-only.png'));
  await shoot(b, full(512), 512, path.join(root, 'store/icon-512.png'));
  await shoot(b, `<div style="width:1024px;height:1024px">${BG}</div>`, 1024, R('icon-background.png'));
  // المقدّمة: داخل المنطقة الآمنة (66%) للأيقونة التكيّفية
  await shoot(b, `<div style="position:relative;width:1024px;height:1024px"><div style="position:absolute;left:262px;top:250px;transform:scale(.83);transform-origin:0 0;filter:drop-shadow(0 20px 24px rgba(120,53,15,.35))">%M%</div></div>`, 1024, R('icon-foreground.png'), true);
  await b.close();
})();
