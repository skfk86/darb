// المواضيع: كل موضوع له ملف أسئلة في data/questions/<id>.js
// freeCount: عدد الأسئلة المتاحة مجاناً من هذا الموضوع
export const TOPICS = [
  { id: 'signs',     name: 'الإشارات والعلامات', icon: 'sign',     color: '#E11D48', freeCount: 20, desc: 'التحذيرية والمنع والإلزام والضوئية والأرضية' },
  { id: 'priority',  name: 'الأولوية والتقاطعات', icon: 'cross',   color: '#7C3AED', freeCount: 6,  desc: 'من يمر أولاً؟ الدوّارات والتقاطعات والمشاة' },
  { id: 'rules',     name: 'قواعد السير',         icon: 'road',    color: '#2563EB', freeCount: 6,  desc: 'المسارات والتجاوز والانعطاف والوقوف' },
  { id: 'speed',     name: 'السرعة ومسافة الأمان', icon: 'gauge',  color: '#EA580C', freeCount: 6,  desc: 'حدود السرعة ومسافة التوقف وقاعدة الثانيتين' },
  { id: 'safety',    name: 'القيادة الآمنة',       icon: 'shield', color: '#059669', freeCount: 6,  desc: 'الليل والمطر والغبار والتعب والتشتت' },
  { id: 'car',       name: 'السيارة والصيانة',     icon: 'car',    color: '#0891B2', freeCount: 6,  desc: 'لوحة العدادات والإطارات والفرامل والفحص اليومي' },
  { id: 'emergency', name: 'الحوادث والطوارئ',     icon: 'medkit', color: '#DC2626', freeCount: 6,  desc: 'التصرف عند الحادث والإسعاف الأولي والأعطال' },
  { id: 'law',       name: 'الأنظمة والسلوك',      icon: 'id',     color: '#475569', freeCount: 6,  desc: 'الوثائق والمخالفات وحزام الأمان والأطفال' },
];
