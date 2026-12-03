// يتحقق من سلامة ملفات البيانات: معرفات فريدة، إجابات صحيحة ضمن الخيارات، إشارات موجودة.
import { QUESTIONS, SIGNS, TOPICS } from '../www/js/bank.js';
let errors = 0;
const fail = (m) => { console.error('✗', m); errors++; };
const ids = new Set();
for (const q of QUESTIONS) {
  if (ids.has(q.id)) fail(`معرّف مكرر: ${q.id}`);
  ids.add(q.id);
  if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 4) fail(`${q.id}: عدد الخيارات`);
  if (!(q.c >= 0 && q.c < q.o.length)) fail(`${q.id}: رقم الإجابة خارج النطاق`);
  if (new Set(q.o).size !== q.o.length) fail(`${q.id}: خيارات مكررة`);
  if (!q.x) fail(`${q.id}: لا يوجد شرح`);
  if (q.sign && !SIGNS.find((s) => s.id === q.sign)) fail(`${q.id}: إشارة غير موجودة ${q.sign}`);
}
const sids = new Set();
for (const s of SIGNS) { if (sids.has(s.id)) fail(`إشارة مكررة ${s.id}`); sids.add(s.id); if (!s.meaning || !s.action) fail(`${s.id}: شرح ناقص`); }
const pos = [0, 0, 0, 0]; QUESTIONS.forEach((q) => pos[q.c]++);
console.log(`الأسئلة: ${QUESTIONS.length} | الإشارات: ${SIGNS.length} | المواضيع: ${TOPICS.length}`);
for (const t of TOPICS) console.log(`  ${t.name}: ${QUESTIONS.filter((q) => q.topic === t.id).length} (مجاني ${QUESTIONS.filter((q) => q.topic === t.id && q.free).length})`);
console.log('توزيع موضع الإجابة الصحيحة:', pos.join(' / '));
if (errors) { console.error(`${errors} خطأ`); process.exit(1); }
console.log('✓ البيانات سليمة');
