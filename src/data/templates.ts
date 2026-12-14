import type {
  CompetencyLevel,
  DayEvaluationDef,
  PlanTaskTemplate,
  SupervisorDomainDef,
} from './types'

export const DAY_TITLES: Record<number, string> = {
  1: 'الانتماء والانضباط',
  2: 'العطور والأصناف الراكدة',
  3: 'العود والهدايا',
  4: 'العمليات اليومية والنظام',
  5: 'مهارات البيع وخدمة العملاء',
  6: 'القياس والتخرّج',
  7: 'تمديد 1 · معالجة الفجوات',
  8: 'تمديد 2 · التطبيق الميداني المكثف',
  9: 'تمديد 3 · اختبار الجاهزية الحاسم',
}

export const PLAN_TASKS: PlanTaskTemplate[] = [
  // Day 1
  { id: 1, day: 1, ord: 1, kind: 'buddy', owner: 'elite', title: 'استقبال البائع وجولة في المعرض', details: 'عرّفه على الفريق والمشرف، خريطة المعرض وأماكن الأقسام والتسترات والمخزن، وأوقات الدوام.' },
  { id: 2, day: 1, ord: 2, kind: 'policy', owner: 'elite', title: 'السياسات: افعل ولا تفعل', details: 'البصمة دخول/خروج، الزي والمظهر والنظافة الشخصية، ممنوع التدخين والجوال أمام العميل، سياسة الاستبدال والاسترجاع.' , courseTitle: 'السياسات والإجراءات' },
  { id: 3, day: 1, ord: 3, kind: 'course', owner: 'seller', title: 'دورة: تاريخ درعه', details: 'مشاهدة كاملة بدون تخطي + اختبار الدورة.', courseTitle: 'تاريخ درعه' },
  { id: 4, day: 1, ord: 4, kind: 'course', owner: 'seller', title: 'دورة: السياسات والإجراءات', details: 'مشاهدة كاملة بدون تخطي + اختبار الدورة.', courseTitle: 'السياسات والإجراءات' },
  { id: 5, day: 1, ord: 5, kind: 'task', owner: 'seller', title: 'تفعيل الحسابات: البوابة الإلكترونية (ERM) ونظام البيع والأكاديمية', details: 'التأكد من الدخول على كل نظام وتغيير كلمات المرور.' },
  { id: 6, day: 1, ord: 6, kind: 'target', owner: 'elite', title: 'مراقبة 5 تعاملات بيع للبائع النخبة', details: 'البائع الجديد يلاحظ فقط ويكتب ملاحظة عن كل تعامل.', target: 5 },

  // Day 2
  { id: 7, day: 2, ord: 1, kind: 'buddy', owner: 'elite', title: 'الهرم العطري على أكثر 3 عطور مبيعًا في المعرض', details: 'القمة والقلب والقاعدة، قراءة العلبة، التركيز (EDP/EDT)، الاستخدام الصحيح للتستر وورقة التجربة.' },
  { id: 8, day: 2, ord: 2, kind: 'buddy', owner: 'elite', title: 'قائمة الأصناف الأقل بيعًا (الراكدة) في المعرض', details: 'اختيار 5 أصناف راكدة وتعليم جملة بيع لكل صنف وربطها بعطر مشهور (بيع المكمل).' },
  { id: 9, day: 2, ord: 3, kind: 'course', owner: 'seller', title: 'دورة: العطور', details: 'مشاهدة كاملة بدون تخطي + اختبار.', courseTitle: 'العطور' },
  { id: 10, day: 2, ord: 4, kind: 'course', owner: 'seller', title: 'دورة: أجهزة التعطير', details: 'مشاهدة كاملة بدون تخطي + اختبار.', courseTitle: 'أجهزة التعطير' },
  { id: 11, day: 2, ord: 5, kind: 'practice', owner: 'seller', title: 'لعبة الهرم العطري (3 جولات)', details: 'تطبيق عملي لتصنيف النوتات العطرية بنجاح.', target: 3 },
  { id: 12, day: 2, ord: 6, kind: 'target', owner: 'elite', title: 'المشاركة في 3 عمليات بيع (بيع مشترك)', details: 'البائع الجديد يقدم جزءًا من العرض والنخبة يكمل.', target: 3 },

  // Day 3
  { id: 13, day: 3, ord: 1, kind: 'buddy', owner: 'elite', title: 'العود: الخشب والدهن والمخلطات والبخور والمباخر', details: 'تجربة عملية لتبخير العود وتقديمه للعميل، الفرق بين الأنواع والأسعار.' },
  { id: 14, day: 3, ord: 2, kind: 'buddy', owner: 'elite', title: 'الهدايا والتغليف (درعه آرت)', details: 'الأطقم النسائية والرجالية، تغليف طقم أمام النخبة.' },
  { id: 15, day: 3, ord: 3, kind: 'course', owner: 'seller', title: 'دورة: العود', details: 'مشاهدة كاملة بدون تخطي + اختبار.', courseTitle: 'العود' },
  { id: 16, day: 3, ord: 4, kind: 'course', owner: 'seller', title: 'دورة: الهدايا', details: 'مشاهدة كاملة بدون تخطي + اختبار.', courseTitle: 'الهدايا' },
  { id: 17, day: 3, ord: 5, kind: 'target', owner: 'seller', title: 'أول فاتورة بيع مستقلة', details: 'تحت إشراف النخبة بالكامل.', target: 1 },

  // Day 4
  { id: 18, day: 4, ord: 1, kind: 'buddy', owner: 'elite', title: 'الإجراءات التشغيلية اليومية', details: 'فتح وإغلاق الوردية، تقرير X و Z، الإيداع، التحويلات، شاشة التسترات.' },
  { id: 19, day: 4, ord: 2, kind: 'buddy', owner: 'elite', title: 'استلام البضاعة والجرد', details: 'استلام شحنة فعلية أو تجريبية ومطابقتها، جرد عيّنة من 20 صنف.' },
  { id: 20, day: 4, ord: 3, kind: 'buddy', owner: 'elite', title: 'برنامج مكافآتي وتسجيل العميل', details: 'تسجيل عميل في برنامج الولاء وشرح النقاط.' },
  { id: 21, day: 4, ord: 4, kind: 'course', owner: 'seller', title: 'محاكي النظام: إصدار فاتورة جديدة (المراحل 1–3)', details: 'تطبيق عملي لإصدار الفاتورة دون أخطاء تشغيلية.', courseTitle: 'أنظمة التشغيل (المحاكي)' },
  { id: 22, day: 4, ord: 5, kind: 'course', owner: 'seller', title: 'دورة: الاكسسوار الرجالي', details: 'مشاهدة كاملة بدون تخطي + اختبار.', courseTitle: 'الاكسسوار الرجالي' },
  { id: 23, day: 4, ord: 6, kind: 'target', owner: 'seller', title: 'إجمالي الفواتير حتى اليوم الرابع', details: 'المستهدف: فاتورتان على الأقل.', target: 2 },

  // Day 5
  { id: 24, day: 5, ord: 1, kind: 'buddy', owner: 'elite', title: 'خطوات البيع الست في درعه', details: 'ترحيب ← أسئلة اكتشاف ← عرض 3 خيارات ← معالجة الاعتراض ← الإغلاق ← مكافآتي وتقييم جوجل.' },
  { id: 25, day: 5, ord: 2, kind: 'practice', owner: 'elite', title: '3 تمثيلات أدوار (عميل متردد، يعرف ما يريد، هدية)', details: 'النخبة يمثل دور العميل ويعطي تغذية راجعة فورية.', target: 3 },
  { id: 26, day: 5, ord: 3, kind: 'course', owner: 'seller', title: 'دورة: بيع كمحترف', details: 'مشاهدة كاملة بدون تخطي + اختبار.', courseTitle: 'بيع كمحترف' },
  { id: 27, day: 5, ord: 4, kind: 'course', owner: 'seller', title: 'دورة: تجربة العملاء', details: 'مشاهدة كاملة بدون تخطي + اختبار.', courseTitle: 'تجربة العملاء' },
  { id: 28, day: 5, ord: 5, kind: 'course', owner: 'seller', title: 'دورة: الاكسسوار النسائي', details: 'مشاهدة كاملة بدون تخطي + اختبار.', courseTitle: 'الاكسسوار النسائي' },
  { id: 29, day: 5, ord: 6, kind: 'target', owner: 'seller', title: 'طلب تقييم جوجل + تسجيل عميل في مكافآتي', details: 'بالطريقة الصحيحة وبدون إلحاح.', target: 1 },

  // Day 6
  { id: 30, day: 6, ord: 1, kind: 'test', owner: 'elite', title: 'اختبار شفهي من النخبة (10 أسئلة من بنك الأسئلة)', details: 'تقييم التمكن المعرفي الفوري أمام النخبة.', target: 10 },
  { id: 31, day: 6, ord: 2, kind: 'practice', owner: 'elite', title: 'قياس مهارات البيع العملي الشامل', details: 'ممارسة بيع كاملة مع عميل حقيقي أو تمثيل دور شامل.' },
  { id: 32, day: 6, ord: 3, kind: 'test', owner: 'seller', title: 'الاختبار النهائي في المنصة', details: '30 سؤالًا من دورات التعيين، حد النجاح 80%.', target: 80 },
  { id: 33, day: 6, ord: 4, kind: 'target', owner: 'seller', title: 'إجمالي فواتير الأسبوع', details: 'المستهدف: 5 فواتير على الأقل.', target: 5 },
  { id: 34, day: 6, ord: 5, kind: 'task', owner: 'supervisor', title: 'زيارة المشرف العلمية واعتماد التخرّج', details: 'المشرف يقيّم البائع الجديد علميًا ويعتمد خطة 30/60/90 أو التمديد.' },

  // Extension Days 7, 8, 9 (Distinct Remedial Curriculum!)
  { id: 35, day: 7, ord: 1, kind: 'remedial', owner: 'elite', title: 'جلسة تشخيص الفجوات وخطة التصحيح', details: 'مراجعة النقاط التي أخفق فيها خلال الأيام الستة الأولى والاتفاق على 3 سلوكيات تصحيحية يومية.' },
  { id: 36, day: 7, ord: 2, kind: 'remedial', owner: 'elite', title: 'إعادة التدريب العملي على المهارات المتعثرة', details: 'تدريب مكثف 1-على-1 (هرم عطري / اعتراضات / نظام بيع) مع تغذية راجعة فورية.' },
  { id: 37, day: 7, ord: 3, kind: 'remedial', owner: 'seller', title: 'استكمال الدورات والفيديوهات المتأخرة', details: 'إغلاق أي نقص في المشاهدات أو اختبارات الدورات.' },

  { id: 38, day: 8, ord: 1, kind: 'remedial', owner: 'elite', title: 'إدارة 4 عملاء بشكل مستقل مع ملاحظة صامتة', details: 'البائع يدير كامل عملية البيع دون تدخل النخبة إلا عند الضرورة القصوى.', target: 4 },
  { id: 39, day: 8, ord: 2, kind: 'remedial', owner: 'seller', title: 'تطبيق بيع المكمل والأصناف الراكدة', details: 'إثبات القدرة على رفع متوسط الفاتورة ومواجهة اعتراض السعر دون خصم.' },
  { id: 40, day: 8, ord: 3, kind: 'target', owner: 'seller', title: 'تعويض مستهدف الفواتير التراكمي', details: 'الوصول إلى 6 فواتير تراكمية أو إغلاق فجوة الفواتير.', target: 6 },

  { id: 41, day: 9, ord: 1, kind: 'remedial', owner: 'elite', title: 'محاكاة وردية مستقلة كاملة بدون أخطاء حرجة', details: 'التزام تام بالبصمة والمظهر والسياسات وإصدار الفواتير دون مساعدة.' },
  { id: 42, day: 9, ord: 2, kind: 'test', owner: 'seller', title: 'إعادة الاختبار النهائي / العملي (إن لزم)', details: 'تحقيق 80% فأكثر لضمان الجاهزية الفعلية.' },
  { id: 43, day: 9, ord: 3, kind: 'task', owner: 'supervisor', title: 'زيارة المشرف الحاسمة وقرار الاعتماد النهائي', details: 'تقييم علمي ختامي بعد التمديد وإصدار قرار التخرّج أو عدم الاجتياز.' },
]

// Behavioral statements per day (Days 1..6 + Distinct Remedial Days 7..9)
// Zero 1-5 scales! The Elite mentor simply checks observable behaviors that actually happened.
const COMMON_DISCIPLINE_QUESTION = (day: number): DayEvaluationDef['questions'][number] => ({
  id: `d${day}_discipline`,
  title: 'الانضباط والمظهر والالتزام اليومي',
  subtitle: 'علّم على العبارات التي تحققت فعليًا من البائع اليوم',
  mode: 'positive_behaviors',
  options: [
    { id: `d${day}_ontime`, text: 'حضر قبل بداية الوردية ووقّع البصمة في الموعد دون تأخير', positive: true, shortIssueLabel: 'تأخر عن الموعد/البصمة' },
    { id: `d${day}_uniform`, text: 'التزم بالزي الرسمي والنظافة الشخصية والمظهر اللائق طوال الوردية', positive: true, shortIssueLabel: 'ملاحظة على الزي والمظهر' },
    { id: `d${day}_videos`, text: 'أنهى فيديوهات ودورات اليوم المقررة بمشاهدة فعلية', positive: true, shortIssueLabel: 'لم يُنهِ فيديوهات اليوم' },
    { id: `d${day}_policy`, text: 'التزم بسياسات (افعل/لا تفعل) ولم يستخدم الجوال أمام العملاء', positive: true, shortIssueLabel: 'عدم الالتزام بالسياسات/الجوال' },
  ],
})

const COMMON_ATTITUDE_QUESTION = (day: number): DayEvaluationDef['questions'][number] => ({
  id: `d${day}_attitude`,
  title: 'المبادرة وتقبّل التوجيه والعمل بروح الفريق',
  subtitle: 'اختر السلوكيات الإيجابية التي لاحظتها اليوم',
  mode: 'positive_behaviors',
  options: [
    { id: `d${day}_feedback`, text: 'تقبّل الملاحظات التصحيحية بصدر رحب وطبّقها في الموقف التالي', positive: true, shortIssueLabel: 'ضعف تقبّل وتطبيق الملاحظات' },
    { id: `d${day}_proactive`, text: 'بادر بترتيب القسم والتسترات دون أن يُطلب منه', positive: true, shortIssueLabel: 'قلة المبادرة في المعرض' },
    { id: `d${day}_energy`, text: 'أظهر حماسًا وطاقة إيجابية واستمرارية حتى نهاية الوردية', positive: true, shortIssueLabel: 'فتور الحماس أثناء الوردية' },
    { id: `d${day}_oral`, text: 'أجاب بثقة على الأسئلة الشفهية السريعة من النخبة', positive: true, shortIssueLabel: 'ضعف الإجابات الشفهية' },
  ],
})

const COMMON_RED_FLAGS = (day: number): DayEvaluationDef['questions'][number] => ({
  id: `d${day}_flags`,
  title: 'ملاحظات ومخالفات مرصودة اليوم (إن حدثت)',
  subtitle: 'اتركها فارغة إن لم يحدث أي منها — أي بند مُعلَّم يظهر مباشرة كملاحظة على كارت البائع وتقريره',
  mode: 'red_flags',
  options: [
    { id: `d${day}_rf_late`, text: 'تأخر عن موعد الوردية أو نسي توقيع البصمة', positive: false, shortIssueLabel: 'تأخر عن البصمة' },
    { id: `d${day}_rf_phone`, text: 'انشغل بالجوال داخل صالة البيع أو أمام عميل', positive: false, shortIssueLabel: 'استخدام الجوال أمام العميل' },
    { id: `d${day}_rf_ignore`, text: 'تجاهل عميلًا دخل المعرض ولم يبادر بالترحيب', positive: false, shortIssueLabel: 'تجاهل الترحيب بالعميل' },
    { id: `d${day}_rf_argue`, text: 'تذمّر أو جادل عند التوجيه أو تهرّب من المهام', positive: false, shortIssueLabel: 'مقاومة التوجيه' },
  ],
})

export const DAY_EVALUATIONS: Record<number, DayEvaluationDef> = {
  1: {
    day: 1,
    isExtension: false,
    title: 'تقييم اليوم الأول — الانتماء والانضباط',
    focusBadge: 'اليوم 1 · الأساس والسياسات',
    description: 'يركّز اليوم الأول على الالتزام بالدوام والسياسات واستيعاب بيئة المعرض وتدوين الملاحظات أثناء مراقبة النخبة.',
    questions: [
      COMMON_DISCIPLINE_QUESTION(1),
      {
        id: 'd1_core',
        title: 'استيعاب جولة المعرض ومراقبة تعاملات النخبة',
        subtitle: 'علّم على ما نفّذه البائع الجديد فعليًا اليوم',
        mode: 'positive_behaviors',
        options: [
          { id: 'd1_map', text: 'حفظ أماكن الأقسام الرئيسية والتسترات والمخزن سريعًا', positive: true, shortIssueLabel: 'لم يستوعب تقسيم المعرض' },
          { id: 'd1_accounts', text: 'فعّل حسابات ERM والنظام والأكاديمية بنجاح', positive: true, shortIssueLabel: 'لم يفعّل الحسابات' },
          { id: 'd1_notes', text: 'دوّن ملاحظات واضحة أثناء مراقبة 5 تعاملات بيع مع النخبة', positive: true, shortIssueLabel: 'لم يدوّن ملاحظات المراقبة' },
          { id: 'd1_questions', text: 'طرح أسئلة ذكية تدل على تركيزه وفهمه لسياسات درعه', positive: true, shortIssueLabel: 'تفاعل ضعيف مع شرح السياسات' },
        ],
      },
      COMMON_ATTITUDE_QUESTION(1),
      COMMON_RED_FLAGS(1),
    ],
  },
  2: {
    day: 2,
    isExtension: false,
    title: 'تقييم اليوم الثاني — العطور والأصناف الراكدة',
    focusBadge: 'اليوم 2 · المعرفة العطرية والبيع المشترك',
    description: 'يركّز على فهم الهرم العطري والتركيزات والاستخدام السليم للتستر والمشاركة الفعلية في البيع المشترك.',
    questions: [
      COMMON_DISCIPLINE_QUESTION(2),
      {
        id: 'd2_core',
        title: 'تطبيق الهرم العطري والتسترات والأصناف الراكدة',
        subtitle: 'اختر العبارات التي نجح فيها البائع اليوم',
        mode: 'positive_behaviors',
        options: [
          { id: 'd2_pyramid', text: 'شرح القمة والقلب والقاعدة لأكثر 3 عطور مبيعًا بشكل صحيح', positive: true, shortIssueLabel: 'ضعف شرح الهرم العطري' },
          { id: 'd2_tester', text: 'استخدم التستر وورقة التجربة بالطريقة الصحيحة والمهنية', positive: true, shortIssueLabel: 'أخطاء في استخدام التستر' },
          { id: 'd2_slow', text: 'حفظ جُمل بيع لـ 5 أصناف راكدة وربطها بعطور مشهورة', positive: true, shortIssueLabel: 'لم يحفظ الأصناف الراكدة' },
          { id: 'd2_cosell', text: 'شارك بفاعلية في 3 عمليات بيع مشتركة مع النخبة', positive: true, shortIssueLabel: 'ضعف المشاركة في البيع المشترك' },
        ],
      },
      COMMON_ATTITUDE_QUESTION(2),
      COMMON_RED_FLAGS(2),
    ],
  },
  3: {
    day: 3,
    isExtension: false,
    title: 'تقييم اليوم الثالث — العود والهدايا وأول فاتورة',
    focusBadge: 'اليوم 3 · العود والهدايا والتغليف',
    description: 'يقيس مهارة تقديم العود والبخور، تغليف الهدايا (درعه آرت)، وإنجاز أول فاتورة بيع مستقلة.',
    questions: [
      COMMON_DISCIPLINE_QUESTION(3),
      {
        id: 'd3_core',
        title: 'تقديم العود وتغليف الهدايا وأول فاتورة',
        subtitle: 'علّم على السلوكيات التي حققها البائع اليوم',
        mode: 'positive_behaviors',
        options: [
          { id: 'd3_oud', text: 'ميّز بدقة بين أنواع العود والدهن والمخلطات والمباخر وأسعارها', positive: true, shortIssueLabel: 'ضعف التمييز بين أنواع العود' },
          { id: 'd3_bakhoor', text: 'نفّذ تجربة تبخير وتقديم العود للعميل بأسلوب راقٍ وآمن', positive: true, shortIssueLabel: 'يحتاج تدريبًا على تقديم البخور' },
          { id: 'd3_gift', text: 'غلّف طقم هدايا (درعه آرت) بمظهر نظيف ومرتب أمام النخبة', positive: true, shortIssueLabel: 'ضعف مهارة تغليف الهدايا' },
          { id: 'd3_inv1', text: 'أصدر أول فاتورة بيع مستقلة تحت إشراف النخبة بثقة', positive: true, shortIssueLabel: 'لم يُصدر أول فاتورة مستقلة' },
        ],
      },
      COMMON_ATTITUDE_QUESTION(3),
      COMMON_RED_FLAGS(3),
    ],
  },
  4: {
    day: 4,
    isExtension: false,
    title: 'تقييم اليوم الرابع — العمليات اليومية والنظام',
    focusBadge: 'اليوم 4 · التشغيل والنظام ومكافآتي',
    description: 'يركّز على دقة التعامل مع نظام البيع، فتح وإغلاق الوردية، استلام البضاعة والجرد، وتسجيل مكافآتي.',
    questions: [
      COMMON_DISCIPLINE_QUESTION(4),
      {
        id: 'd4_core',
        title: 'الكفاءة التشغيلية والنظام وبرنامج مكافآتي',
        subtitle: 'علّم على ما أتقنه البائع عمليًا اليوم',
        mode: 'positive_behaviors',
        options: [
          { id: 'd4_shift', text: 'استوعب خطوات فتح وإغلاق الوردية وتقارير X و Z والإيداع', positive: true, shortIssueLabel: 'ضعف إجراءات فتح/إغلاق الوردية' },
          { id: 'd4_pos', text: 'أصدر فاتورة على النظام/المحاكي بسلاسة ودون أخطاء متكررة', positive: true, shortIssueLabel: 'أخطاء في استخدام نظام البيع' },
          { id: 'd4_stock', text: 'شارك بدقة في مطابقة استلام البضاعة وجرد عيّنة الـ 20 صنفًا', positive: true, shortIssueLabel: 'ضعف دقة الجرد والاستلام' },
          { id: 'd4_loyalty', text: 'سجّل عميلًا فعليًا في برنامج مكافآتي وشرح له ميزة النقاط', positive: true, shortIssueLabel: 'لم يُسجّل عميلًا في مكافآتي' },
        ],
      },
      COMMON_ATTITUDE_QUESTION(4),
      COMMON_RED_FLAGS(4),
    ],
  },
  5: {
    day: 5,
    isExtension: false,
    title: 'تقييم اليوم الخامس — مهارات البيع وخدمة العملاء',
    focusBadge: 'اليوم 5 · خطوات البيع الست والاعتراضات',
    description: 'يقيس التطبيق الفعلي لرحلة العميل وخطوات البيع الست ومعالجة الاعتراضات وطلب تقييم جوجل.',
    questions: [
      COMMON_DISCIPLINE_QUESTION(5),
      {
        id: 'd5_core',
        title: 'تطبيق خطوات البيع الست والتعامل مع العملاء',
        subtitle: 'علّم على السلوكيات البيعية التي طبّقها البائع اليوم',
        mode: 'positive_behaviors',
        options: [
          { id: 'd5_greet', text: 'رحّب بالعملاء بابتسامة وتواصل بصري خلال 10 ثوانٍ وطرح أسئلة اكتشاف', positive: true, shortIssueLabel: 'ضعف الترحيب وأسئلة الاكتشاف' },
          { id: 'd5_options', text: 'عرض 3 خيارات مناسبة وربط العطر بذوق العميل واحتياجه', positive: true, shortIssueLabel: 'لم يعرض خيارات مناسبة للعميل' },
          { id: 'd5_objection', text: 'عالج اعتراض السعر/التردد بإقناع القيمة ودون اللجوء للخصم', positive: true, shortIssueLabel: 'ضعف معالجة اعتراضات السعر' },
          { id: 'd5_close_rev', text: 'أغلق البيع وعرض منتجًا مكملًا وطلب تقييم جوجل بلطف دون إلحاح', positive: true, shortIssueLabel: 'نسي الإغلاق/المكمل/تقييم جوجل' },
        ],
      },
      COMMON_ATTITUDE_QUESTION(5),
      COMMON_RED_FLAGS(5),
    ],
  },
  6: {
    day: 6,
    isExtension: false,
    title: 'تقييم اليوم السادس — القياس الشامل والتخرّج',
    focusBadge: 'اليوم 6 · جاهزية التخرّج',
    description: 'تقييم شامل لأداء البائع المستقل في اليوم الختامي قبل قرار التخرّج أو التمديد.',
    questions: [
      COMMON_DISCIPLINE_QUESTION(6),
      {
        id: 'd6_core',
        title: 'الجاهزية الكاملة للاستقلال في المعرض',
        subtitle: 'علّم على معايير الجاهزية التي أثبتها البائع اليوم',
        mode: 'positive_behaviors',
        options: [
          { id: 'd6_solo', text: 'أدار عملية بيع كاملة من الترحيب حتى الفاتورة دون تدخل النخبة', positive: true, shortIssueLabel: 'ما زال يحتاج تدخلًا أثناء البيع' },
          { id: 'd6_oral10', text: 'اجتاز الاختبار الشفهي (8 من 10 أسئلة فأكثر) بثقة ودقة', positive: true, shortIssueLabel: 'نتيجة ضعيفة في الاختبار الشفهي' },
          { id: 'd6_upsell', text: 'رفع قيمة الفاتورة بمنتج مكمل أو صنف راكد بشكل طبيعي', positive: true, shortIssueLabel: 'ضعف رفع متوسط الفاتورة' },
          { id: 'd6_target', text: 'حقق مستهدف الفواتير الأسبوعي (5 فواتير فأكثر)', positive: true, shortIssueLabel: 'لم يحقق مستهدف الـ 5 فواتير' },
        ],
      },
      COMMON_ATTITUDE_QUESTION(6),
      COMMON_RED_FLAGS(6),
    ],
  },

  // ========== DISTINCT REMEDIAL EVALUATIONS FOR 3-DAY EXTENSION (DAYS 7, 8, 9) ==========
  7: {
    day: 7,
    isExtension: true,
    title: 'تقييم التمديد (اليوم 7) — تشخيص ومعالجة نقاط الضعف',
    focusBadge: 'تمديد علاجي · اليوم 1 من 3',
    description: 'نموذج تقييم مختلف ومخصص لأيام التمديد: يركز على قياس مدى استجابة البائع لخطة التصحيح وإغلاق الثغرات المرصودة سابقًا.',
    questions: [
      {
        id: 'd7_remedial_commit',
        title: 'الالتزام الصارم بالانضباط واستدراك التقصير السابق',
        subtitle: 'معايير حاسمة خلال التمديد — علّم على ما تحقق فعليًا',
        mode: 'positive_behaviors',
        options: [
          { id: 'd7_punctual', text: 'التزم بالحضور المبكر والبصمة والزي بنسبة 100% دون أي ملاحظة', positive: true, shortIssueLabel: 'استمرار التقصير في الانضباط بالتمديد' },
          { id: 'd7_ack', text: 'أظهر وعيًا واضحًا بنقاط ضعفه السابقة وكتب خطة تصحيح شخصية', positive: true, shortIssueLabel: 'عدم استيعاب نقاط الضعف' },
          { id: 'd7_courses_done', text: 'أكمل كافة الفيديوهات والاختبارات المتأخرة بنسبة 100%', positive: true, shortIssueLabel: 'ما زالت هناك دورات ناقصة' },
        ],
      },
      {
        id: 'd7_remedial_drill',
        title: 'نتائج التدريب العلاجي المكثف (1-على-1)',
        subtitle: 'علّم على المهارات التي تحسّنت بشكل ملموس اليوم',
        mode: 'positive_behaviors',
        options: [
          { id: 'd7_drill_prod', text: 'أصلح ثغرات المعرفة بالمنتجات (الهرم العطري / العود / الراكدة)', positive: true, shortIssueLabel: 'استمرار ضعف المعرفة بالمنتج' },
          { id: 'd7_drill_role', text: 'نجح في 3 تمثيلات أدوار تصحيحية لمعالجة أخطائه السابقة تحديدًا', positive: true, shortIssueLabel: 'تعثر في تمثيل الأدوار العلاجي' },
          { id: 'd7_drill_sys', text: 'نفّذ خطوات نظام البيع ومكافآتي دون مساعدة', positive: true, shortIssueLabel: 'استمرار أخطاء النظام' },
        ],
      },
      {
        id: 'd7_red_flags',
        title: 'إنذارات التمديد (إن تكرر أي خطأ حرج)',
        subtitle: 'تكرار أي مخالفة أثناء فترة التمديد يُعد مؤشر خطر عالٍ',
        mode: 'red_flags',
        options: [
          { id: 'd7_rf_repeat_late', text: 'تكرر التأخير أو مخالفة البصمة خلال التمديد', positive: false, shortIssueLabel: 'تأخير متكرر أثناء التمديد' },
          { id: 'd7_rf_no_effort', text: 'غياب الجدية أو عدم التحسّن رغم إعادة الشرح', positive: false, shortIssueLabel: 'عدم الجدية خلال التمديد' },
        ],
      },
    ],
  },
  8: {
    day: 8,
    isExtension: true,
    title: 'تقييم التمديد (اليوم 8) — التطبيق الميداني المستقل',
    focusBadge: 'تمديد علاجي · اليوم 2 من 3',
    description: 'اختبار عملي تحت ضغط العمل الحقيقي: هل يستطيع البائع إدارة العملاء والمبيعات دون إنقاذ من النخبة؟',
    questions: [
      {
        id: 'd8_field_auto',
        title: 'الاستقلالية في إدارة العميل دون تدخل النخبة',
        subtitle: 'علّم على ما أثبته البائع ميدانيًا مع عملاء حقيقيين اليوم',
        mode: 'positive_behaviors',
        options: [
          { id: 'd8_solo4', text: 'أدار 4 عملاء متتاليين من الترحيب للإغلاق دون تدخل النخبة', positive: true, shortIssueLabel: 'لا يزال يعتمد على النخبة مع العملاء' },
          { id: 'd8_obj', text: 'تجاوز اعتراض سعر أو تردد عميل فعلي بثبات واحترافية', positive: true, shortIssueLabel: 'تعثر في معالجة اعتراض عميل فعلي' },
          { id: 'd8_upsell', text: 'نجح في إضافة منتج مكمل أو صنف راكد لفاتورة عميل اليوم', positive: true, shortIssueLabel: 'لم ينجح في رفع الفاتورة بالتمديد' },
          { id: 'd8_invoices', text: 'أغلق فجوة الفواتير وحقق المستهدف التراكمي', positive: true, shortIssueLabel: 'استمرار العجز في الفواتير' },
        ],
      },
      {
        id: 'd8_consistency',
        title: 'ثبات الأداء والانضباط طوال الوردية',
        subtitle: 'علّم على مؤشرات الثبات السلوكي',
        mode: 'positive_behaviors',
        options: [
          { id: 'd8_zero_err', text: 'أصدر جميع فواتير اليوم بدون أي خطأ محاسبي أو تشغيلي', positive: true, shortIssueLabel: 'أخطاء في إصدار الفواتير' },
          { id: 'd8_google_loy', text: 'سجّل عملاء في مكافآتي وطلب تقييم جوجل بسلاسة', positive: true, shortIssueLabel: 'نسيان مكافآتي أو تقييم جوجل' },
          { id: 'd8_calm', text: 'حافظ على هدوئه وثقته ومظهره المهني حتى نهاية الوردية', positive: true, shortIssueLabel: 'ارتباك أو فقدان تركيز' },
        ],
      },
      {
        id: 'd8_red_flags',
        title: 'مخالفات حرجة أثناء التطبيق الميداني (إن وجدت)',
        mode: 'red_flags',
        options: [
          { id: 'd8_rf_rescue', text: 'اضطر النخبة للتدخل لإنقاذ موقف محرج مع عميل', positive: false, shortIssueLabel: 'تطلب تدخلًا لإنقاذ موقف عميل' },
          { id: 'd8_rf_policy', text: 'مخالفة سياسة بيع أو جوال أو تأخير أثناء التمديد', positive: false, shortIssueLabel: 'مخالفة سياسة أثناء التمديد' },
        ],
      },
    ],
  },
  9: {
    day: 9,
    isExtension: true,
    title: 'تقييم التمديد (اليوم 9) — التقييم الختامي الحاسم',
    focusBadge: 'تمديد علاجي · اليوم الحاسم 3 من 3',
    description: 'القياس النهائي الحاسم بعد التمديد: يُحدد بدقة هل أغلق البائع كافة الفجوات وأصبح جاهزًا للعمل بمفرده أم لا.',
    questions: [
      {
        id: 'd9_final_gate',
        title: 'معايير الجاهزية الحاسمة للاستقلال الوظيفي',
        subtitle: 'علّم فقط على المعايير التي أُثبتت بيقين تام اليوم',
        mode: 'positive_behaviors',
        options: [
          { id: 'd9_full_shift', text: 'أتمّ وردية كاملة بأداء بائع مستقل وموثوق دون أخطاء حرجة', positive: true, shortIssueLabel: 'غير جاهز لوردية مستقلة كاملة' },
          { id: 'd9_gaps_closed', text: 'أغلق بالكامل نقاط الضعف التي تسببت في التمديد', positive: true, shortIssueLabel: 'لم يُغلق أسباب التمديد بالكامل' },
          { id: 'd9_customer_sat', text: 'ترك انطباعًا ممتازًا لدى العملاء (تجربة بيع سلسة ومقنعة)', positive: true, shortIssueLabel: 'تجربة العميل لا تزال دون المعيار' },
          { id: 'd9_ready_rec', text: 'أوصي كـ بائع نخبة باعتماد تخرّجه وتسكينه في فرعه بثقة', positive: true, shortIssueLabel: 'بائع النخبة لا يوصي بالتخرّج بعد' },
        ],
      },
      {
        id: 'd9_red_flags',
        title: 'موانع تخرّج حاسمة (إن وجدت)',
        mode: 'red_flags',
        options: [
          { id: 'd9_rf_fail_disc', text: 'استمرار عدم الالتزام بالانضباط أو السياسات حتى اليوم التاسع', positive: false, shortIssueLabel: 'استمرار ضعف الانضباط حتى اليوم 9' },
          { id: 'd9_rf_fail_sales', text: 'عجز واضح عن إتمام عملية بيع مستقلة رغم التمديد', positive: false, shortIssueLabel: 'عجز عن البيع المستقل بعد التمديد' },
        ],
      },
    ],
  },
}

// ========== SCIENTIFIC SUPERVISOR VISIT FRAMEWORK (FOR EVALUATING THE NEW SELLER) ==========
// Distinct from Elite Mentor daily checklist: uses Kirkpatrick L3 (Transfer to Job) + BARS Mastery Rubric
export const COMPETENCY_LEVELS: { level: CompetencyLevel; label: string; pct: number; color: string; desc: string }[] = [
  { level: 0, label: 'لم يتحقق', pct: 0, color: '#d63a2f', desc: 'السلوك غائب أو غير مقبول معياريًا' },
  { level: 1, label: 'بداية تطبيق', pct: 40, color: '#d97706', desc: 'يطبّق بتردد ويحتاج تذكيرًا وتدخلًا' },
  { level: 2, label: 'تطبيق معياري', pct: 75, color: '#2563eb', desc: 'يطبّق المهارة بشكل صحيح ومستقر' },
  { level: 3, label: 'إتقان كامل', pct: 100, color: '#19a974', desc: 'تطبيق احترافي تلقائي دون أي مساعدة' },
]

export const SUPERVISOR_SCIENTIFIC_DOMAINS: SupervisorDomainDef[] = [
  {
    id: 'product_mastery',
    title: '1. التمكن المعرفي والمنتجي (عطور · عود · راكد)',
    frameworkRef: 'معيار التقييم المعرفي التطبيقي · وزن 25%',
    weight: 25,
    description: 'فحص عشوائي مباشر يجريه المشرف للبائع الجديد حول المنتجات الفعلية على الرف.',
    evidenceChecks: [
      { id: 'pm_1', text: 'أجاب بدقة على سؤالين عشوائيين حول مكونات وتركيز عطرين في المعرض' },
      { id: 'pm_2', text: 'ميّز صحيحًا بين فئات العود/البخور وأسعارها ومناسباتها' },
      { id: 'pm_3', text: 'ذكر 3 أصناف راكدة على الأقل وجملة البيع المناسبة لكل منها' },
    ],
  },
  {
    id: 'sales_transfer',
    title: '2. نقل مهارات البيع لبيئة العمل (ملاحظة عميل حي)',
    frameworkRef: 'Kirkpatrick Level 3 · وزن 25%',
    weight: 25,
    description: 'ملاحظة علمية صامتة لتعامل البائع الجديد مع عميل حقيقي داخل المعرض.',
    evidenceChecks: [
      { id: 'st_1', text: 'ترحيب فوري ولغة جسد منفتحة + 3 أسئلة اكتشاف قبل الترشيح' },
      { id: 'st_2', text: 'عرض منظم لـ 3 خيارات مع استخدام صحيح للتستر وورقة التجربة' },
      { id: 'st_3', text: 'معالجة اعتراض العميل بالقيمة المضافة + محاولة رفع الفاتورة (مكمل/طقم)' },
    ],
  },
  {
    id: 'ops_accuracy',
    title: '3. الكفاءة التشغيلية والأنظمة (POS · مكافآتي · السياسات)',
    frameworkRef: 'تدقيق الدقة التشغيلية · وزن 20%',
    weight: 20,
    description: 'تحقق عملي من قدرة البائع الجديد على تنفيذ المعاملات بدقة وبدون أخطاء.',
    evidenceChecks: [
      { id: 'op_1', text: 'أصدر فاتورة أو أجرى عملية على نظام البيع بخطوات صحيحة دون مساعدة' },
      { id: 'op_2', text: 'سجّل/شرح برنامج مكافآتي وطلب تقييم جوجل بالطريقة المعتمدة' },
      { id: 'op_3', text: 'ملمّ بسياسات الاستبدال والاسترجاع وإجراءات التسترات والجرد' },
    ],
  },
  {
    id: 'brand_compliance',
    title: '4. الامتثال السلوكي وتمثيل الهوية والانضباط',
    frameworkRef: 'مؤشر الامتثال المهني · وزن 15%',
    weight: 15,
    description: 'تدقيق موضوعي لسجل الحضور والمظهر العام والالتزام بمعايير المعرض.',
    evidenceChecks: [
      { id: 'bc_1', text: 'سجل البصمة والانضباط منتظم دون تكرار تأخير' },
      { id: 'bc_2', text: 'المظهر والزي والنظافة الشخصية مطابق 100% لدليل الهوية' },
      { id: 'bc_3', text: 'التزام تام بغياب الجوال والمحافظة على نظافة القسم والتسترات' },
    ],
  },
  {
    id: 'autonomy_readiness',
    title: '5. مؤشر الاستقلالية والجاهزية للعمل منفردًا',
    frameworkRef: 'مقياس الجاهزية (Readiness Index) · وزن 15%',
    weight: 15,
    description: 'تقييم المشرف لقدرة البائع على الانتقال لفرعه والعمل بثبات واستجابة للتوجيه.',
    evidenceChecks: [
      { id: 'ar_1', text: 'أنهى بنود الخطة اليومية والدورات بوتيرة منتظمة مع النخبة' },
      { id: 'ar_2', text: 'يستجيب للتغذية الراجعة العلمية فورًا ويحولها لتطبيق عملي' },
      { id: 'ar_3', text: 'يظهر ثقة مهنية كافية للعمل في الوردية دون ملازمة مستمرة' },
    ],
  },
]

export const QUICK_FOLLOWUP_PRESETS = [
  {
    category: 'attendance_late' as const,
    label: 'تأخر عن الموعد / البصمة',
    defaultImpact: -3,
    severity: 'critical' as const,
    placeholder: 'مثال: حضر متأخرًا 25 دقيقة عن بداية الوردية المسائية دون عذر مسبق...',
  },
  {
    category: 'policy_violation' as const,
    label: 'مخالفة سياسة (جوال / زي / سلوك)',
    defaultImpact: -4,
    severity: 'critical' as const,
    placeholder: 'مثال: استخدم الجوال الشخصي داخل صالة البيع أثناء وجود عملاء...',
  },
  {
    category: 'coaching_note' as const,
    label: 'ملاحظة متابعة وتصحيح (توجيه)',
    defaultImpact: -1,
    severity: 'warning' as const,
    placeholder: 'مثال: يحتاج تقوية في شرح الهرم العطري وتم الاتفاق على تطبيق عملي غدًا...',
  },
  {
    category: 'customer_praise' as const,
    label: 'إشادة عميل / تجربة استثنائية',
    defaultImpact: 3,
    severity: 'positive' as const,
    placeholder: 'مثال: أشاد عميل بأسلوب استقبال البائع وكتب تقييم 5 نجوم على جوجل...',
  },
  {
    category: 'sales_milestone' as const,
    label: 'إنجاز بيعي / رفع فاتورة / صنف راكد',
    defaultImpact: 2,
    severity: 'positive' as const,
    placeholder: 'مثال: أغلق فاتورة طقم هدايا + 2 صنف راكد بقيمة 1,350 ريال باستقلالية...',
  },
]
