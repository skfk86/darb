// ═══════════════════════════════════════════════════════════
// الإشارات المرورية — بيانات فقط (الرسم في js/sign-render.js)
// لإضافة إشارة: أضف كائناً بالحقول التالية:
//   id      معرّف فريد
//   cat     warning | regulatory | mandatory | guide | lights | markings
//   shape   tri | yield | octagon | circle-red | circle-blue | no-park | diamond
//           rect-blue | rect-green | light | road
//   glyph   اسم رمز من GLYPHS في sign-render.js (أو text لعرض نص)
//   name    اسم الإشارة
//   meaning ماذا تعني باختصار
//   action  ما المطلوب من السائق
//   free    true إذا كانت متاحة في النسخة المجانية
// ═══════════════════════════════════════════════════════════

export const SIGN_CATEGORIES = [
  { id: 'warning',    name: 'إشارات تحذيرية', desc: 'مثلث بحافة حمراء — تنبّهك لخطر قادم', color: '#E11D48' },
  { id: 'regulatory', name: 'إشارات المنع والتنظيم', desc: 'دائرة بحافة حمراء — تمنع فعلاً أو تقيّده', color: '#DC2626' },
  { id: 'mandatory',  name: 'إشارات الإلزام', desc: 'دائرة زرقاء — تُلزمك بفعل محدد', color: '#2563EB' },
  { id: 'guide',      name: 'إشارات إرشادية', desc: 'مستطيلات زرقاء أو خضراء — معلومات وخدمات', color: '#0891B2' },
  { id: 'lights',     name: 'الإشارات الضوئية', desc: 'ألوان الإشارة الضوئية ومعانيها', color: '#16A34A' },
  { id: 'markings',   name: 'العلامات الأرضية', desc: 'الخطوط والعلامات المرسومة على الطريق', color: '#64748B' },
];

export const SIGNS = [
  // ── تحذيرية ──
  { id: 'w-danger', cat: 'warning', shape: 'tri', glyph: 'exclaim', free: true,
    name: 'خطر عام', meaning: 'يوجد خطر غير محدد أمامك.', action: 'خفّف السرعة وانتبه لما سيظهر أمامك وكن مستعداً للتوقف.' },
  { id: 'w-curve-right', cat: 'warning', shape: 'tri', glyph: 'curveR', free: true,
    name: 'منعطف خطر إلى اليمين', meaning: 'الطريق ينعطف بحدة نحو اليمين.', action: 'خفّف السرعة قبل المنعطف لا داخله، والتزم بمسارك ولا تتجاوز.' },
  { id: 'w-curve-left', cat: 'warning', shape: 'tri', glyph: 'curveL', free: true,
    name: 'منعطف خطر إلى اليسار', meaning: 'الطريق ينعطف بحدة نحو اليسار.', action: 'خفّف السرعة قبل المنعطف وابقَ في يمين مسارك.' },
  { id: 'w-double-curve', cat: 'warning', shape: 'tri', glyph: 'zigzag', free: true,
    name: 'منعطفات متتالية', meaning: 'سلسلة منعطفات، أولها في الاتجاه المرسوم.', action: 'سرعة منخفضة وثابتة، ويُمنع التجاوز عملياً لانعدام الرؤية.' },
  { id: 'w-crossroad', cat: 'warning', shape: 'tri', glyph: 'cross', free: true,
    name: 'تقاطع طرق', meaning: 'يقترب تقاطع مع طريق آخر.', action: 'خفّف السرعة، وراقب المركبات من الجانبين، وطبّق قواعد الأولوية.' },
  { id: 'w-side-road', cat: 'warning', shape: 'tri', glyph: 'sideRoad', free: false,
    name: 'تقاطع مع طريق جانبي', meaning: 'طريق فرعي يتصل بطريقك من الجانب.', action: 'توقّع خروج مركبات من الطريق الجانبي وكن مستعداً.' },
  { id: 'w-roundabout', cat: 'warning', shape: 'tri', glyph: 'roundabout', free: false,
    name: 'دوّار أمامك', meaning: 'يقترب دوّار (ميدان).', action: 'خفّف السرعة واستعد لإعطاء الأولوية لمن بداخل الدوّار.' },
  { id: 'w-narrow', cat: 'warning', shape: 'tri', glyph: 'narrow', free: false,
    name: 'الطريق يضيق', meaning: 'عرض الطريق يقل من الجانبين.', action: 'خفّف السرعة وانتبه للمركبات المقابلة ولا تتجاوز.' },
  { id: 'w-bump', cat: 'warning', shape: 'tri', glyph: 'bump', free: true,
    name: 'مطب صناعي', meaning: 'يوجد مطب أو ارتفاع في سطح الطريق.', action: 'خفّف السرعة كثيراً قبل المطب لتجنّب فقدان السيطرة وإتلاف السيارة.' },
  { id: 'w-slippery', cat: 'warning', shape: 'tri', glyph: 'slippery', free: false,
    name: 'طريق زلق', meaning: 'سطح الطريق قد يكون زلقاً (مطر، زيت، رمل).', action: 'خفّف السرعة، وتجنّب الفرملة أو الانعطاف المفاجئ، وزِد مسافة الأمان.' },
  { id: 'w-pedestrian', cat: 'warning', shape: 'tri', glyph: 'walker', free: true,
    name: 'عبور مشاة', meaning: 'يقترب ممر عبور للمشاة.', action: 'خفّف السرعة واستعد للتوقف التام إذا كان هناك مشاة يعبرون.' },
  { id: 'w-children', cat: 'warning', shape: 'tri', glyph: 'children', free: true,
    name: 'انتبه أطفال / مدرسة', meaning: 'منطقة يكثر فيها الأطفال، غالباً قرب مدرسة.', action: 'سرعة منخفضة جداً وانتباه كامل؛ الأطفال قد يركضون فجأة.' },
  { id: 'w-animals', cat: 'warning', shape: 'tri', glyph: 'camel', free: false,
    name: 'احذر الحيوانات (جِمال)', meaning: 'احتمال عبور حيوانات للطريق، وتشيع على الطرق الصحراوية والريفية.', action: 'خفّف السرعة خصوصاً ليلاً، ولا تستخدم البوق بإفراط، وتوقّف إن لزم.' },
  { id: 'w-signals', cat: 'warning', shape: 'tri', glyph: 'trafficLight', free: false,
    name: 'إشارات ضوئية أمامك', meaning: 'تقاطع تنظّمه إشارة ضوئية.', action: 'استعد للتوقف إذا تغيّرت الإشارة.' },
  { id: 'w-roadworks', cat: 'warning', shape: 'tri', glyph: 'works', free: false,
    name: 'أعمال على الطريق', meaning: 'أعمال صيانة أو إنشاء وعمّال على الطريق.', action: 'خفّف السرعة، واتبع التحويلات، وانتبه للعمال والمعدات.' },
  { id: 'w-two-way', cat: 'warning', shape: 'tri', glyph: 'twoWay', free: false,
    name: 'حركة في الاتجاهين', meaning: 'تبدأ حركة مرور في الاتجاهين بعد طريق باتجاه واحد.', action: 'التزم بيمين الطريق وتوقّع مركبات قادمة من الأمام.' },
  { id: 'w-steep-down', cat: 'warning', shape: 'tri', glyph: 'slopeDown', free: false,
    name: 'منحدر خطر', meaning: 'نزول حاد في الطريق.', action: 'استخدم ناقل حركة منخفضاً (فرملة المحرك) ولا تعتمد على الفرامل وحدها.' },
  { id: 'w-rocks', cat: 'warning', shape: 'tri', glyph: 'rocks', free: false,
    name: 'تساقط صخور', meaning: 'احتمال سقوط صخور من الجبل على الطريق.', action: 'انتبه للطريق أمامك ولا تتوقف في هذه المنطقة.' },
  { id: 'w-train', cat: 'warning', shape: 'tri', glyph: 'train', free: false,
    name: 'تقاطع سكة حديد بدون حواجز', meaning: 'الطريق يعبر سكة حديد لا يوجد عندها حاجز.', action: 'خفّف السرعة، وانظر يميناً ويساراً، ولا تعبر إذا اقترب قطار.' },
  { id: 'w-sand', cat: 'warning', shape: 'tri', glyph: 'sand', free: false,
    name: 'رمال على الطريق', meaning: 'رمال متحركة أو زحف رمال قد يغطي الطريق.', action: 'خفّف السرعة وتجنّب الفرملة القوية، وأشعل الأنوار عند ضعف الرؤية.' },

  // ── منع وتنظيم ──
  { id: 'r-stop', cat: 'regulatory', shape: 'octagon', glyph: 'text', text: 'قف', free: true,
    name: 'قف (STOP)', meaning: 'توقف تام إلزامي.', action: 'توقف تماماً عند خط التوقف، ثم انطلق فقط عندما يكون الطريق خالياً.' },
  { id: 'r-yield', cat: 'regulatory', shape: 'yield', glyph: 'none', free: true,
    name: 'أعطِ الأولوية', meaning: 'الأولوية للطريق الذي ستدخله.', action: 'خفّف السرعة وتوقف إذا لزم، ولا تدخل إلا إذا كان الطريق خالياً.' },
  { id: 'r-no-entry', cat: 'regulatory', shape: 'no-entry', glyph: 'none', free: true,
    name: 'ممنوع الدخول', meaning: 'يُمنع دخول جميع المركبات من هذا الاتجاه.', action: 'لا تدخل؛ غالباً هو طريق باتجاه واحد عكس اتجاهك.' },
  { id: 'r-no-left', cat: 'regulatory', shape: 'circle-red', glyph: 'turnL', slash: true, free: true,
    name: 'ممنوع الانعطاف يساراً', meaning: 'يُمنع الانعطاف إلى اليسار.', action: 'تابع مستقيماً أو يميناً حسب المسموح.' },
  { id: 'r-no-right', cat: 'regulatory', shape: 'circle-red', glyph: 'turnR', slash: true, free: false,
    name: 'ممنوع الانعطاف يميناً', meaning: 'يُمنع الانعطاف إلى اليمين.', action: 'تابع مستقيماً أو يساراً حسب المسموح.' },
  { id: 'r-no-uturn', cat: 'regulatory', shape: 'circle-red', glyph: 'uturn', slash: true, free: true,
    name: 'ممنوع الدوران للخلف', meaning: 'يُمنع الالتفاف (U-turn).', action: 'ابحث عن مكان مسموح فيه الدوران.' },
  { id: 'r-no-overtake', cat: 'regulatory', shape: 'circle-red', glyph: 'twoCars', free: true,
    name: 'ممنوع التجاوز', meaning: 'يُمنع تجاوز المركبات الآلية.', action: 'ابقَ خلف المركبة التي أمامك حتى نهاية المنع.' },
  { id: 'r-speed-60', cat: 'regulatory', shape: 'circle-red', glyph: 'text', text: '60', free: true,
    name: 'الحد الأقصى للسرعة 60', meaning: 'لا يجوز تجاوز 60 كم/س.', action: 'التزم بالسرعة أو أقل منها حسب الظروف.' },
  { id: 'r-speed-120', cat: 'regulatory', shape: 'circle-red', glyph: 'text', text: '120', free: false,
    name: 'الحد الأقصى للسرعة 120', meaning: 'لا يجوز تجاوز 120 كم/س (غالباً على الطرق السريعة).', action: 'الحد الأقصى ليس هدفاً؛ خفّف في المطر والغبار والزحام.' },
  { id: 'r-no-parking', cat: 'regulatory', shape: 'no-park', glyph: 'none', free: true,
    name: 'ممنوع الوقوف', meaning: 'يُمنع ركن السيارة، ويُسمح بالتوقف القصير لإنزال راكب.', action: 'لا تترك سيارتك متوقفة هنا.' },
  { id: 'r-no-stopping', cat: 'regulatory', shape: 'no-park', glyph: 'none', cross: true, free: false,
    name: 'ممنوع التوقف والوقوف', meaning: 'يُمنع التوقف نهائياً ولو لثوانٍ.', action: 'لا تتوقف إلا اضطرارياً بسبب المرور.' },
  { id: 'r-no-horn', cat: 'regulatory', shape: 'circle-red', glyph: 'horn', slash: true, free: false,
    name: 'ممنوع استعمال البوق', meaning: 'يُمنع استخدام المنبّه (غالباً قرب المستشفيات والمدارس).', action: 'لا تستخدم البوق إلا لتفادي خطر وشيك.' },
  { id: 'r-no-trucks', cat: 'regulatory', shape: 'circle-red', glyph: 'truck', free: false,
    name: 'ممنوع دخول الشاحنات', meaning: 'يُمنع مرور الشاحنات.', action: 'على سائقي الشاحنات اتخاذ طريق آخر.' },
  { id: 'r-no-pedestrians', cat: 'regulatory', shape: 'circle-red', glyph: 'walker', free: false,
    name: 'ممنوع مرور المشاة', meaning: 'يُمنع عبور المشاة أو سيرهم هنا.', action: 'للمشاة: استخدموا ممراً أو جسراً آخر.' },
  { id: 'r-end', cat: 'regulatory', shape: 'end', glyph: 'none', free: false,
    name: 'نهاية جميع القيود', meaning: 'تنتهي القيود المفروضة سابقاً (سرعة، تجاوز...).', action: 'تعود القواعد العامة للطريق؛ والحد العام للسرعة ما زال سارياً.' },

  // ── إلزام ──
  { id: 'm-ahead', cat: 'mandatory', shape: 'circle-blue', glyph: 'arrowUp', free: true,
    name: 'السير إلى الأمام إلزامي', meaning: 'يجب السير مستقيماً فقط.', action: 'لا تنعطف يميناً ولا يساراً.' },
  { id: 'm-right', cat: 'mandatory', shape: 'circle-blue', glyph: 'turnR', free: false,
    name: 'الانعطاف يميناً إلزامي', meaning: 'يجب الانعطاف إلى اليمين.', action: 'استعد مبكراً بالمسار الأيمن والإشارة الجانبية.' },
  { id: 'm-keep-right', cat: 'mandatory', shape: 'circle-blue', glyph: 'keepRight', free: true,
    name: 'الزم اليمين', meaning: 'مرّ من يمين العائق أو الجزيرة.', action: 'ابقَ على يمين الإشارة.' },
  { id: 'm-roundabout', cat: 'mandatory', shape: 'circle-blue', glyph: 'roundabout', free: false,
    name: 'دوّار إلزامي', meaning: 'اتجاه السير الإلزامي حول الدوّار.', action: 'ادخل الدوّار واتبع اتجاه الأسهم (عكس عقارب الساعة).' },
  { id: 'm-min-speed', cat: 'mandatory', shape: 'circle-blue', glyph: 'text', text: '40', free: false,
    name: 'الحد الأدنى للسرعة 40', meaning: 'يجب ألا تقل سرعتك عن 40 كم/س إلا لظرف طارئ.', action: 'القيادة البطيئة جداً هنا تعرقل المرور وتسبب حوادث.' },
  { id: 'p-priority', cat: 'mandatory', shape: 'diamond', glyph: 'none', free: false,
    name: 'طريق ذو أولوية', meaning: 'أنت على طريق له الأولوية عند التقاطعات القادمة.', action: 'لك الأولوية، لكن ابقَ منتبهاً لمن قد يخالف.' },

  // ── إرشادية ──
  { id: 'g-parking', cat: 'guide', shape: 'rect-blue', glyph: 'text', text: 'P', free: true,
    name: 'موقف سيارات', meaning: 'مكان مخصص لوقوف السيارات.', action: 'يمكنك ركن سيارتك هنا وفق التعليمات.' },
  { id: 'g-hospital', cat: 'guide', shape: 'rect-blue', glyph: 'text', text: 'H', free: true,
    name: 'مستشفى', meaning: 'يوجد مستشفى قريب.', action: 'التزم بالهدوء وأفسح الطريق لسيارات الإسعاف.' },
  { id: 'g-one-way', cat: 'guide', shape: 'rect-blue', glyph: 'arrowUp', free: true,
    name: 'طريق باتجاه واحد', meaning: 'السير في اتجاه السهم فقط.', action: 'لا تسِر عكس السهم.' },
  { id: 'g-dead-end', cat: 'guide', shape: 'rect-blue', glyph: 'deadEnd', free: false,
    name: 'طريق مسدود', meaning: 'الطريق لا منفذ له.', action: 'لا تدخله إلا إذا كانت وجهتك فيه.' },
  { id: 'g-crossing', cat: 'guide', shape: 'rect-blue', glyph: 'walkerTri', free: false,
    name: 'ممر مشاة', meaning: 'هذا هو مكان عبور المشاة.', action: 'أعطِ الأولوية للمشاة على الممر.' },
  { id: 'g-highway', cat: 'guide', shape: 'rect-green', glyph: 'highway', free: false,
    name: 'بداية طريق سريع', meaning: 'تبدأ هنا قواعد الطريق السريع.', action: 'ممنوع التوقف والدوران والسير البطيء، والزم المسار الأيمن إلا عند التجاوز.' },
  { id: 'g-fuel', cat: 'guide', shape: 'rect-blue', glyph: 'fuel', free: false,
    name: 'محطة وقود', meaning: 'محطة وقود قريبة.', action: 'خطط لتعبئة الوقود قبل الرحلات الطويلة.' },

  // ── ضوئية ──
  { id: 'l-red', cat: 'lights', shape: 'light', glyph: 'red', free: true,
    name: 'الضوء الأحمر', meaning: 'قف.', action: 'توقف تماماً قبل خط التوقف وانتظر الأخضر.' },
  { id: 'l-yellow', cat: 'lights', shape: 'light', glyph: 'yellow', free: true,
    name: 'الضوء الأصفر (الثابت)', meaning: 'استعد للتوقف؛ الإشارة ستصبح حمراء.', action: 'توقف إن أمكن بأمان، ولا تسرع لتلحق بالإشارة.' },
  { id: 'l-green', cat: 'lights', shape: 'light', glyph: 'green', free: true,
    name: 'الضوء الأخضر', meaning: 'يُسمح بالمرور إذا كان الطريق خالياً.', action: 'انطلق بعد التأكد من خلو التقاطع وإعطاء الأولوية للمشاة.' },
  { id: 'l-flash-yellow', cat: 'lights', shape: 'light', glyph: 'flashYellow', free: false,
    name: 'الأصفر الوامض', meaning: 'تحذير؛ الإشارة لا تنظم المرور الآن.', action: 'خفّف السرعة ومرّ بحذر وطبّق قواعد الأولوية.' },
  { id: 'l-arrow', cat: 'lights', shape: 'light', glyph: 'greenArrow', free: false,
    name: 'سهم أخضر', meaning: 'يُسمح بالسير في اتجاه السهم فقط.', action: 'انعطف في اتجاه السهم مع الانتباه للمشاة.' },

  // ── أرضية ──
  { id: 'mk-solid', cat: 'markings', shape: 'road', glyph: 'solid', free: true,
    name: 'خط متصل', meaning: 'يُمنع تجاوزه أو عبوره.', action: 'لا تتجاوز ولا تغيّر المسار عبر هذا الخط.' },
  { id: 'mk-broken', cat: 'markings', shape: 'road', glyph: 'broken', free: true,
    name: 'خط متقطع', meaning: 'يُسمح بعبوره عند الحاجة وبأمان.', action: 'يمكنك تغيير المسار أو التجاوز بعد التأكد واستخدام الإشارة.' },
  { id: 'mk-double', cat: 'markings', shape: 'road', glyph: 'double', free: false,
    name: 'خط مزدوج متصل', meaning: 'فاصل صارم بين الاتجاهين.', action: 'يُمنع عبوره نهائياً.' },
  { id: 'mk-zebra', cat: 'markings', shape: 'road', glyph: 'zebra', free: true,
    name: 'ممر المشاة (الحمار الوحشي)', meaning: 'منطقة عبور المشاة.', action: 'لا تتوقف فوقه، وأعطِ الأولوية لمن يعبر.' },
  { id: 'mk-stop-line', cat: 'markings', shape: 'road', glyph: 'stopLine', free: false,
    name: 'خط التوقف', meaning: 'المكان الذي يجب أن تتوقف قبله.', action: 'توقف قبل الخط لا فوقه عند الإشارة الحمراء أو إشارة قف.' },
];
