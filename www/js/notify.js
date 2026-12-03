// التذكير اليومي عبر @capacitor/local-notifications
import { call, hasPlugin } from './native.js';

const LN = 'LocalNotifications';
const ID = 1001;
const MESSAGES = [
  'عشرة أسئلة اليوم تقرّبك من الرخصة 🚗',
  'سلسلتك تنتظرك! راجع أخطاءك في دقيقتين',
  'نسبة جاهزيتك ترتفع مع كل تدريب — هيا نكمل',
  'إشارة جديدة كل يوم = اختبار أسهل',
];

export const available = () => hasPlugin(LN);

export async function enable(hour, minute) {
  if (!available()) return { ok: false, reason: 'web' };
  let perm = await call(LN, 'checkPermissions');
  if (perm.display !== 'granted') perm = await call(LN, 'requestPermissions');
  if (perm.display !== 'granted') return { ok: false, reason: 'denied' };
  await call(LN, 'createChannel', { id: 'daily', name: 'التذكير اليومي', importance: 3, description: 'تذكير يومي بالتدريب' }).catch(() => {});
  await disable();
  await call(LN, 'schedule', {
    notifications: [{
      id: ID, channelId: 'daily', title: 'درب',
      body: MESSAGES[Math.floor(Math.random() * MESSAGES.length)],
      schedule: { on: { hour, minute }, allowWhileIdle: true },
      smallIcon: 'ic_stat_darb',
    }],
  });
  return { ok: true };
}

export async function disable() {
  if (!available()) return;
  await call(LN, 'cancel', { notifications: [{ id: ID }] }).catch(() => {});
}
