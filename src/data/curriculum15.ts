import type {
  BehavioralAlertConfig,
  BehavioralCriterionDef,
  BehavioralRating,
  DayCurriculumDef,
  GapCategory,
  PracticalExamAxisDef,
  SkillCategoryKey,
  StageDef,
  TaskExecutionStatus,
} from './types'

export const PASS_MARK = 80
export const MENTOR_INCENTIVE_SAR = 400
export const MAX_TRAINEES_PER_MENTOR = 2

export const STAGES: StageDef[] = [
  {
    id: 1,
    title: 'التعريف والاندماج',
    daysLabel: 'اليوم 1',
    days: [1],
    color: '#c8106e',
    skillCategory: 'compliance',
  },
  {
    id: 2,
    title: 'المعرفة بالمنتجات',
    daysLabel: 'اليوم 2 – 6',
    days: [2, 3, 4, 5, 6],
    color: '#9333ea',
    skillCategory: 'products',
  },
  {
    id: 3,
    title: 'المهارات البيعية وتجربة العملاء',
    daysLabel: 'اليوم 7 – 8',
    days: [7, 8],
    color: '#0284c7',
    skillCategory: 'sales',
  },
  {
    id: 4,
    title: 'الأنظمة التشغيلية والسياسات',
    daysLabel: 'اليوم 9 – 12',
    days: [9, 10, 11, 12],
    color: '#0f766e',
    skillCategory: 'operations',
  },
  {
    id: 5,
    title: 'التطبيق والتقييم واعتماد الجاهزية',
    daysLabel: 'اليوم 13 – 15',
    days: [13, 14, 15],
    color: '#b45309',
    skillCategory: 'sales',
  },
]

export const SKILL_CATEGORY_LABELS: Record<SkillCategoryKey, string> = {
  products: 'المعرفة بالمنتجات',
  sales: 'المهارات البيعية',
  customer_service: 'خدمة وتجربة العملاء',
  operations: 'المهارات التشغيلية والأنظمة',
  compliance: 'الالتزام والسياسات الرقابية',
}

export const TASK_STATUS_META: Record<
  TaskExecutionStatus,
  { label: string; short: string; color: string; bg: string; countsAsDone: boolean }
> = {
  not_done: { label: 'لم تُنفذ', short: 'لم تُنفذ', color: '#64748b', bg: '#f1f5f9', countsAsDone: false },
  explained: { label: 'تم الشرح فقط', short: 'تم الشرح', color: '#0369a1', bg: '#e0f2fe', countsAsDone: false },
  assisted: { label: 'تم التطبيق بمساعدة', short: 'بمساعدة', color: '#b45309', bg: '#fef3c7', countsAsDone: true },
  independent: { label: 'تم التطبيق بصورة مستقلة', short: 'مستقل ✓', color: '#047857', bg: '#d1fae5', countsAsDone: true },
  needs_retraining: { label: 'تحتاج إلى إعادة تدريب', short: 'إعادة تدريب', color: '#b91c1c', bg: '#fee2e2', countsAsDone: false },
  no_opportunity: { label: 'لم تتح فرصة للتطبيق', short: 'لم تتح فرصة', color: '#6d28d9', bg: '#ede9fe', countsAsDone: false },
}

export const PRACTICAL_LEVEL_META = [
  { level: 1 as const, label: '1 · لا يستطيع التنفيذ', short: 'لا يستطيع', color: '#dc2626', bg: '#fef2f2' },
  { level: 2 as const, label: '2 · يستطيع بمساعدة مباشرة', short: 'بمساعدة مباشرة', color: '#d97706', bg: '#fffbeb' },
  { level: 3 as const, label: '3 · يستطيع بتوجيه محدود', short: 'بتوجيه محدود', color: '#2563eb', bg: '#eff6ff' },
  { level: 4 as const, label: '4 · ينفّذ بصورة مستقلة وصحيحة', short: 'مستقل وصحيح', color: '#059669', bg: '#ecfdf5' },
  { level: 'not_applicable' as const, label: 'لم تتح فرصة للتقييم', short: 'بانتظار التقييم', color: '#64748b', bg: '#f1f5f9' },
]

// ========== Behavioral & Professional Assessment (8 Criteria · 1-5 Scale + Not Observed) ==========
export const BEHAVIORAL_CRITERIA_8: BehavioralCriterionDef[] = [
  {
    id: 'respect_others',
    title: '1. احترام الآخرين',
    description: 'يتعامل البائع باحترام وأسلوب مهني مع العملاء والزملاء وبائع النخبة والمسؤولين.',
  },
  {
    id: 'accept_feedback',
    title: '2. تقبل التوجيهات والتغذية الراجعة',
    description: 'يتقبل التعليمات والملاحظات بصورة إيجابية، ويعمل على تطبيقها وتصحيح أخطائه.',
  },
  {
    id: 'learning_drive',
    title: '3. الرغبة في التعلم والتطور',
    description: 'يُظهر اهتمامًا بالتدريب، ويطرح الأسئلة المناسبة، ويسعى إلى تطوير معرفته ومهاراته.',
  },
  {
    id: 'initiative_positivity',
    title: '4. المبادرة والإيجابية',
    description: 'يبادر بالمشاركة وتنفيذ المهام المسموح بها، ولا يعتمد بصورة مستمرة على التوجيه المباشر.',
  },
  {
    id: 'teamwork',
    title: '5. التعاون والعمل الجماعي',
    description: 'يتعاون مع أعضاء فريق المعرض، ويساهم في تحقيق أهداف العمل، ويقدم المساعدة عند الحاجة.',
  },
  {
    id: 'accountability',
    title: '6. تحمل المسؤولية',
    description: 'يتحمل مسؤولية المهام المكلف بها، ويعترف بأخطائه، ويسعى إلى تصحيحها دون إلقاء المسؤولية على الآخرين.',
  },
  {
    id: 'emotional_control',
    title: '7. التحكم في الانفعالات',
    description: 'يتعامل بهدوء واتزان مع ضغوط العمل والملاحظات والمواقف المختلفة مع العملاء والزملاء.',
  },
  {
    id: 'professionalism',
    title: '8. الجدية والاحترافية',
    description: 'يُظهر الجدية في العمل والتدريب، ويحافظ على وقته، ويتجنب الممارسات التي تؤثر سلبًا على بيئة العمل.',
  },
]

export const BEHAVIORAL_SCALE_META: {
  value: BehavioralRating
  label: string
  short: string
  color: string
  bg: string
}[] = [
  { value: 1, label: '1 · غير مرضٍ – يحتاج إلى تدخل مباشر', short: '1 غير مرضٍ', color: '#dc2626', bg: '#fef2f2' },
  { value: 2, label: '2 · يحتاج إلى تحسين', short: '2 يحتاج تحسين', color: '#ea580c', bg: '#fff7ed' },
  { value: 3, label: '3 · مقبول', short: '3 مقبول', color: '#d97706', bg: '#fffbeb' },
  { value: 4, label: '4 · جيد جدًا', short: '4 جيد جدًا', color: '#0284c7', bg: '#f0f9ff' },
  { value: 5, label: '5 · متميز', short: '5 متميز', color: '#059669', bg: '#ecfdf5' },
  { value: 'not_observed', label: 'لم تتح فرصة للملاحظة', short: 'لم تتح ملاحظة', color: '#64748b', bg: '#f1f5f9' },
]

export const DEFAULT_BEHAVIORAL_ALERT_CONFIG: BehavioralAlertConfig = {
  alertOnScore1: true,
  consecutiveLowMaxScore: 2,
  consecutiveDaysThreshold: 2,
  alertOnUnresolvedNote: true,
}

export const GAP_CATEGORY_META: Record<GapCategory, { label: string; chipClass: string }> = {
  knowledge: { label: 'الفجوات المعرفية', chipClass: 'p' },
  sales: { label: 'الفجوات البيعية', chipClass: 'm' },
  operational: { label: 'الفجوات التشغيلية', chipClass: 'b' },
  compliance: { label: 'الفجوات الرقابية', chipClass: 'y' },
  behavioral: { label: 'الفجوات السلوكية والمهنية', chipClass: 'r' },
}

export const DAILY_MENTOR_GUIDE = {
  steps: [
    'الشرح',
    'عرض النموذج الصحيح',
    'التطبيق بواسطة البائع الجديد',
    'التصحيح والتقييم',
  ],
  distribution: [
    { label: 'شرح ومعرفة نظرية', pct: '20%', color: '#7c3aed' },
    { label: 'مشاهدة التطبيق الصحيح', pct: '20%', color: '#0284c7' },
    { label: 'ممارسة وتطبيق ميداني', pct: '50%', color: '#c8106e' },
    { label: 'تقييم وتغذية راجعة', pct: '10%', color: '#059669' },
  ],
  note: 'هذه النسب استرشادية لتنظيم وقت التدريب اليومي ولا يشترط احتسابها بالدقائق. يبدأ البائع بالمشاركة التدريجية مع العملاء منذ اليوم الأول مع رفع مستوى الاستقلالية تدريجيًا.',
}

// Exact 21 Gap Remediation Areas from Section 5 (Day 14)
export const GAP_AREAS_21: string[] = [
  'تاريخ درعه والانتماء المؤسسي',
  'المعرفة بالعطور',
  'المعرفة بمنتجات العود',
  'الإكسسوارات الرجالية',
  'الإكسسوارات النسائية',
  'الهدايا',
  'أجهزة التعطير',
  'استكشاف احتياجات العملاء',
  'ترشيح المنتجات',
  'إدارة العملية البيعية',
  'التعامل مع الاعتراضات',
  'إغلاق البيع',
  'البيع الإضافي والتكميلي',
  'خدمة العملاء',
  'شاشة المعارض',
  'مكافآتي والفواتير',
  'الكاش والشبكة والإيداعات',
  'المخزون والجرد',
  'العرض المرئي',
  'استخدام نظام ERM',
  'السياسات الرقابية',
]

// Exact 10 Theoretical Exam Axes from Section 5 (Day 15)
export const THEORETICAL_EXAM_AXES: string[] = [
  'تاريخ درعه',
  'المعرفة بجميع فئات المنتجات',
  'مهارات البيع',
  'تجربة العملاء',
  'الأنظمة التشغيلية',
  'الإجراءات المالية',
  'نظام ERM',
  'المخزون والجرد',
  'العرض المرئي',
  'السياسات الرقابية',
]

// Exact 9 Practical Exam Axes & Default Weights (Total = 100%, Pass = 80% fixed)
export const PRACTICAL_EXAM_AXES: PracticalExamAxisDef[] = [
  { id: 'appearance', title: 'المظهر الشخصي والسلوك المهني', defaultWeight: 5, category: 'compliance' },
  { id: 'products', title: 'المعرفة بالمنتجات والقدرة على الترشيح', defaultWeight: 20, category: 'products' },
  { id: 'sales_process', title: 'إدارة العملية البيعية', defaultWeight: 25, category: 'sales' },
  { id: 'cx', title: 'تجربة العملاء', defaultWeight: 10, category: 'customer_service' },
  { id: 'pos_loyalty', title: 'شاشة المعارض والفواتير ومكافآتي', defaultWeight: 15, category: 'operations' },
  { id: 'finance', title: 'الإجراءات المالية', defaultWeight: 10, category: 'operations' },
  { id: 'inventory_vm', title: 'المخزون والجرد والعرض المرئي', defaultWeight: 5, category: 'operations' },
  { id: 'erm', title: 'استخدام ERM ومتابعة الأداء', defaultWeight: 5, category: 'operations' },
  { id: 'compliance', title: 'الالتزام بالسياسات الرقابية', defaultWeight: 5, category: 'compliance' },
]

export const DEFAULT_ADDITIONAL_WEEK_SCHEDULE = [
  { dayNum: 1, title: 'اليوم الإضافي الأول', activity: 'تحليل نتائج الاختبارات وتحديد الفجوات وإعداد الخطة الفردية' },
  { dayNum: 2, title: 'اليوم الإضافي الثاني', activity: 'التدريب المكثف على الفجوات ذات الأولوية' },
  { dayNum: 3, title: 'اليوم الإضافي الثالث', activity: 'استكمال معالجة الفجوات المعرفية والمهارية' },
  { dayNum: 4, title: 'اليوم الإضافي الرابع', activity: 'تكرار التطبيقات العملية والمحاكاة' },
  { dayNum: 5, title: 'اليوم الإضافي الخامس', activity: 'ممارسة العمل بصورة شبه مستقلة وقياس التحسن' },
  { dayNum: 6, title: 'اليوم الإضافي السادس', activity: 'تقييم تجريبي وإعادة الاختبار وفق الجدول المحدد' },
]

// Complete 15-Day Curriculum (verbatim alignment with Section 5 + official Deraah oral question bank)
export const CURRICULUM_15: DayCurriculumDef[] = [
  // ================= DAY 1 =================
  {
    day: 1,
    stageId: 1,
    title: 'الانتماء المؤسسي وبيئة العمل',
    objective: 'تعريف البائع الجديد بشركة درعه وهويتها وطبيعة عمله ومسؤولياته داخل المعرض.',
    skillCategory: 'compliance',
    trainingTasks: [
      { id: 'd1_t1', kind: 'training', title: 'استقبال البائع الجديد والتعريف ببائع النخبة وفريق العمل.' },
      { id: 'd1_t2', kind: 'training', title: 'التعريف بتاريخ شركة درعه وهويتها وعلاماتها التجارية.' },
      { id: 'd1_t3', kind: 'training', title: 'تنفيذ جولة داخل المعرض والتعرف على أقسام المنتجات والمخزن ومناطق العرض.' },
      { id: 'd1_t4', kind: 'training', title: 'توضيح مسؤوليات البائع والمهام اليومية المطلوبة منه.' },
      { id: 'd1_t5', kind: 'training', title: 'شرح قواعد الالتزام والانضباط والمظهر الشخصي والسلوك المهني.' },
      { id: 'd1_t6', kind: 'training', title: 'التعريف بالهيكل الإداري وآلية التواصل مع مدير المعرض ومشرف المبيعات.' },
      { id: 'd1_t7', kind: 'training', title: 'التأكد من تفعيل حساب أكاديمية درعه.' },
      { id: 'd1_t8', kind: 'training', title: 'التعريف بنظام ERM وطريقة تسجيل الحضور والانصراف.' },
      { id: 'd1_t9', kind: 'training', title: 'توضيح رحلة التأهيل (15 يومًا) وشروط اجتياز البرنامج.' },
    ],
    practicalTasks: [
      { id: 'd1_p1', kind: 'practical', title: 'تنفيذ جولة تعريفية بواسطة البائع الجديد داخل المعرض.' },
      { id: 'd1_p2', kind: 'practical', title: 'تسجيل الحضور والانصراف باستخدام النظام وفق الإجراءات المعتمدة.' },
      { id: 'd1_p3', kind: 'practical', title: 'مشاهدة بائع النخبة أثناء استقبال العملاء والتعامل معهم.' },
      { id: 'd1_p4', kind: 'practical', title: 'مشاركة البائع الجديد في الترحيب بالعملاء تحت الإشراف.' },
    ],
    academyCourses: ['تاريخ درعه'],
    expectedOutcome: 'أن يستطيع البائع التعريف بالشركة وفهم مسؤولياته والتعامل مع بيئة العمل والالتزام بالسياسات الأساسية.',
    oralQuestions: [
      { id: 'q1_1', bank: 'تاريخ درعه', question: 'ما هو تاريخ تأسيس شركة درعه؟', referenceAnswer: '1976' },
      { id: 'q1_2', bank: 'تاريخ درعه', question: 'في أي عام حصلت درعه على جائزة الملك عبدالعزيز للجودة (المستوى الفضي)؟', referenceAnswer: '2019' },
      { id: 'q1_3', bank: 'السياسات', question: 'هل يجب استخدام البصمة بمجرد الدخول أو الخروج؟', referenceAnswer: 'نعم، وفق الإجراءات المعتمدة' },
    ],
    practicalEvalSkills: [
      { id: 'd1_s1', label: 'التعريف بأقسام المعرض ومناطق العرض', category: 'compliance' },
      { id: 'd1_s2', label: 'تسجيل الحضور والانصراف عبر النظام بشكل صحيح', category: 'operations' },
      { id: 'd1_s3', label: 'الترحيب الأولي بالعملاء تحت الإشراف', category: 'customer_service' },
    ],
  },

  // ================= DAY 2 =================
  {
    day: 2,
    stageId: 2,
    title: 'أساسيات العطور',
    objective: 'بناء المعرفة الأساسية بالعطور التي يحتاجها البائع لفهم المنتجات وتقديمها بطريقة احترافية.',
    skillCategory: 'products',
    trainingTasks: [
      { id: 'd2_t1', kind: 'training', title: 'التعرف على مكونات العطور.' },
      { id: 'd2_t2', kind: 'training', title: 'فهم الهرم العطري: المقدمة والقلب والقاعدة.' },
      { id: 'd2_t3', kind: 'training', title: 'التعرف على العائلات العطرية المختلفة.' },
      { id: 'd2_t4', kind: 'training', title: 'فهم تركيزات العطور والفروق بينها.' },
      { id: 'd2_t5', kind: 'training', title: 'توضيح الفرق بين الثبات والفوحان.' },
      { id: 'd2_t6', kind: 'training', title: 'التعرف على العوامل المؤثرة في أداء العطر.' },
      { id: 'd2_t7', kind: 'training', title: 'شرح الطريقة الصحيحة لتجربة العطور.' },
      { id: 'd2_t8', kind: 'training', title: 'التدريب على استخدام أوراق تجربة العطور.' },
      { id: 'd2_t9', kind: 'training', title: 'التعرف على طرق تقديم العطور وتجنب الإجهاد الحسي الناتج عن تجربة عدد كبير منها.' },
      { id: 'd2_t10', kind: 'training', title: 'توضيح طرق استخدام العطور والمحافظة عليها.' },
    ],
    practicalTasks: [
      { id: 'd2_p1', kind: 'practical', title: 'تجربة عطور من عائلات عطرية مختلفة.' },
      { id: 'd2_p2', kind: 'practical', title: 'المقارنة بين عطرين أو أكثر وتوضيح الاختلافات.' },
      { id: 'd2_p3', kind: 'practical', title: 'تقديم وصف مبسط لعطر دون الاعتماد على قراءة معلوماته فقط.' },
      { id: 'd2_p4', kind: 'practical', title: 'تنفيذ محاكاة لتقديم عطر إلى عميل.' },
      { id: 'd2_p5', kind: 'practical', title: 'المشاركة في تقديم العطور للعملاء تحت إشراف بائع النخبة.' },
    ],
    academyCourses: ['العطور'],
    expectedOutcome: 'أن يستطيع البائع فهم الخصائص الأساسية للعطور، والتمييز بينها، وشرحها للعميل بطريقة سهلة وواضحة.',
    oralQuestions: [
      { id: 'q2_1', bank: 'العطور', question: 'تتكون القمة العطرية غالبًا من أي نوع من النوتات؟', referenceAnswer: 'حمضيات أو فواكه' },
      { id: 'q2_2', bank: 'العطور', question: 'ما المقصود بتركيز العطر؟', referenceAnswer: 'نسبة الزيت العطري' },
      { id: 'q2_3', bank: 'العطور', question: 'هل يختلف عطر التستر في التركيبة عن العطر المباع للعميل؟', referenceAnswer: 'خطأ (نفس التركيبة)' },
    ],
    practicalEvalSkills: [
      { id: 'd2_s1', label: 'شرح الهرم العطري والتركيز بأسلوب واضح للعميل', category: 'products' },
      { id: 'd2_s2', label: 'الاستخدام الصحيح للتستر وأوراق التجربة وتجنب الإجهاد الحسي', category: 'products' },
      { id: 'd2_s3', label: 'المقارنة بين عطرين من عائلات مختلفة وتقديمهما للعميل', category: 'products' },
    ],
  },

  // ================= DAY 3 =================
  {
    day: 3,
    stageId: 2,
    title: 'عطور درعه وترشيح المنتجات',
    objective: 'تحويل المعرفة الأساسية بالعطور إلى قدرة فعلية على اختيار منتجات درعه المناسبة للعملاء.',
    skillCategory: 'products',
    trainingTasks: [
      { id: 'd3_t1', kind: 'training', title: 'التعرف على العلامات التجارية للعطور الموجودة داخل المعرض.' },
      { id: 'd3_t2', kind: 'training', title: 'التعرف على فئات العطور الفرنسية وعطور النيش.' },
      { id: 'd3_t3', kind: 'training', title: 'فهم الاختلافات بين الفئات السعرية.' },
      { id: 'd3_t4', kind: 'training', title: 'التعرف على المنتجات ذات الأولوية البيعية.' },
      { id: 'd3_t5', kind: 'training', title: 'التعرف على الأصناف الراكدة وفق القوائم المعتمدة والمتاحة للمعرض.' },
      { id: 'd3_t6', kind: 'training', title: 'فهم خصائص المنتجات ومميزاتها وفوائدها.' },
      { id: 'd3_t7', kind: 'training', title: 'ترشيح العطور وفق ذوق العميل وميزانيته واحتياجه.' },
      { id: 'd3_t8', kind: 'training', title: 'ترشيح العطور وفق المناسبة والاستخدام.' },
      { id: 'd3_t9', kind: 'training', title: 'تقديم بدائل مناسبة عند عدم توفر المنتج المطلوب.' },
      { id: 'd3_t10', kind: 'training', title: 'التعرف على مصادر معلومات المنتجات المعتمدة.' },
    ],
    practicalTasks: [
      { id: 'd3_p1', kind: 'practical', title: 'سيناريو: عميل يبحث عن عطر للاستخدام اليومي.' },
      { id: 'd3_p2', kind: 'practical', title: 'سيناريو: عميل يبحث عن عطر فاخر.' },
      { id: 'd3_p3', kind: 'practical', title: 'سيناريو: عميل لديه ميزانية محددة.' },
      { id: 'd3_p4', kind: 'practical', title: 'سيناريو: عميل لا يعرف نوع العطر الذي يفضله.' },
      { id: 'd3_p5', kind: 'practical', title: 'سيناريو: عميل يبحث عن بديل لعطر غير متوفر.' },
      { id: 'd3_p6', kind: 'practical', title: 'المشاركة في عمليات بيع فعلية تحت إشراف بائع النخبة.' },
    ],
    academyCourses: [],
    expectedOutcome: 'أن يستطيع البائع استكشاف احتياجات العميل وترشيح العطر المناسب وتقديم البدائل، دون الاعتماد على عدد محدود من العطور.',
    importantNote: 'ملاحظة مهمة: لا يُطلب من البائع حفظ جميع منتجات درعه، وإنما فهم فئات المنتجات ومعرفة كيفية الوصول إلى المعلومات الصحيحة واستخدامها أثناء البيع.',
    oralQuestions: [
      { id: 'q3_1', bank: 'ممارسات البيع والعطور', question: 'عند سؤال العميل «ما أغلى عطر عندكم؟» ما التصرف البيعي الأفضل؟', referenceAnswer: 'سؤال العميل عن ذوقه بطريقة محترمة قبل إخباره عن السعر' },
      { id: 'q3_2', bank: 'ممارسات البيع والعطور', question: 'ما الإجراء الصحيح عند عدم توفر منتج مقطوع؟', referenceAnswer: 'اقتراح بدائل مناسبة' },
      { id: 'q3_3', bank: 'ممارسات البيع والعطور', question: 'كيف تصل إلى معلومات منتج غير محفوظ أو قائمة الأصناف الراكدة في المعرض؟', referenceAnswer: 'من مصادر معلومات المنتجات والقوائم المعتمدة للمعرض' },
    ],
    practicalEvalSkills: [
      { id: 'd3_s1', label: 'ترشيح عطور مناسبة حسب ذوق العميل وميزانيته والمناسبة', category: 'products' },
      { id: 'd3_s2', label: 'تقديم بدائل ذكية عند عدم توفر العطر المطلوب', category: 'products' },
      { id: 'd3_s3', label: 'استخدام مصادر المعلومات المعتمدة وتوظيف الأصناف ذات الأولوية', category: 'products' },
    ],
  },

  // ================= DAY 4 =================
  {
    day: 4,
    stageId: 2,
    title: 'منتجات درعه للعود',
    objective: 'تعريف البائع بفئات منتجات العود وطرق تقديمها وبيعها للعملاء.',
    skillCategory: 'products',
    trainingTasks: [
      { id: 'd4_t1', kind: 'training', title: 'التعرف على أنواع العود المتوفرة في درعه.' },
      { id: 'd4_t2', kind: 'training', title: 'فهم الفروق بين فئات العود.' },
      { id: 'd4_t3', kind: 'training', title: 'التعرف على البخور والمعمول.' },
      { id: 'd4_t4', kind: 'training', title: 'التعرف على دهن العود.' },
      { id: 'd4_t5', kind: 'training', title: 'التعرف على عطور درعه للعود.' },
      { id: 'd4_t6', kind: 'training', title: 'فهم الفروق بين المنتجات والفئات السعرية.' },
      { id: 'd4_t7', kind: 'training', title: 'التعرف على طرق الاستخدام الصحيحة.' },
      { id: 'd4_t8', kind: 'training', title: 'التدريب على توضيح قيمة منتجات العود للعملاء.' },
      { id: 'd4_t9', kind: 'training', title: 'التعرف على فرص البيع التكميلي المرتبطة بالعود والبخور.' },
    ],
    practicalTasks: [
      { id: 'd4_p1', kind: 'practical', title: 'التعرف على منتجات العود الموجودة فعليًا داخل المعرض.' },
      { id: 'd4_p2', kind: 'practical', title: 'تجربة المنتجات وفق الإجراءات المعتمدة.' },
      { id: 'd4_p3', kind: 'practical', title: 'المقارنة بين منتجات عود مختلفة.' },
      { id: 'd4_p4', kind: 'practical', title: 'ترشيح منتج عود وفق احتياج عميل وميزانيته.' },
      { id: 'd4_p5', kind: 'practical', title: 'تنفيذ سيناريو بيع يجمع بين العطر وأحد منتجات درعه للعود.' },
    ],
    academyCourses: ['العود'],
    expectedOutcome: 'أن يستطيع البائع التمييز بين فئات منتجات درعه للعود وتقديمها وبيعها بصورة صحيحة.',
    oralQuestions: [
      { id: 'q4_1', bank: 'العود', question: 'من أي أشجار يُستخرج العود الطبيعي؟', referenceAnswer: 'أشجار الأكويلاريا' },
      { id: 'q4_2', bank: 'العود', question: 'ما الذي يميز مسك العروس؟', referenceAnswer: 'لا يحتوي على كحول' },
      { id: 'q4_3', bank: 'العود', question: 'هل يمتاز المعجون بملمس لين ورائحة عميقة؟', referenceAnswer: 'صح' },
    ],
    practicalEvalSkills: [
      { id: 'd4_s1', label: 'التمييز بين فئات العود والبخور والمعمول ودهن العود', category: 'products' },
      { id: 'd4_s2', label: 'تقديم تجربة العود للعميل وتوضيح قيمته بطريقة صحيحة', category: 'products' },
      { id: 'd4_s3', label: 'الربط البيعي التكميلي بين العطر ومنتجات درعه للعود', category: 'sales' },
    ],
  },

  // ================= DAY 5 =================
  {
    day: 5,
    stageId: 2,
    title: 'الإكسسوارات الرجالية والنسائية',
    objective: 'توسيع معرفة البائع بفئات الإكسسوارات وعدم حصر قدرته البيعية في العطور فقط.',
    skillCategory: 'products',
    trainingTasks: [
      { id: 'd5_t1', kind: 'training', title: 'التعرف على العلامات التجارية للإكسسوارات الرجالية.' },
      { id: 'd5_t2', kind: 'training', title: 'التعرف على العلامات التجارية للإكسسوارات النسائية.' },
      { id: 'd5_t3', kind: 'training', title: 'التعرف على الساعات والنظارات والمحافظ والأقلام والشنط وغيرها من الفئات المتوفرة.' },
      { id: 'd5_t4', kind: 'training', title: 'التعرف على الخامات والمواصفات الأساسية.' },
      { id: 'd5_t5', kind: 'training', title: 'توضيح مميزات المنتجات والفروق بينها.' },
      { id: 'd5_t6', kind: 'training', title: 'فهم الاختلافات بين الفئات السعرية.' },
      { id: 'd5_t7', kind: 'training', title: 'ترشيح الإكسسوارات وفق احتياج العميل والمناسبة.' },
      { id: 'd5_t8', kind: 'training', title: 'التعرف على تعليمات الاستخدام والعناية بالمنتجات.' },
      { id: 'd5_t9', kind: 'training', title: 'التعرف على سياسات الضمان المعتمدة.' },
      { id: 'd5_t10', kind: 'training', title: 'استكشاف فرص البيع التكميلي بين الإكسسوارات والعطور.' },
    ],
    practicalTasks: [
      { id: 'd5_p1', kind: 'practical', title: 'تقديم منتج إكسسوار رجالي وشرح مميزاته.' },
      { id: 'd5_p2', kind: 'practical', title: 'تقديم منتج إكسسوار نسائي وشرح مميزاته.' },
      { id: 'd5_p3', kind: 'practical', title: 'المقارنة بين منتجين من فئات سعرية مختلفة.' },
      { id: 'd5_p4', kind: 'practical', title: 'تنفيذ سيناريو بيع عطر مع إكسسوار رجالي.' },
      { id: 'd5_p5', kind: 'practical', title: 'تنفيذ سيناريو بيع عطر مع إكسسوار نسائي.' },
    ],
    academyCourses: ['الإكسسوارات الرجالية', 'الإكسسوارات النسائية'],
    expectedOutcome: 'أن يستطيع البائع تقديم الإكسسوارات وترشيحها للعملاء وتوضيح قيمتها واستغلال فرص البيع التكميلي.',
    oralQuestions: [
      { id: 'q5_1', bank: 'الإكسسوارات الرجالية', question: 'ما هو الطلاء الذي يتم فيه نقل الأيونات كهربائيًا لحماية الإكسسوار؟', referenceAnswer: 'الطلاء الأيوني' },
      { id: 'q5_2', bank: 'الإكسسوارات النسائية', question: 'الساعات التي تتحمل ضغط مياه 3 ATM مناسبة لأي نوع من الاستخدام؟', referenceAnswer: 'للاستخدامات الخفيفة مثل غسل اليدين' },
      { id: 'q5_3', bank: 'العناية بالإكسسوارات', question: 'ما السبب الأكثر شيوعًا لتغيّر لون الإكسسوارات مع الاستخدام؟', referenceAnswer: 'طريقة الاستخدام والتعرض للمواد الكيميائية' },
    ],
    practicalEvalSkills: [
      { id: 'd5_s1', label: 'تقديم وشرح مميزات الإكسسوارات الرجالية والنسائية', category: 'products' },
      { id: 'd5_s2', label: 'توضيح تعليمات العناية وسياسات الضمان المعتمدة بدقة', category: 'products' },
      { id: 'd5_s3', label: 'تطبيق البيع التكميلي بين العطور والإكسسوارات', category: 'sales' },
    ],
  },

  // ================= DAY 6 =================
  {
    day: 6,
    stageId: 2,
    title: 'الهدايا وأجهزة التعطير',
    objective: 'تأهيل البائع لتقديم حلول متكاملة للعملاء الباحثين عن الهدايا أو منتجات التعطير.',
    skillCategory: 'products',
    trainingTasks: [
      { id: 'd6_t1', kind: 'training', title: 'التعرف على أطقم الهدايا وفئاتها.' },
      { id: 'd6_t2', kind: 'training', title: 'فهم كيفية اختيار الهدية وفق المناسبة والشخص والميزانية.' },
      { id: 'd6_t3', kind: 'training', title: 'التعرف على طرق تجهيز وتقديم الهدايا.' },
      { id: 'd6_t4', kind: 'training', title: 'التعرف على أنواع أجهزة التعطير.' },
      { id: 'd6_t5', kind: 'training', title: 'فهم الاختلافات بين الأجهزة ومواصفاتها.' },
      { id: 'd6_t6', kind: 'training', title: 'التعرف على طرق التشغيل والاستخدام الصحيح.' },
      { id: 'd6_t7', kind: 'training', title: 'اختيار الجهاز المناسب وفق احتياج العميل والمساحة.' },
      { id: 'd6_t8', kind: 'training', title: 'التعرف على منتجات التعطير والمنتجات المكملة.' },
      { id: 'd6_t9', kind: 'training', title: 'شرح تعليمات الاستخدام والصيانة والضمان وفق المصادر المعتمدة.' },
      { id: 'd6_t10', kind: 'training', title: 'مراجعة فئات المنتجات التي تمت دراستها خلال الأيام السابقة.' },
    ],
    practicalTasks: [
      { id: 'd6_p1', kind: 'practical', title: 'ترشيح هدية لثلاث مناسبات مختلفة.' },
      { id: 'd6_p2', kind: 'practical', title: 'تجهيز هدية وفق معايير درعه.' },
      { id: 'd6_p3', kind: 'practical', title: 'تشغيل أحد أجهزة التعطير وشرح استخدامه.' },
      { id: 'd6_p4', kind: 'practical', title: 'تنفيذ سيناريو بيع جهاز تعطير مع المنتج المكمل المناسب.' },
      { id: 'd6_p5', kind: 'practical', title: 'تنفيذ مراجعة عملية شاملة لفئات المنتجات.' },
    ],
    academyCourses: ['الهدايا', 'أجهزة التعطير'],
    expectedOutcome: 'أن يستطيع البائع التعامل مع جميع فئات المنتجات الأساسية داخل المعرض.',
    oralQuestions: [
      { id: 'q6_1', bank: 'الهدايا', question: 'كم مقاس متوفر من صناديق «درعه آرت»؟', referenceAnswer: 'ثلاثة مقاسات' },
      { id: 'q6_2', bank: 'الهدايا', question: 'معطر الجسم في الأطقم النسائية يُستخدم بعد اللوشن لثبات أقوى؟', referenceAnswer: 'صح' },
      { id: 'q6_3', bank: 'أجهزة التعطير', question: 'هل من الصحيح نصيحة العميل بتنظيف جهاز التعطير مرة واحدة فقط كل سنة؟', referenceAnswer: 'خطأ (نصيحة خاطئة)' },
    ],
    practicalEvalSkills: [
      { id: 'd6_s1', label: 'ترشيح وتجهيز الهدايا وفق المناسبة ومعايير درعه', category: 'products' },
      { id: 'd6_s2', label: 'تشغيل وشرح أجهزة التعطير واختيار الجهاز المناسب للمساحة', category: 'products' },
      { id: 'd6_s3', label: 'الربط الشامل بين جميع فئات المنتجات في المعرض', category: 'products' },
    ],
  },

  // ================= DAY 7 =================
  {
    day: 7,
    stageId: 3,
    title: 'مهارات البيع وإدارة العملية البيعية',
    objective: 'تأهيل البائع لإدارة العملية البيعية بصورة احترافية من استقبال العميل حتى إتمام البيع.',
    skillCategory: 'sales',
    trainingTasks: [
      { id: 'd7_t1', kind: 'training', title: 'التدريب على خطوات البيع الست المعتمدة في درعه.' },
      { id: 'd7_t2', kind: 'training', title: 'الاستقبال والترحيب بالعميل.' },
      { id: 'd7_t3', kind: 'training', title: 'بناء العلاقة والثقة مع العميل.' },
      { id: 'd7_t4', kind: 'training', title: 'استخدام الأسئلة المفتوحة والمغلقة.' },
      { id: 'd7_t5', kind: 'training', title: 'الاستماع الفعال.' },
      { id: 'd7_t6', kind: 'training', title: 'استكشاف احتياجات العميل.' },
      { id: 'd7_t7', kind: 'training', title: 'تحديد ذوق العميل وميزانيته واستخدامه للمنتج.' },
      { id: 'd7_t8', kind: 'training', title: 'ترشيح المنتجات المناسبة.' },
      { id: 'd7_t9', kind: 'training', title: 'تقديم خصائص المنتجات وتحويلها إلى فوائد.' },
      { id: 'd7_t10', kind: 'training', title: 'التعامل مع الاعتراضات البيعية.' },
      { id: 'd7_t11', kind: 'training', title: 'قراءة إشارات الشراء.' },
      { id: 'd7_t12', kind: 'training', title: 'اختيار أسلوب الإغلاق المناسب.' },
      { id: 'd7_t13', kind: 'training', title: 'إنهاء العملية البيعية وتوديع العميل بصورة احترافية.' },
    ],
    practicalTasks: [
      { id: 'd7_p1', kind: 'practical', title: 'تمثيل دور (1): عميل لديه احتياج واضح.' },
      { id: 'd7_p2', kind: 'practical', title: 'تمثيل دور (2): عميل متردد ولا يعرف ما يريد.' },
      { id: 'd7_p3', kind: 'practical', title: 'تمثيل دور (3): عميل لديه اعتراض على السعر أو المنتج.' },
      { id: 'd7_p4', kind: 'practical', title: 'إدارة عمليات بيع فعلية تحت ملاحظة بائع النخبة.' },
    ],
    academyCourses: ['بيع كمحترف'],
    expectedOutcome: 'أن يستطيع البائع إدارة عملية بيعية متكاملة مع تدخل محدود من بائع النخبة.',
    oralQuestions: [
      { id: 'q7_1', bank: 'بيع كمحترف', question: 'تقنية FAB في عرض المنتج تتضمن ماذا؟', referenceAnswer: 'الخصائص – المزايا – الفوائد' },
      { id: 'q7_2', bank: 'التواصل والبيع', question: 'لماذا نستخدم الأسئلة المفتوحة مع العميل؟', referenceAnswer: 'للحصول على تفاصيل وشرح أعمق لاحتياجه' },
      { id: 'q7_3', bank: 'البيع المتقدم', question: 'المقصود بالإقناع في البيع هو الضغط على العميل أم توضيح القيمة وارتباطها باحتياجه؟', referenceAnswer: 'توضيح القيمة وارتباطها باحتياج العميل' },
    ],
    practicalEvalSkills: [
      { id: 'd7_s1', label: 'الاستقبال واكتشاف الاحتياج بالأسئلة المفتوحة والاستماع الفعال', category: 'sales' },
      { id: 'd7_s2', label: 'تحويل خصائص المنتج إلى فوائد مناسبة للعميل', category: 'sales' },
      { id: 'd7_s3', label: 'معالجة الاعتراضات وقراءة إشارات الشراء وإغلاق البيع باحترافية', category: 'sales' },
    ],
  },

  // ================= DAY 8 =================
  {
    day: 8,
    stageId: 3,
    title: 'تجربة العملاء وتطوير الأداء البيعي',
    objective: 'تطوير قدرة البائع على تقديم تجربة عملاء مميزة وتحقيق الاستفادة المثلى من الفرص البيعية.',
    skillCategory: 'customer_service',
    trainingTasks: [
      { id: 'd8_t1', kind: 'training', title: 'التعرف على معايير تجربة العملاء في درعه.' },
      { id: 'd8_t2', kind: 'training', title: 'التعامل مع أنماط العملاء المختلفة.' },
      { id: 'd8_t3', kind: 'training', title: 'التعامل مع العميل المتردد.' },
      { id: 'd8_t4', kind: 'training', title: 'التعامل مع العميل المستعجل.' },
      { id: 'd8_t5', kind: 'training', title: 'التعامل مع العميل الغاضب.' },
      { id: 'd8_t6', kind: 'training', title: 'التعامل مع الشكاوى بطريقة احترافية.' },
      { id: 'd8_t7', kind: 'training', title: 'التعامل مع طلبات الاستبدال والاسترجاع وفق السياسة المعتمدة.' },
      { id: 'd8_t8', kind: 'training', title: 'التدريب على البيع الإضافي Up-selling.' },
      { id: 'd8_t9', kind: 'training', title: 'التدريب على البيع التكميلي Cross-selling.' },
      { id: 'd8_t10', kind: 'training', title: 'فهم متوسط قيمة الفاتورة.' },
      { id: 'd8_t11', kind: 'training', title: 'فهم متوسط عدد القطع في الفاتورة.' },
      { id: 'd8_t12', kind: 'training', title: 'تقديم المنتجات المكملة دون الضغط على العميل.' },
      { id: 'd8_t13', kind: 'training', title: 'التعرف على معايير العميل السري المعتمدة.' },
    ],
    practicalTasks: [
      { id: 'd8_p1', kind: 'practical', title: 'محاكاة التعامل مع شكوى عميل.' },
      { id: 'd8_p2', kind: 'practical', title: 'محاكاة التعامل مع اعتراض على السعر.' },
      { id: 'd8_p3', kind: 'practical', title: 'تنفيذ سيناريو بيع إضافي (Up-selling).' },
      { id: 'd8_p4', kind: 'practical', title: 'تنفيذ سيناريو بيع تكميلي (Cross-selling).' },
      { id: 'd8_p5', kind: 'practical', title: 'ممارسة البيع الفعلي ومراجعة فرص تطوير الفاتورة مع بائع النخبة.' },
    ],
    academyCourses: ['تجربة العملاء'],
    expectedOutcome: 'أن يستطيع البائع تقديم تجربة عملاء مميزة، وإدارة الاعتراضات، وتطوير قيمة العملية البيعية وفق احتياج العميل.',
    oralQuestions: [
      { id: 'q8_1', bank: 'التواصل وتجربة العملاء', question: 'ما هي أول خطوة للتعامل مع عميل غاضب؟', referenceAnswer: 'سماعه للآخر دون مقاطعة' },
      { id: 'q8_2', bank: 'تجربة العملاء', question: 'في مرحلة التعاطف مع العميل، ما الذي يجب أن يظهر من البائع؟', referenceAnswer: 'الاهتمام الحقيقي' },
      { id: 'q8_3', bank: 'السياسات وتجربة العملاء', question: 'ما هو الشرط الأساسي عند طلب العميل الاستبدال وفق السياسة المعتمدة؟', referenceAnswer: 'وجود الفاتورة وأن يكون المنتج مغلفًا بحالته الأصلية خلال المدة المعتمدة' },
    ],
    practicalEvalSkills: [
      { id: 'd8_s1', label: 'التعامل الاحترافي مع الشكاوى وأنماط العملاء المختلفة', category: 'customer_service' },
      { id: 'd8_s2', label: 'تطبيق البيع الإضافي (Up-selling) والتكميلي (Cross-selling) دون ضغط', category: 'sales' },
      { id: 'd8_s3', label: 'تطبيق معايير تجربة العملاء وسياسة الاستبدال والاسترجاع المعتمدة', category: 'customer_service' },
    ],
  },

  // ================= DAY 9 =================
  {
    day: 9,
    stageId: 4,
    title: 'شاشة المعارض ومكافآتي والفواتير',
    objective: 'تمكين البائع من استخدام شاشة المعارض وتنفيذ العمليات البيعية والتعامل مع بيانات العملاء بطريقة صحيحة.',
    skillCategory: 'operations',
    trainingTasks: [
      { id: 'd9_t1', kind: 'training', title: 'التعرف على واجهة شاشة المعارض.' },
      { id: 'd9_t2', kind: 'training', title: 'البحث عن المنتجات والاستعلام عن الأسعار.' },
      { id: 'd9_t3', kind: 'training', title: 'التعرف على العروض والخصومات المعتمدة.' },
      { id: 'd9_t4', kind: 'training', title: 'التعرف على برنامج مكافآتي وتصنيفات العملاء ومميزات كل تصنيف.' },
      { id: 'd9_t5', kind: 'training', title: 'البحث عن بيانات العميل وتسجيل عميل جديد.' },
      { id: 'd9_t6', kind: 'training', title: 'إضافة العميل إلى الفاتورة وإضافة المنتجات إلى الفاتورة.' },
      { id: 'd9_t7', kind: 'training', title: 'التعامل مع العروض والخصومات وفق الصلاحيات.' },
      { id: 'd9_t8', kind: 'training', title: 'اختيار طريقة الدفع وإنشاء الفاتورة ومراجعة بياناتها.' },
      { id: 'd9_t9', kind: 'training', title: 'التعرف على الإجراءات الصحيحة عند حدوث خطأ في الفاتورة.' },
      { id: 'd9_t10', kind: 'training', title: 'الالتزام بضوابط التعامل مع بيانات العملاء.' },
    ],
    practicalTasks: [
      { id: 'd9_p1', kind: 'practical', title: 'البحث عن مجموعة من المنتجات وأسعارها.' },
      { id: 'd9_p2', kind: 'practical', title: 'البحث عن عميل مسجل ومحاكاة تسجيل عميل جديد.' },
      { id: 'd9_p3', kind: 'practical', title: 'إنشاء فاتورة وإضافة العميل إليها.' },
      { id: 'd9_p4', kind: 'practical', title: 'إنشاء فاتورة تشمل أكثر من منتج وتنفيذ سيناريو يتضمن عرضًا أو خصمًا معتمدًا.' },
      { id: 'd9_p5', kind: 'practical', title: 'إصدار فواتير فعلية تحت إشراف المسؤول المخول ووفق الصلاحيات المتاحة.' },
    ],
    academyCourses: ['أنظمة التشغيل'],
    expectedOutcome: 'أن يستطيع البائع استخدام شاشة المعارض وإنشاء فاتورة صحيحة وإضافة بيانات العميل والتعامل مع برنامج مكافآتي.',
    oralQuestions: [
      { id: 'q9_1', bank: 'برنامج مكافآتي', question: 'ما هو الشرط الأساسي لتسجيل العميل في برنامج مكافآتي؟', referenceAnswer: 'رقم الجوال (وفق شروط البرنامج المعتمدة)' },
      { id: 'q9_2', bank: 'أنظمة التشغيل', question: 'ما الخطوات الأساسية لمراجعة الفاتورة قبل اعتمادها وإصدارها؟', referenceAnswer: 'مراجعة بيانات العميل والمنتجات والأسعار والعروض وطريقة الدفع' },
      { id: 'q9_3', bank: 'أنظمة التشغيل', question: 'ما التصرف الصحيح عند حدوث خطأ في فاتورة؟', referenceAnswer: 'اتباع الإجراء المعتمد ومراجعة المسؤول المخول وفق الصلاحيات' },
    ],
    practicalEvalSkills: [
      { id: 'd9_s1', label: 'استخدام شاشة المعارض والبحث عن المنتجات والأسعار والعروض', category: 'operations' },
      { id: 'd9_s2', label: 'البحث عن العميل وتسجيله في برنامج مكافآتي وربطه بالفاتورة', category: 'operations' },
      { id: 'd9_s3', label: 'إصدار فاتورة صحيحة ومراجعتها وفق الصلاحيات المعتمدة', category: 'operations' },
    ],
  },

  // ================= DAY 10 =================
  {
    day: 10,
    stageId: 4,
    title: 'الكاش والشبكة والإيداعات',
    objective: 'تأهيل البائع لفهم وتنفيذ الإجراءات المالية المرتبطة بالعمل داخل المعرض.',
    skillCategory: 'operations',
    trainingTasks: [
      { id: 'd10_t1', kind: 'training', title: 'التعرف على سياسة التعامل مع الكاش وإجراءات الدفع النقدي.' },
      { id: 'd10_t2', kind: 'training', title: 'إجراءات الدفع الإلكتروني واستخدام أجهزة الشبكة وطرق سحب الشبكة المعتمدة.' },
      { id: 'd10_t3', kind: 'training', title: 'التعامل مع العمليات غير الناجحة ومطابقة العمليات المالية.' },
      { id: 'd10_t4', kind: 'training', title: 'التعرف على إجراءات الإيداعات.' },
      { id: 'd10_t5', kind: 'training', title: 'التعامل مع حالات العجز والزيادة وإجراءات التسليم والاستلام.' },
      { id: 'd10_t6', kind: 'training', title: 'فهم الصلاحيات والمسؤوليات المالية والمخالفات المالية وطرق تجنبها.' },
      { id: 'd10_t7', kind: 'training', title: 'التعرف على آلية الإبلاغ عند حدوث مشكلة مالية.' },
    ],
    practicalTasks: [
      { id: 'd10_p1', kind: 'practical', title: 'محاكاة عملية دفع نقدي ومحاكاة عملية دفع إلكتروني.' },
      { id: 'd10_p2', kind: 'practical', title: 'مشاهدة وتنفيذ إجراءات سحب الشبكة وفق الصلاحيات.' },
      { id: 'd10_p3', kind: 'practical', title: 'المشاركة في مراجعة المطابقة المالية ومشاهدة إجراءات تجهيز الإيداعات.' },
      { id: 'd10_p4', kind: 'practical', title: 'مناقشة حالات افتراضية للعجز والزيادة وفشل عمليات الدفع.' },
    ],
    academyCourses: ['أنظمة التشغيل'],
    expectedOutcome: 'أن يفهم البائع الإجراءات المالية ويستطيع تنفيذ المهام المصرح له بها بصورة صحيحة.',
    importantNote: 'ضابط إلزامي: لا يُسمح للبائع بتنفيذ أي إجراء مالي فعلي خارج صلاحياته أو دون إشراف الشخص المخول.',
    oralQuestions: [
      { id: 'q10_1', bank: 'أنظمة التشغيل', question: 'ما الفرق بين تقرير X Report وتقرير Z Report؟', referenceAnswer: 'X Report لمبيعات الوردية الحالية، و Z Report لمبيعات آخر وردية تم إغلاقها' },
      { id: 'q10_2', bank: 'أنظمة التشغيل', question: 'متى يتم استخدام خانة جرد الصندوق في النظام؟', referenceAnswer: 'عند إنهاء الوردية' },
      { id: 'q10_3', bank: 'الإجراءات المالية', question: 'ما التصرف الصحيح عند فشل عملية دفع بالشبكة أو ملاحظة عجز/زيادة؟', referenceAnswer: 'التحقق من المطابقة والإبلاغ الفوري للمسؤول المخول وفق الإجراءات المعتمدة' },
    ],
    practicalEvalSkills: [
      { id: 'd10_s1', label: 'إجراءات الدفع النقدي والإلكتروني وسحب الشبكة وفق الصلاحيات', category: 'operations' },
      { id: 'd10_s2', label: 'فهم المطابقة المالية والإيداعات وحالات العجز والزيادة', category: 'operations' },
      { id: 'd10_s3', label: 'الالتزام الكامل بحدود الصلاحيات المالية وآلية الإبلاغ', category: 'compliance' },
    ],
  },

  // ================= DAY 11 =================
  {
    day: 11,
    stageId: 4,
    title: 'المخزون والجرد والعرض المرئي',
    objective: 'تأهيل البائع للمحافظة على المخزون والالتزام بمعايير عرض المنتجات داخل معارض درعه.',
    skillCategory: 'operations',
    trainingTasks: [
      { id: 'd11_t1', kind: 'training', title: 'التعرف على إجراءات استلام البضائع ومطابقة المنتجات والكميات.' },
      { id: 'd11_t2', kind: 'training', title: 'ترتيب المنتجات داخل المخزن وإجراءات الجرد.' },
      { id: 'd11_t3', kind: 'training', title: 'التعامل مع حالات العجز والزيادة وإجراءات التعامل مع المنتجات التالفة.' },
      { id: 'd11_t4', kind: 'training', title: 'التعرف على سياسة التسترات وضوابط فتح التسترات والتعميدات المطلوبة.' },
      { id: 'd11_t5', kind: 'training', title: 'التعرف على مفهوم العرض المرئي (Visual Merchandising) وترتيب المنتجات وفق المخططات المعتمدة.' },
      { id: 'd11_t6', kind: 'training', title: 'الالتزام بتوزيع العلامات التجارية داخل مناطق العرض والتأكد من صحة الأسعار والعروض الظاهرة.' },
      { id: 'd11_t7', kind: 'training', title: 'المحافظة على نظافة المنتجات والأرفف ومراجعة النواقص وإعادة تعبئة مناطق العرض.' },
    ],
    practicalTasks: [
      { id: 'd11_p1', kind: 'practical', title: 'تنفيذ جرد تدريبي لمجموعة من المنتجات ومقارنة الكميات الفعلية بالمسجلة.' },
      { id: 'd11_p2', kind: 'practical', title: 'ترتيب جزء من المخزن وفق المعايير المعتمدة.' },
      { id: 'd11_p3', kind: 'practical', title: 'إعادة ترتيب أحد أقسام العرض وفق المخطط المعتمد.' },
      { id: 'd11_p4', kind: 'practical', title: 'مراجعة حالة التسترات واكتشاف أخطاء العرض المرئي وتصحيحها.' },
    ],
    academyCourses: [],
    expectedOutcome: 'أن يستطيع البائع المشاركة في عمليات الجرد والمحافظة على المخزون وتنفيذ معايير العرض المرئي داخل المعرض.',
    oralQuestions: [
      { id: 'q11_1', bank: 'أنظمة التشغيل والمخزون', question: 'متى يتغير رصيد التسترات في النظام؟', referenceAnswer: 'بعد التحويل والشحن وفق الإجراءات المعتمدة' },
      { id: 'q11_2', bank: 'السياسات والمخزون', question: 'هل يجوز استخدام المستودع لتخزين أغراض شخصية للبائعين؟', referenceAnswer: 'خطأ (ممنوع وفق السياسات المعتمدة)' },
      { id: 'q11_3', bank: 'العرض المرئي', question: 'ما العناصر الأساسية التي يجب مراجعتها يوميًا في مناطق العرض المرئي؟', referenceAnswer: 'الترتيب وفق المخطط المعتمد، صحة الأسعار والعروض، النظافة، وتعبئة النواقص' },
    ],
    practicalEvalSkills: [
      { id: 'd11_s1', label: 'تنفيذ الجرد التدريبي ومطابقة الكميات وترتيب المخزن', category: 'operations' },
      { id: 'd11_s2', label: 'تطبيق معايير العرض المرئي ومراجعة الأسعار والنواقص', category: 'operations' },
      { id: 'd11_s3', label: 'الالتزام بسياسة التسترات والتعامل مع التالف وفق الضوابط', category: 'compliance' },
    ],
  },

  // ================= DAY 12 =================
  {
    day: 12,
    stageId: 4,
    title: 'نظام ERM والسياسات الرقابية',
    objective: 'تمكين البائع من متابعة أدائه وفهم جميع الضوابط الرقابية المتعلقة بعمله.',
    skillCategory: 'compliance',
    trainingTasks: [
      { id: 'd12_t1', kind: 'training', section: 'نظام ERM', title: 'تسجيل الحضور والانصراف والتعرف على المستهدفات البيعية.' },
      { id: 'd12_t2', kind: 'training', section: 'نظام ERM', title: 'متابعة المبيعات الشخصية وقراءة نسب تحقيق المستهدف وفق الصلاحيات المتاحة.' },
      { id: 'd12_t3', kind: 'training', section: 'نظام ERM', title: 'فهم مؤشرات الأداء البيعي والعلاقة بين الأداء الشخصي ونتائج المعرض.' },
      { id: 'd12_t4', kind: 'training', section: 'نظام ERM', title: 'التعرف على آلية متابعة الملاحظات والتعليمات على النظام.' },
      { id: 'd12_t5', kind: 'training', section: 'السياسات الرقابية', title: 'مخالفات الحضور والانصراف، ومخالفات الزي والمظهر الشخصي، والمخالفات السلوكية.' },
      { id: 'd12_t6', kind: 'training', section: 'السياسات الرقابية', title: 'مخالفات التعامل مع العملاء، ومخالفات الفواتير والخصومات، والمخالفات المالية.' },
      { id: 'd12_t7', kind: 'training', section: 'السياسات الرقابية', title: 'مخالفات المخزون والجرد، ومخالفات التسترات، والعرض المرئي، والنظافة والترتيب، والإجراءات التشغيلية.' },
      { id: 'd12_t8', kind: 'training', section: 'السياسات الرقابية', title: 'توضيح الممارسات الصحيحة وغير المسموح بها وآلية الإبلاغ والتصعيد وفق اللوائح الرسمية.' },
    ],
    practicalTasks: [
      { id: 'd12_p1', kind: 'practical', title: 'الدخول إلى ERM ومراجعة المؤشرات المتاحة وتوضيح نسبة تحقيق المستهدف.' },
      { id: 'd12_p2', kind: 'practical', title: 'تنفيذ جولة رقابية تدريبية داخل المعرض.' },
      { id: 'd12_p3', kind: 'practical', title: 'اكتشاف ممارسات خاطئة من خلال سيناريوهات افتراضية وتحديد الإجراء الصحيح لكل حالة.' },
    ],
    academyCourses: ['السياسات والإجراءات'],
    expectedOutcome: 'أن يستطيع البائع متابعة أدائه وفهم مسؤولياته الرقابية وتجنب المخالفات أثناء العمل.',
    importantNote: 'مرجعية رسمية: ترتبط جميع فئات المخالفات والسياسات باللائحة الرقابية المعتمدة من شركة درعه ولا يتم اختراع مخالفات أو عقوبات من خارج المصادر الرسمية.',
    oralQuestions: [
      { id: 'q12_1', bank: 'سياسات الشركة', question: 'في حال دخول العميل إلى المعرض أثناء إجراء البائع مكالمة هاتفية، ما الإجراء الصحيح؟', referenceAnswer: 'إنهاء المكالمة فورًا والانتباه مع العميل' },
      { id: 'q12_2', bank: 'سياسات الشركة', question: 'هل يُسمح بالجلوس في الفرع أثناء تواجد العميل أو استخدام منتجات من خارج درعه؟', referenceAnswer: 'خطأ (غير مسموح وفق السياسات المعتمدة)' },
      { id: 'q12_3', bank: 'سياسات الشركة', question: 'ما التسلسل الصحيح عند وجود استفسار أو خصم غير واضح في المعاملات الإدارية؟', referenceAnswer: 'استفسار ثم شكوى ثم تظلم عبر القنوات المعتمدة' },
    ],
    practicalEvalSkills: [
      { id: 'd12_s1', label: 'استخدام نظام ERM لقراءة المستهدفات ومؤشرات الأداء الشخصي', category: 'operations' },
      { id: 'd12_s2', label: 'الوعي الكامل بفئات المخالفات الرقابية وتجنبها ميدانيًا', category: 'compliance' },
      { id: 'd12_s3', label: 'معرفة آلية الإبلاغ والتصعيد الرسمية للملاحظات', category: 'compliance' },
    ],
  },

  // ================= DAY 13 =================
  {
    day: 13,
    stageId: 5,
    title: 'التطبيق الميداني الشامل',
    objective: 'قياس قدرة البائع على تنفيذ مهام العمل اليومية بصورة شبه مستقلة — لا تُقدم موضوعات تدريبية جديدة في هذا اليوم، ويتحول دور بائع النخبة إلى الملاحظة والتوجيه.',
    skillCategory: 'sales',
    isFullPracticeDay: true,
    trainingTasks: [
      { id: 'd13_t1', kind: 'training', title: 'تسجيل الحضور والاستعداد للعمل ومراجعة المظهر الشخصي.' },
      { id: 'd13_t2', kind: 'training', title: 'تجهيز منطقة العمل ومراجعة ترتيب المنتجات ونظافتها ومتابعة الأرقام والمستهدفات.' },
      { id: 'd13_t3', kind: 'training', title: 'دور بائع النخبة: مراقبة الأداء وتسجيل الأخطاء وقياس مستوى الاستقلالية وتقديم تغذية راجعة نهاية اليوم.' },
    ],
    practicalTasks: [
      { id: 'd13_p1', kind: 'practical', title: 'استقبال العملاء واستكشاف احتياجاتهم وترشيح المنتجات من الفئات المختلفة.' },
      { id: 'd13_p2', kind: 'practical', title: 'التعامل مع الاعتراضات وتطبيق البيع الإضافي والتكميلي وإغلاق العمليات البيعية.' },
      { id: 'd13_p3', kind: 'practical', title: 'استخدام شاشة المعارض وإضافة العملاء إلى الفواتير وإصدار الفواتير وفق الصلاحيات.' },
      { id: 'd13_p4', kind: 'practical', title: 'تطبيق الإجراءات المالية المسموح بها والمحافظة على المخزون والعرض المرئي والالتزام بالسياسات الرقابية.' },
    ],
    academyCourses: [],
    expectedOutcome: 'تكوين صورة واضحة عن مستوى جاهزية البائع وتحديد الفجوات التي تحتاج إلى معالجة قبل الاختبار النهائي.',
    importantNote: 'لا يتم تقديم موضوعات جديدة في اليوم الثالث عشر؛ يراقب بائع النخبة الأداء ويتدخل فقط عند الحاجة أو لمنع خطأ مؤثر.',
    oralQuestions: [
      { id: 'q13_1', bank: 'التطبيق الشامل', question: 'اذكر خطوات إدارة عميل متردد من لحظة الاستقبال حتى إغلاق الفاتورة.', referenceAnswer: 'ترحيب ← اكتشاف احتياج ← ترشيح 3 خيارات ← معالجة الاعتراض ← بيع مكمل ← إغلاق ومكافآتي' },
      { id: 'q13_2', bank: 'التطبيق الشامل', question: 'ما أبرز خطأ لاحظته على نفسك اليوم وكيف ستتجنبه غدًا؟', referenceAnswer: 'تقييم ذاتي موضوعي من البائع الجديد' },
      { id: 'q13_3', bank: 'التطبيق الشامل', question: 'ما الضوابط التي يجب مراجعتها قبل تسليم الوردية؟', referenceAnswer: 'النظافة والترتيب، النواقص، التسترات، ومطابقة العمليات وفق الصلاحيات' },
    ],
    practicalEvalSkills: [
      { id: 'd13_s1', label: 'الاستقلالية في استقبال العملاء وإدارة العملية البيعية كاملة', category: 'sales' },
      { id: 'd13_s2', label: 'الدقة في شاشة المعارض والفواتير والإجراءات المالية المصرح بها', category: 'operations' },
      { id: 'd13_s3', label: 'الالتزام بالعرض المرئي والمخزون والسياسات الرقابية طوال الوردية', category: 'compliance' },
    ],
  },

  // ================= DAY 14 =================
  {
    day: 14,
    stageId: 5,
    title: 'معالجة الفجوات والتقييم التجريبي',
    objective: 'معالجة نقاط الضعف الفردية والاستعداد للاختبار النهائي؛ يختلف محتوى هذا اليوم من بائع إلى آخر بناءً على نتائج الأيام 1–13.',
    skillCategory: 'sales',
    isGapDay: true,
    trainingTasks: [
      { id: 'd14_t1', kind: 'training', title: 'مراجعة ملخص نتائج الأيام من 1 إلى 13 وتحديد المحاور التي تحتاج إلى مراجعة.' },
      { id: 'd14_t2', kind: 'training', title: 'تسجيل كل فجوة تدريبية (الوصف، النشاط المطلوب، المستوى قبل وبعد التدريب).' },
    ],
    practicalTasks: [
      { id: 'd14_p1', kind: 'practical', title: 'إعادة التدريب على المحاور المحددة فقط.' },
      { id: 'd14_p2', kind: 'practical', title: 'تنفيذ تمثيلات أدوار مرتبطة بنقاط الضعف وإعادة تنفيذ الإجراءات التشغيلية غير المتقنة.' },
      { id: 'd14_p3', kind: 'practical', title: 'تنفيذ تقييم نظري وعملي تجريبي وتسجيل مدى جاهزية البائع للاختبار النهائي.' },
    ],
    academyCourses: [],
    expectedOutcome: 'معالجة الفجوات التدريبية قدر الإمكان قبل انتقال البائع إلى مرحلة التقييم النهائي في اليوم الخامس عشر.',
    oralQuestions: [
      { id: 'q14_1', bank: 'مراجعة الفجوات', question: 'أسئلة شفهية موجهة خصيصًا على المحاور التي ظهر فيها ضعف خلال الأيام 1–13.', referenceAnswer: 'حسب الفجوات الفردية المسجلة للبائع' },
      { id: 'q14_2', bank: 'مراجعة الفجوات', question: 'مراجعة عمليّة لسيناريو اعتراض أو إجراء تشغيلي كان يحتاج إلى تحسين.', referenceAnswer: 'تطبيق صحيح ومستقل بعد المعالجة' },
      { id: 'q14_3', bank: 'مراجعة الفجوات', question: 'التحقق من الجاهزية للاختبار النظري (قسم التدريب) والعملي (مشرف المبيعات).', referenceAnswer: 'استعداد كامل لحد الاجتياز 80% في كل اختبار' },
    ],
    practicalEvalSkills: [
      { id: 'd14_s1', label: 'معالجة الفجوات المعرفية والمهارية المحددة', category: 'products' },
      { id: 'd14_s2', label: 'أداء التقييم النظري والعملي التجريبي', category: 'sales' },
      { id: 'd14_s3', label: 'الجاهزية الفعلية لدخول تقييم اليوم الخامس عشر', category: 'operations' },
    ],
  },

  // ================= DAY 15 =================
  {
    day: 15,
    stageId: 5,
    title: 'التقييم النهائي واعتماد الجاهزية',
    objective: 'التحقق من جاهزية البائع لمباشرة العمل داخل معرضه بصورة مستقلة عبر اختبارين منفصلين (نظري 80% فأكثر + عملي 80% فأكثر).',
    skillCategory: 'sales',
    isFinalEvalDay: true,
    trainingTasks: [
      { id: 'd15_t1', kind: 'training', title: 'إجراء الاختبار النظري المعتمد من قسم التدريب والتطوير (حد الاجتياز 80% مستقلًا).' },
      { id: 'd15_t2', kind: 'training', title: 'إجراء الاختبار العملي الميداني بواسطة مشرف المبيعات على المحاور التسعة (حد الاجتياز 80% مستقلًا).' },
    ],
    practicalTasks: [
      { id: 'd15_p1', kind: 'practical', title: 'اعتماد نتيجة الاختبارين واتخاذ قرار الجاهزية أو فتح أسبوع التأهيل الإضافي.' },
    ],
    academyCourses: [],
    expectedOutcome: 'اعتماد جاهزية البائع («جاهز للبيع») عند اجتياز الاختبارين بنسبة 80% فأكثر لكل منهما بشكل مستقل، أو فتح أسبوع التأهيل الإضافي وفق المسار المحدد.',
    importantNote: 'قاعدة ثابتة: يجب اجتياز الاختبار النظري (≥80%) والاختبار العملي (≥80%) بصورة مستقلة تمامًا؛ لا يُحتسب متوسط الاختبارين لتعويض الرسوب في أحدهما، ولا يُغني إكمال المهام اليومية عن التقييم النهائي.',
    oralQuestions: [],
    practicalEvalSkills: [],
  },
]

export const VOICE_GUIDE_SCRIPT_15 =
  'مرحبًا بكم في منصة تأهيل البائع الجديد في أكاديمية درعه 2027. تتكون الرحلة من خمسة عشر يومًا مقسمة إلى خمس مراحل: التعريف والاندماج في اليوم الأول، المعرفة بالمنتجات من اليوم الثاني إلى السادس، المهارات البيعية وتجربة العملاء في اليومين السابع والثامن، الأنظمة التشغيلية والسياسات من اليوم التاسع إلى الثاني عشر، ثم التطبيق الشامل ومعالجة الفجوات والتقييم النهائي من اليوم الثالث عشر إلى الخامس عشر. يعتمد التدريب اليومي على الشرح ثم عرض النموذج الصحيح ثم التطبيق الميداني ثم التصحيح والتقييم. ولا يُعتمد البائع جاهزًا للبيع إلا بعد اجتياز الاختبار النظري لقسم التدريب بنسبة ثمانين بالمئة فأكثر، والاختبار العملي لمشرف المبيعات بنسبة ثمانين بالمئة فأكثر بشكل مستقل، مع إتاحة أسبوع تأهيل إضافي لمعالجة الفجوات عند الحاجة.'
