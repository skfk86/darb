// Google Play Billing عبر @capgo/native-purchases.
// في المتصفح (للتطوير فقط) يعمل وضع تجريبي يفتح النسخة الكاملة محلياً.
import { call, hasPlugin, isNative } from './native.js';
import { PRODUCTS } from '../data/products.js';
import { state, save } from './store.js';

const P = 'NativePurchases';
export const available = () => hasPlugin(P);
export const prices = { lifetime: null, monthly: null };

export async function init() {
  if (!available()) return;
  try {
    const { isBillingSupported } = await call(P, 'isBillingSupported');
    if (!isBillingSupported) return;
    const [a, b] = await Promise.allSettled([
      call(P, 'getProducts', { productIdentifiers: [PRODUCTS.lifetime.id], productType: 'inapp' }),
      call(P, 'getProducts', { productIdentifiers: [PRODUCTS.monthly.id], productType: 'subs' }),
    ]);
    if (a.status === 'fulfilled') prices.lifetime = a.value.products?.[0]?.priceString || null;
    if (b.status === 'fulfilled') prices.monthly = b.value.products?.[0]?.priceString || null;
    await refresh();
  } catch (e) { console.warn('billing init', e); }
}

// يتحقق من المشتريات الحالية في Google Play ويحدّث الحالة
export async function refresh() {
  if (!available()) return state.premium.active;
  try {
    const { purchases = [] } = await call(P, 'getPurchases', {});
    const ids = [PRODUCTS.lifetime.id, PRODUCTS.monthly.id];
    const owned = purchases.find((p) => ids.includes(p.productIdentifier) && (p.purchaseState === undefined || String(p.purchaseState) === '1' || p.purchaseState === 'PURCHASED'));
    state.premium = { active: !!owned, source: owned ? owned.productIdentifier : null, checkedAt: Date.now() };
    save();
  } catch (e) {
    // دون اتصال: نُبقي آخر حالة معروفة لمدة 14 يوماً ثم نطلب التحقق
    if (Date.now() - state.premium.checkedAt > 14 * 864e5 && state.premium.source === PRODUCTS.monthly.id) {
      state.premium.active = false; save();
    }
  }
  return state.premium.active;
}

export async function buy(kind) {
  const p = PRODUCTS[kind];
  if (!available()) {
    if (isNative()) throw new Error('الدفع غير متاح على هذا الجهاز');
    // وضع المتصفح التجريبي
    state.premium = { active: true, source: 'dev-' + p.id, checkedAt: Date.now() };
    save();
    return true;
  }
  const opts = { productIdentifier: p.id, productType: p.type, quantity: 1 };
  if (p.type === 'subs') opts.planIdentifier = p.plan;
  await call(P, 'purchaseProduct', opts);
  await refresh();
  if (!state.premium.active) { state.premium = { active: true, source: p.id, checkedAt: Date.now() }; save(); }
  return true;
}

export async function restore() {
  if (!available()) return state.premium.active;
  try { await call(P, 'restorePurchases'); } catch { /* not required on Android */ }
  return refresh();
}

export const isPremium = () => !!state.premium.active;
