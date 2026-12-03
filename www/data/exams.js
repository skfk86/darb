// قوالب الاختبار التجريبي. عدّل الأرقام لتطابق الاختبار الرسمي في بلدك.
// ملاحظة: الأرقام الرسمية تختلف بين الدول وتتغير؛ هذه القيم تقريبية للمحاكاة.
// mix: توزيع الأسئلة على المواضيع (نسب تقريبية)، والباقي عشوائي.
export const EXAM_PRESETS = [
  { id: 'quick',    name: 'اختبار سريع',  questions: 20, minutes: 20, passPct: 75, free: true,
    desc: 'تسخين قصير لقياس مستواك' },
  { id: 'standard', name: 'محاكاة الاختبار النظري', questions: 30, minutes: 30, passPct: 80, free: false,
    desc: 'الأقرب لشكل الاختبار النظري الشائع في الدول العربية' },
  { id: 'hard',     name: 'اختبار مكثف', questions: 40, minutes: 35, passPct: 85, free: false,
    desc: 'وقت أضيق ونسبة نجاح أعلى — إن نجحت هنا فأنت جاهز' },
];

export const EXAM_MIX = { signs: 0.4, priority: 0.12, rules: 0.12, speed: 0.1, safety: 0.1, car: 0.06, emergency: 0.05, law: 0.05 };

// عدد الاختبارات المجانية في اليوم
export const FREE_EXAMS_PER_DAY = 1;
