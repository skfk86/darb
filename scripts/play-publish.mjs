// نشر «درب» على Google Play عبر Android Publisher API.
// الاستخدام:
//   node scripts/play-publish.mjs listing              صفحة المتجر (نصوص + صور)
//   node scripts/play-publish.mjs bundle <aab> <track> رفع AAB إلى مسار (internal | alpha | beta | production)
//   node scripts/play-publish.mjs products             إنشاء/تحديث منتجات الشراء والاشتراك وأسعارها
// المتغيرات: PLAY_SERVICE_ACCOUNT_JSON (نص JSON لحساب الخدمة)، PACKAGE_NAME، SUPPORT_EMAIL (اختياري)،
//            RELEASE_STATUS (completed | draft)، DRY_RUN=1 لطباعة الطلبات دون إرسال.
import fs from 'node:fs';
import path from 'node:path';
import { GoogleAuth } from 'google-auth-library';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PKG = process.env.PACKAGE_NAME || 'com.darb.app';
const DRY = process.env.DRY_RUN === '1';
const API = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PKG}`;
const UPLOAD = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${PKG}`;

let client;
async function http(method, url, { json, body, contentType, ok404 = false } = {}) {
  if (DRY) { console.log('[dry-run]', method, url.replace(/^https:\/\/[^/]+/, ''), json ? JSON.stringify(json).slice(0, 300) : ''); return {}; }
  if (!client) {
    const raw = process.env.PLAY_SERVICE_ACCOUNT_JSON;
    if (!raw) throw new Error('السر PLAY_SERVICE_ACCOUNT_JSON غير موجود');
    client = await new GoogleAuth({ credentials: JSON.parse(raw), scopes: ['https://www.googleapis.com/auth/androidpublisher'] }).getClient();
  }
  const headers = {};
  let data = body;
  if (json) { headers['Content-Type'] = 'application/json'; data = JSON.stringify(json); }
  if (contentType) headers['Content-Type'] = contentType;
  try {
    const res = await client.request({ method, url, headers, data, responseType: 'json' });
    return res.data;
  } catch (e) {
    const status = e.response?.status;
    if (ok404 && status === 404) return null;
    const msg = e.response?.data?.error?.message || e.message;
    const err = new Error(`${method} ${url.split('/applications/')[1] || url} → ${status}: ${msg}`);
    err.status = status;
    throw err;
  }
}

// ── التعديلات (edits) ──
async function withEdit(fn) {
  const edit = await http('POST', `${API}/edits`, { json: {} });
  const id = edit.id || 'DRY';
  await fn(`${API}/edits/${id}`, `${UPLOAD}/edits/${id}`);
  await http('POST', `${API}/edits/${id}:commit`);
  console.log('✓ تم اعتماد التعديلات');
}

async function listing() {
  const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'store/listing.json'), 'utf8'));
  await withEdit(async (E, U) => {
    const details = { defaultLanguage: L.language };
    if (process.env.SUPPORT_EMAIL) details.contactEmail = process.env.SUPPORT_EMAIL;
    await http('PATCH', `${E}/details`, { json: details });
    await http('PUT', `${E}/listings/${L.language}`, { json: L });
    console.log('✓ نصوص صفحة المتجر');
    const img = (type, file) => http('POST', `${U}/listings/${L.language}/${type}?uploadType=media`, { body: fs.readFileSync(path.join(ROOT, 'store', file)), contentType: 'image/png' });
    for (const type of ['icon', 'featureGraphic', 'phoneScreenshots']) await http('DELETE', `${E}/listings/${L.language}/${type}`);
    await img('icon', 'icon-512.png');
    await img('featureGraphic', 'feature-graphic.png');
    for (const f of fs.readdirSync(path.join(ROOT, 'store')).filter((f) => /^screenshot-\d+\.png$/.test(f)).sort()) await img('phoneScreenshots', f);
    console.log('✓ الأيقونة والصورة المميزة ولقطات الشاشة');
  });
}

async function bundle(file, track = 'internal') {
  if (!file || (!DRY && !fs.existsSync(file))) throw new Error('ملف AAB غير موجود: ' + file);
  const status = process.env.RELEASE_STATUS || 'completed';
  const notes = process.env.RELEASE_NOTES || 'تحسينات وإصلاحات.';
  await withEdit(async (E, U) => {
    const up = await http('POST', `${U}/bundles?uploadType=media`, { body: DRY ? '' : fs.readFileSync(file), contentType: 'application/octet-stream' });
    const versionCode = String(up.versionCode ?? 'DRY');
    console.log('✓ رُفع AAB، versionCode =', versionCode);
    await http('PUT', `${E}/tracks/${track}`, { json: { track, releases: [{ versionCodes: [versionCode], status, releaseNotes: [{ language: 'ar', text: notes }] }] } });
    console.log(`✓ أُضيف إلى مسار ${track} (${status})`);
  });
}

// ── المنتجات والأسعار ──
const money = (usd) => ({ currencyCode: 'USD', units: String(Math.floor(usd)), nanos: Math.round((usd % 1) * 1e9) });
const toMicros = (m) => String(BigInt(m.units || 0) * 1000000n + BigInt(Math.round((m.nanos || 0) / 1000)));

async function convert(usd) {
  if (DRY) return { regions: { SA: { price: { currencyCode: 'SAR', units: '18', nanos: 990000000 } } }, other: { usdPrice: money(usd), eurPrice: { currencyCode: 'EUR', units: '4', nanos: 0 } } };
  const r = await http('POST', `${API}/pricing:convertRegionPrices`, { json: { price: money(usd) } });
  return { regions: r.convertedRegionPrices || {}, other: r.convertedOtherRegionsPrice };
}

// أسعار كل منطقة: السعر الكامل، والمخفّض للمناطق المختارة
async function regionPrices(cfg, low) {
  const full = await convert(cfg.priceUsd);
  const cheap = await convert(cfg.lowPriceUsd);
  const out = {};
  for (const [code, v] of Object.entries(full.regions)) out[code] = (low.includes(code) && cheap.regions[code] ? cheap.regions[code] : v).price;
  return { prices: out, other: full.other };
}

async function products() {
  const P = JSON.parse(fs.readFileSync(path.join(ROOT, 'store/products.json'), 'utf8'));
  const low = P.lowPriceRegions;

  // 1) الشراء لمرة واحدة
  const lt = P.lifetime;
  const { prices: ltPrices } = await regionPrices(lt, low);
  const iap = {
    packageName: PKG, sku: lt.sku, status: 'active', purchaseType: 'managedUser',
    defaultPrice: { priceMicros: toMicros(money(lt.priceUsd)), currency: 'USD' },
    prices: Object.fromEntries(Object.entries(ltPrices).map(([c, m]) => [c, { priceMicros: toMicros(m), currency: m.currencyCode }])),
    listings: { [P.language]: { title: lt.title, description: lt.description } },
    defaultLanguage: P.language,
  };
  const existsIap = await http('GET', `${API}/inappproducts/${lt.sku}`, { ok404: true });
  if (existsIap) await http('PUT', `${API}/inappproducts/${lt.sku}?autoConvertMissingPrices=true`, { json: iap });
  else await http('POST', `${API}/inappproducts?autoConvertMissingPrices=true`, { json: iap });
  console.log(`✓ ${lt.sku}: ${existsIap ? 'حُدّث' : 'أُنشئ'} (${Object.keys(ltPrices).length} منطقة)`);

  // 2) الاشتراك + الخطة الأساسية
  const sb = P.subscription;
  const { prices: sbPrices, other } = await regionPrices(sb, low);
  const regionalConfigs = Object.entries(sbPrices).map(([regionCode, price]) => ({ regionCode, newSubscriberAvailability: true, price }));
  const sub = {
    packageName: PKG, productId: sb.productId,
    listings: [{ languageCode: P.language, title: sb.title, description: sb.description }],
    basePlans: [{
      basePlanId: sb.basePlanId,
      autoRenewingBasePlanType: { billingPeriodDuration: 'P1M', resubscribeState: 'RESUBSCRIBE_STATE_ACTIVE' },
      regionalConfigs,
      otherRegionsConfig: other ? { usdPrice: other.usdPrice, eurPrice: other.eurPrice, newSubscriberAvailability: true } : undefined,
    }],
  };
  const V = 'regionsVersion.version=2022/02';
  const existsSub = await http('GET', `${API}/subscriptions/${sb.productId}`, { ok404: true });
  if (existsSub) await http('PATCH', `${API}/subscriptions/${sb.productId}?updateMask=listings,basePlans&${V}`, { json: sub });
  else await http('POST', `${API}/subscriptions?productId=${sb.productId}&${V}`, { json: sub });
  await http('POST', `${API}/subscriptions/${sb.productId}/basePlans/${sb.basePlanId}:activate`, { json: {} }).catch((e) => console.log('ℹ️', e.message));
  console.log(`✓ ${sb.productId}/${sb.basePlanId}: ${existsSub ? 'حُدّث' : 'أُنشئ'} وفُعّل`);

  // 3) عرض التجربة المجانية للمشتركين الجدد
  if (sb.trialOfferId) {
    const base = `${API}/subscriptions/${sb.productId}/basePlans/${sb.basePlanId}/offers`;
    const existsOffer = await http('GET', `${base}/${sb.trialOfferId}`, { ok404: true });
    if (!existsOffer) {
      await http('POST', `${base}?offerId=${sb.trialOfferId}&${V}`, { json: {
        packageName: PKG, productId: sb.productId, basePlanId: sb.basePlanId, offerId: sb.trialOfferId,
        phases: [{ recurrenceCount: 1, duration: `P${sb.trialDays}D`, regionalConfigs: regionalConfigs.map((r) => ({ regionCode: r.regionCode, free: {} })), otherRegionsConfig: { free: {} } }],
        targeting: { acquisitionRule: { scope: { thisSubscription: {} } } },
        regionalConfigs: regionalConfigs.map((r) => ({ regionCode: r.regionCode, newSubscriberAvailability: true })),
        otherRegionsConfig: { otherRegionsNewSubscriberAvailability: true },
      } });
      await http('POST', `${base}/${sb.trialOfferId}:activate`, { json: {} });
      console.log(`✓ عرض التجربة ${sb.trialDays} أيام أُنشئ وفُعّل`);
    } else console.log('ℹ️ عرض التجربة موجود مسبقاً');
  }
}

const [cmd, ...args] = process.argv.slice(2);
const run = { listing, bundle: () => bundle(...args), products }[cmd];
if (!run) { console.error('الأوامر: listing | bundle <aab> <track> | products'); process.exit(2); }
run().catch((e) => {
  console.error('✗', e.message);
  if (e.status === 404 && /applications/.test(e.message)) console.error('تأكد أن التطبيق مُنشأ في Play Console وأنك رفعت أول AAB يدوياً، وأن حساب الخدمة مدعو للتطبيق.');
  if (e.status === 403) console.error('حساب الخدمة لا يملك الصلاحيات: Users and permissions ← دعوة بريد حساب الخدمة مع صلاحيات الإصدار وإدارة صفحة المتجر والمنتجات.');
  process.exit(1);
});
