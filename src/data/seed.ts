import { CURRICULUM_15, DEFAULT_ADDITIONAL_WEEK_SCHEDULE, PRACTICAL_EXAM_AXES } from './curriculum15'
import { computeDailyBehavioralScore, computeWeightedPracticalScore } from './scoring'
import type {
  BehavioralAssessmentEntry,
  BehavioralCriterionId,
  BehavioralRating,
  EliteMentor,
  LegacySixDayRecord,
  NewSeller,
  OnboardingProgram15,
  PracticalExamAttempt,
  Region,
  SavedDailyEval15,
  TaskProgressRecord,
} from './types'

export const REGIONS: Region[] = [
  { id: 'riyadh', name: 'إقليم الرياض', manager: 'م. عبدالرحمن العتيبي (تجريبي)' },
  { id: 'western', name: 'إقليم الغربية', manager: 'أ. طارق الغامدي (تجريبي)' },
  { id: 'eastern', name: 'إقليم الشرقية', manager: 'أ. خالد الدوسري (تجريبي)' },
  { id: 'southern', name: 'إقليم الجنوب', manager: 'أ. سعيد القحطاني (تجريبي)' },
  { id: 'qassim_madinah', name: 'إقليم المدينة والقصيم', manager: 'أ. فهد الحربي (تجريبي)' },
]

export const INITIAL_ELITES: EliteMentor[] = [
  {
    empNo: 'E101',
    name: 'عمر عبدالله الغامدي',
    regionId: 'riyadh',
    regionName: 'إقليم الرياض',
    area: 'شمال الرياض',
    showroomCode: 'M102',
    showroomName: 'معرض النخيل مول – الرياض',
    storeManagerName: 'وليد صالح الدوسري',
    supervisorName: 'بندر ماجد الشمري',
    avgInvoice: 540,
    rating: 4.9,
    graduatedCount: 11,
    specialty: 'العطور والعملية البيعية',
    maxCapacity: 2,
  },
  {
    empNo: 'E102',
    name: 'عبدالله ماجد المطيري',
    regionId: 'riyadh',
    regionName: 'إقليم الرياض',
    area: 'وسط الرياض',
    showroomCode: 'M105',
    showroomName: 'معرض الرياض بارك',
    storeManagerName: 'ماجد ناصر العتيبي',
    supervisorName: 'بندر ماجد الشمري',
    avgInvoice: 515,
    rating: 4.8,
    graduatedCount: 9,
    specialty: 'العود والهدايا والتغليف',
    maxCapacity: 2,
  },
  {
    empNo: 'E103',
    name: 'فيصل فهد الشمري',
    regionId: 'riyadh',
    regionName: 'إقليم الرياض',
    area: 'شرق الرياض',
    showroomCode: 'M107',
    showroomName: 'معرض العثيم مول – خريص',
    storeManagerName: 'عادل راشد الحربي',
    supervisorName: 'تركي سعد العنزي',
    avgInvoice: 495,
    rating: 4.7,
    graduatedCount: 7,
    specialty: 'تجربة العملاء والأصناف ذات الأولوية',
    maxCapacity: 2,
  },
  {
    empNo: 'E104',
    name: 'سارة محمد الدوسري',
    regionId: 'riyadh',
    regionName: 'إقليم الرياض',
    area: 'جنوب الرياض',
    showroomCode: 'M112',
    showroomName: 'معرض القصر مول – الرياض',
    storeManagerName: 'منى خالد السبيعي',
    supervisorName: 'تركي سعد العنزي',
    avgInvoice: 560,
    rating: 4.9,
    graduatedCount: 13,
    specialty: 'الإكسسوارات وبناء الولاء',
    maxCapacity: 2,
  },
  {
    empNo: 'E201',
    name: 'يوسف سعد السبيعي',
    regionId: 'western',
    regionName: 'إقليم الغربية',
    area: 'شمال جدة',
    showroomCode: 'M201',
    showroomName: 'معرض رد سي مول – جدة',
    storeManagerName: 'خالد حسن الزهراني',
    supervisorName: 'نايف خالد الزهراني',
    avgInvoice: 530,
    rating: 4.9,
    graduatedCount: 10,
    specialty: 'استقبال العميل ومعالجة الاعتراضات',
    maxCapacity: 2,
  },
  {
    empNo: 'E202',
    name: 'ريم ناصر الحربي',
    regionId: 'western',
    regionName: 'إقليم الغربية',
    area: 'وسط جدة',
    showroomCode: 'M204',
    showroomName: 'معرض العرب مول – جدة',
    storeManagerName: 'عبير محمد المالكي',
    supervisorName: 'نايف خالد الزهراني',
    avgInvoice: 505,
    rating: 4.8,
    graduatedCount: 8,
    specialty: 'عطور النيش وبرنامج مكافآتي',
    maxCapacity: 2,
  },
  {
    empNo: 'E301',
    name: 'سلطان خالد القحطاني',
    regionId: 'eastern',
    regionName: 'إقليم الشرقية',
    area: 'الخبر والظهران',
    showroomCode: 'M301',
    showroomName: 'معرض الظهران مول',
    storeManagerName: 'طلال فهد الدوسري',
    supervisorName: 'مشعل فهد السبيعي',
    avgInvoice: 525,
    rating: 4.8,
    graduatedCount: 9,
    specialty: 'الهرم العطري والبيع التكميلي',
    maxCapacity: 2,
  },
  {
    empNo: 'E401',
    name: 'أحمد سعيد الشهراني',
    regionId: 'southern',
    regionName: 'إقليم الجنوب',
    area: 'عسير وأبها',
    showroomCode: 'M401',
    showroomName: 'معرض الراشد مول – أبها',
    storeManagerName: 'محمد يحيى عسيري',
    supervisorName: 'عادل حسن عسيري',
    avgInvoice: 480,
    rating: 4.8,
    graduatedCount: 8,
    specialty: 'العود والبخور وتجربة العملاء',
    maxCapacity: 2,
  },
  {
    empNo: 'E501',
    name: 'خالد إبراهيم الرشيدي',
    regionId: 'qassim_madinah',
    regionName: 'إقليم المدينة والقصيم',
    area: 'القصيم وبريدة',
    showroomCode: 'M501',
    showroomName: 'معرض العثيم مول – بريدة',
    storeManagerName: 'صالح عبدالعزيز التميمي',
    supervisorName: 'سلمان صالح التميمي',
    avgInvoice: 510,
    rating: 4.8,
    graduatedCount: 7,
    specialty: 'شاشة المعارض والانضباط التشغيلي',
    maxCapacity: 2,
  },
]

export const INITIAL_NEW_SELLERS: NewSeller[] = [
  {
    empNo: 'N901',
    name: 'تركي ماجد الشهري',
    regionId: 'riyadh',
    regionName: 'إقليم الرياض',
    area: 'شمال الرياض',
    homeShowroom: 'معرض غرناطة مول',
    hireDate: '2026-12-12',
  },
  {
    empNo: 'N902',
    name: 'فجر سليمان الغويري',
    regionId: 'riyadh',
    regionName: 'إقليم الرياض',
    area: 'وسط الرياض',
    homeShowroom: 'معرض الرياض جاليري',
    hireDate: '2026-12-13',
  },
  {
    empNo: 'N903',
    name: 'ياسر فهد العتيبي',
    regionId: 'western',
    regionName: 'إقليم الغربية',
    area: 'شمال جدة',
    homeShowroom: 'معرض الأندلس مول – جدة',
    hireDate: '2026-12-11',
  },
  {
    empNo: 'N904',
    name: 'أمل عبدالرحمن الفياض',
    regionId: 'eastern',
    regionName: 'إقليم الشرقية',
    area: 'الدمام',
    homeShowroom: 'معرض العثيم مول – الدمام',
    hireDate: '2026-12-12',
  },
  {
    empNo: 'N905',
    name: 'راكان سعد القحطاني',
    regionId: 'southern',
    regionName: 'إقليم الجنوب',
    area: 'أبها',
    homeShowroom: 'معرض عسير مول',
    hireDate: '2026-12-12',
  },
]

function markDaysTasks(upToDay: number, status: TaskProgressRecord['status'] = 'independent'): Record<string, TaskProgressRecord> {
  const rec: Record<string, TaskProgressRecord> = {}
  for (const d of CURRICULUM_15) {
    if (d.day > upToDay) continue
    for (const t of [...d.trainingTasks, ...d.practicalTasks]) {
      rec[t.id] = { status, updatedAt: '2026-12-12' }
    }
  }
  return rec
}

function markAcademyUpTo(upToDay: number): Record<string, boolean> {
  const rec: Record<string, boolean> = {}
  for (const d of CURRICULUM_15) {
    if (d.day > upToDay) continue
    for (const c of d.academyCourses) {
      rec[`${d.day}:${c}`] = true
    }
  }
  return rec
}

function makeBehavioral(
  baseScore: 1 | 2 | 3 | 4 | 5,
  overrides?: Partial<Record<BehavioralCriterionId, BehavioralRating>>,
  meta?: Partial<Omit<BehavioralAssessmentEntry, 'ratings' | 'dailyScorePct'>>
): BehavioralAssessmentEntry {
  const ratings: Record<BehavioralCriterionId, BehavioralRating> = {
    respect_others: baseScore,
    accept_feedback: baseScore,
    learning_drive: baseScore,
    initiative_positivity: baseScore,
    teamwork: baseScore,
    accountability: baseScore,
    emotional_control: baseScore,
    professionalism: baseScore,
    ...overrides,
  }
  const calc = computeDailyBehavioralScore(ratings)
  return {
    ratings,
    dailyScorePct: calc.scorePct,
    positiveBehaviors: meta?.positiveBehaviors ?? 'تعامل محترم وهادئ مع العملاء وزملاء المعرض وتفاعل إيجابي مع التوجيه.',
    needsImprovementBehaviors: meta?.needsImprovementBehaviors ?? '',
    observedSituation: meta?.observedSituation ?? '',
    correctiveAction: meta?.correctiveAction ?? '',
    expectedBehavior: meta?.expectedBehavior ?? 'الاستمرار بنفس المستوى المهني وزيادة المبادرة اليومية.',
    additionalNotes: meta?.additionalNotes ?? '',
    resolutionStatus: meta?.resolutionStatus ?? (calc.lowCriteriaIds.length > 0 ? 'open' : 'none'),
    followUpNote: meta?.followUpNote ?? '',
  }
}

function makeEval(
  day: number,
  author: string,
  level: 1 | 2 | 3 | 4,
  opts?: {
    date?: string
    strengths?: string
    devPoint?: string
    notApplicableFirstSkill?: boolean
    customersServed?: number
    coSales?: number
    soloSales?: number
    invoices?: number
    behavioral?: BehavioralAssessmentEntry
  }
): SavedDailyEval15 {
  const def = CURRICULUM_15.find((d) => d.day === day)!
  const practicalSkills: SavedDailyEval15['practicalSkills'] = {}
  def.practicalEvalSkills.forEach((sk, idx) => {
    practicalSkills[sk.id] = opts?.notApplicableFirstSkill && idx === 0 ? 'not_applicable' : level
  })

  const defaultBehScore = (Math.min(5, level + 1)) as 2 | 3 | 4 | 5
  return {
    day,
    savedAt: opts?.date || `2026-12-${String(Math.min(14, day)).padStart(2, '0')} 21:30`,
    author,
    discipline: {
      onTime: 'yes',
      attendanceLogged: 'yes',
      appearance: 'yes',
      professionalBehavior: 'yes',
      policyCompliance: 'yes',
    },
    knowledge: {
      comprehension: level,
      explainOwnWords: level,
      linkToCustomer: level,
      academyCompleted: def.academyCourses.length > 0 ? 'yes' : 'na',
      oralAnswered: level >= 3 ? 3 : 2,
      oralCheckedIds: def.oralQuestions.slice(0, level >= 3 ? 3 : 2).map((q) => q.id),
    },
    practicalSkills,
    customerHandling: {
      greeting: level,
      discovery: day >= 3 ? level : 'not_applicable',
      presentation: day >= 2 ? level : 'not_applicable',
      objections: day >= 7 ? level : 'not_applicable',
    },
    behavioral: opts?.behavioral || makeBehavioral(defaultBehScore),
    practiceMetrics: {
      customersServed: opts?.customersServed ?? 5,
      coSales: opts?.coSales ?? 2,
      soloSales: opts?.soloSales ?? (day >= 7 ? 2 : 0),
      invoicesIssued: opts?.invoices ?? (day >= 9 ? 2 : 0),
      roleplaysDone: 2,
      opsExercisesDone: day >= 9 ? 3 : 1,
    },
    feedback: {
      strengths: opts?.strengths || 'التزام جيد وتفاعل إيجابي مع التوجيه اليومي.',
      mainDevPoint: opts?.devPoint || 'زيادة الثقة في استكشاف الاحتياجات وتنويع الترشيح.',
      errorsFound: level <= 2 ? 'تردد أثناء العرض وطلب مساعدة مباشرة من بائع النخبة.' : '',
      correctiveActions: level <= 2 ? 'إعادة تمثيل الدور وتوضيح الخطوات الصحيحة.' : '',
      nextDayFocus: 'مواصلة التطبيق الميداني ورفع الاستقلالية.',
      additionalNotes: '',
    },
    needsReviewFlag: level === 1,
  }
}

function makePracticalAttempt(
  attempt: 1 | 2,
  date: string,
  evaluatorName: string,
  scoresByAxis: Record<string, number>,
  notes: string,
  gapsToFix: string[]
): PracticalExamAttempt {
  const axisScores: PracticalExamAttempt['axisScores'] = {}
  for (const ax of PRACTICAL_EXAM_AXES) {
    axisScores[ax.id] = {
      score: scoresByAxis[ax.id] ?? 80,
      weight: ax.defaultWeight,
      notes: '',
      errors: (scoresByAxis[ax.id] ?? 80) < 75 ? 'يحتاج إلى تقوية ميدانية' : '',
    }
  }
  const totalScore = computeWeightedPracticalScore(axisScores)
  return {
    attempt,
    date,
    evaluatorName,
    axisScores,
    score: totalScore,
    totalScore,
    gapsToFix,
    notes,
    passed: totalScore >= 80,
  }
}

export function buildInitialPrograms15(): OnboardingProgram15[] {
  // 1. سلطان بندر السبيعي — Day 14 (In Progress, realistic mixed skills, open gaps, pending "لم تتح فرصة للتقييم" skill)
  const p1Tasks = markDaysTasks(13, 'independent')
  p1Tasks['d7_p3'] = { status: 'needs_retraining', updatedAt: '2026-12-07' }
  p1Tasks['d9_p4'] = { status: 'assisted', updatedAt: '2026-12-09' }
  p1Tasks['d10_p3'] = { status: 'no_opportunity', updatedAt: '2026-12-10' }
  p1Tasks['d14_t1'] = { status: 'assisted', updatedAt: '2026-12-14' }

  const p1Evals: Record<number, SavedDailyEval15> = {}
  for (let d = 1; d <= 13; d++) {
    const lvl: 1 | 2 | 3 | 4 = d === 7 || d === 9 ? 2 : d === 13 ? 3 : 3
    let beh: BehavioralAssessmentEntry
    if (d === 7 || d === 8) {
      // Demonstrates consecutive <= 2 on initiative_positivity triggering early-warning alert!
      beh = makeBehavioral(
        4,
        {
          initiative_positivity: 2,
          emotional_control: d === 7 ? 2 : 3,
          teamwork: 'not_observed',
        },
        {
          positiveBehaviors: 'احترام عالٍ للعملاء والزملاء وتقبل هادئ للتوجيه.',
          needsImprovementBehaviors: 'تردد في المبادرة باستقبال العملاء أثناء أوقات الذروة والاعتماد على توجيه النخبة.',
          observedSituation: `في اليوم ${d} انتظر توجيه بائع النخبة ثلاث مرات قبل التوجه لاستقبال عملاء جدد.`,
          correctiveAction: 'تم الاتفاق مع البائع على المبادرة بالترحيب خلال أول 10 ثوانٍ من دخول العميل ومراجعة الأداء نهاية الوردية.',
          expectedBehavior: 'المبادرة التلقائية باستقبال العملاء وتنظيم منطقة التسترات دون انتظار توجيه.',
          resolutionStatus: d === 7 ? 'resolved' : 'open',
          followUpNote: d === 7 ? 'تحسن ملحوظ في التحكم بالانفعالات خلال اليوم التالي.' : '',
        }
      )
    } else if (d >= 11) {
      beh = makeBehavioral(4, { respect_others: 5, learning_drive: 5, accept_feedback: 5, initiative_positivity: 4 })
    } else {
      beh = makeBehavioral(4, { respect_others: 5, learning_drive: 4 })
    }
    p1Evals[d] = makeEval(d, 'عمر عبدالله الغامدي', lvl, {
      notApplicableFirstSkill: d === 10,
      strengths: d === 2 ? 'وصف مميز للهرم العطري وتركيزات العطور' : undefined,
      devPoint: d === 7 ? 'التعامل مع اعتراض السعر وإغلاق البيع بثقة' : d === 9 ? 'السرعة في شاشة المعارض وإضافة مكافآتي' : undefined,
      behavioral: beh,
    })
  }

  // 2. عبدالله بندر الشمري — Passed Ready (Theory 88% + Practical 87% -> Ready for Sales! Incentive Eligible!)
  const p2Tasks = markDaysTasks(15, 'independent')
  const p2Evals: Record<number, SavedDailyEval15> = {}
  for (let d = 1; d <= 14; d++) {
    p2Evals[d] = makeEval(d, 'عبدالله ماجد المطيري', 4, {
      strengths: d === 8 ? 'تطبيق ممتاز للبيع التكميلي وتجربة عملاء استثنائية' : 'استقلالية كاملة ودقة في التنفيذ',
      devPoint: 'الاستمرار في متابعة المؤشرات عبر ERM بعد الانتقال للمعرض',
    })
  }

  // 3. هند تركي الغامدي — In Additional Training Week (Track 2: Passed Theory 86%, Failed Practical 74% -> Additional Week!)
  const p3Tasks = markDaysTasks(14, 'independent')
  const p3Evals: Record<number, SavedDailyEval15> = {}
  for (let d = 1; d <= 14; d++) {
    p3Evals[d] = makeEval(d, 'سارة محمد الدوسري', d === 7 || d === 8 ? 2 : 3)
  }

  // 4. مشعل نايف الحربي — Awaiting Final Eval (Theory recorded 84%, Practical NOT recorded yet -> strictly awaiting_final_eval!)
  const p4Tasks = markDaysTasks(14, 'independent')
  const p4Evals: Record<number, SavedDailyEval15> = {}
  for (let d = 1; d <= 14; d++) {
    p4Evals[d] = makeEval(d, 'يوسف سعد السبيعي', 3)
  }

  // 5. نورة سعيد القحطاني — Day 4 (Early stage: Product Knowledge, with Day 3 needing review)
  const p5Tasks = markDaysTasks(3, 'independent')
  p5Tasks['d3_p4'] = { status: 'needs_retraining', updatedAt: '2026-12-13' }
  p5Tasks['d4_t1'] = { status: 'explained', updatedAt: '2026-12-14' }
  p5Tasks['d4_t2'] = { status: 'explained', updatedAt: '2026-12-14' }

  return [
    {
      id: 'OB15-1001',
      programVersion: '15-day-2027',
      newEmpNo: 'N801',
      newName: 'سلطان بندر السبيعي',
      homeShowroom: 'معرض بانوراما مول – الرياض',
      regionId: 'riyadh',
      regionName: 'إقليم الرياض',
      hireDate: '2026-11-28',
      eliteEmpNo: 'E101',
      eliteName: 'عمر عبدالله الغامدي',
      showroomCode: 'M102',
      showroomName: 'معرض النخيل مول – الرياض',
      storeManagerName: 'وليد صالح الدوسري',
      supervisorName: 'بندر ماجد الشمري',
      startDate: '2026-12-01',
      currentDay: 14,
      started: true,
      taskProgress: p1Tasks,
      academyProgress: markAcademyUpTo(12),
      dailyEvals: p1Evals,
      day14TrialReady: false,
      day14TrialNotes: 'يجري العمل على إغلاق فجوتي التعامل مع الاعتراضات وشاشة المعارض قبل تقييم الغد.',
      gaps: [
        {
          id: 'G-101',
          category: 'sales',
          area: 'التعامل مع الاعتراضات',
          description: 'تردد عند اعتراض العميل على السعر وعدم تحويل الخصائص إلى فوائد.',
          reason: 'ظهر في تقييم اليوم 7 والتطبيق الميداني الشامل في اليوم 13.',
          source: 'day14',
          beforeLevel: 2,
          requiredActivity: 'مراجعة أمثلة ربط السعر بالقيمة وتقنية FAB.',
          practicalApplication: 'تنفيذ 3 تمثيلات أدوار لاعتراضات سعر مع بائع النخبة.',
          targetOutcome: 'معالجة اعتراض السعر بثقة وهدوء دون توقف.',
          targetDate: '2026-12-14',
          responsible: 'عمر عبدالله الغامدي',
          afterLevel: 3,
          status: 'in_progress',
          notes: 'تحسن واضح في المحاكاة الثانية، يتبقى التطبيق أمام عميل فعلي.',
        },
        {
          id: 'G-102',
          category: 'operational',
          area: 'مكافآتي والفواتير',
          description: 'نسيان البحث عن رقم جوال العميل في مكافآتي قبل إصدار الفاتورة.',
          reason: 'لوحظ مرتين في اليوم 9 واليوم 13.',
          source: 'day14',
          beforeLevel: 2,
          requiredActivity: 'تطبيق عملي متسلسل على شاشة المعارض.',
          practicalApplication: 'إنشاء 3 فواتير تدريبية مع ربط مكافآتي ومراجعة البيانات.',
          targetOutcome: 'ربط العميل في مكافآتي تلقائيًا في كل فاتورة.',
          targetDate: '2026-12-14',
          responsible: 'عمر عبدالله الغامدي',
          afterLevel: null,
          status: 'open',
          notes: '',
        },
        {
          id: 'G-103',
          category: 'behavioral',
          area: 'المبادرة والإيجابية',
          description: 'الاعتماد على توجيه بائع النخبة قبل التوجه لاستقبال العملاء الجدد في أوقات الذروة.',
          reason: 'تكرار درجة 2 في التقييم السلوكي خلال اليومين 7 و 8.',
          source: 'daily_eval',
          beforeLevel: 2,
          requiredActivity: 'تحديد قاعدة المبادرة خلال أول 10 ثوانٍ ومراجعة التقدم نهاية كل وردية.',
          practicalApplication: 'استقبال 6 عملاء متتاليين بمبادرة ذاتية كاملة دون إشارة من بائع النخبة.',
          targetOutcome: 'تحقيق درجة 4 فأكثر باستقرار في معيار المبادرة والإيجابية.',
          targetDate: '2026-12-14',
          responsible: 'عمر عبدالله الغامدي',
          afterLevel: 4,
          status: 'in_progress',
          notes: 'تحسن واضح في الأيام 11–13، قيد التحقق النهائي في اليوم 14.',
        },
      ],
      theoryExamAttempt1: null,
      practicalExamAttempt1: null,
      additionalWeek: null,
      theoryExamAttempt2: null,
      practicalExamAttempt2: null,
      certifiedAt: null,
      postTrainingRecommendations: '',
      incentiveApproved: false,
      supervisorVisits: [
        {
          id: 'SV15-101',
          date: '2026-12-10',
          day: 10,
          supervisorName: 'بندر ماجد الشمري',
          observedSkills: ['استكشاف احتياجات العملاء', 'ترشيح المنتجات', 'شاشة المعارض'],
          mentorRegularity: 'regular',
          traineeCommitment: 'high',
          customerParticipationLevel: 'moderate',
          readinessAssessment: 'needs_gap_plan',
          supervisorNotes: 'انضباط والتزام ممتازان ومعرفة عطرية جيدة، يحتاج تكثيف التطبيق على اعتراضات السعر وشاشة المعارض قبل اليوم 15.',
          mentorDirectives: 'تخصيص اليوم 14 بالكامل لتمثيلات أدوار الاعتراضات وربط مكافآتي.',
          traineeDirectives: 'المبادرة بإدارة العميل كاملًا وطرح أسئلة اكتشاف قبل عرض السعر.',
          followUpActions: 'إجراء التقييم العملي النهائي في اليوم 15 بعد التأكد من إغلاق الفجوتين.',
        },
      ],
      followUpLog: [
        {
          id: 'FL15-101',
          date: '2026-12-01 09:30',
          day: 1,
          category: 'program_assigned',
          title: 'بدء رحلة التأهيل الجديدة (15 يومًا)',
          summary: 'إسناد سلطان بندر السبيعي للنخبة عمر عبدالله الغامدي في معرض النخيل مول.',
          details: 'تم بدء برنامج تأهيل الـ 15 يومًا واستكمال الترحيب وتفعيل الحسابات.',
          author: 'قسم التدريب والتطوير',
          authorRole: 'training',
          severity: 'info',
        },
        {
          id: 'FL15-102',
          date: '2026-12-10 17:45',
          day: 10,
          category: 'supervisor_visit',
          title: 'زيارة متابعة مشرف المبيعات (اليوم 10)',
          summary: 'تقييم مسار التدريب وتحديد فجوتين للمعالجة في اليوم 14.',
          details: 'أوصى المشرف بتكثيف التدريب العملي على اعتراضات السعر وربط برنامج مكافآتي قبل تقييم اليوم الخامس عشر.',
          author: 'بندر ماجد الشمري',
          authorRole: 'supervisor',
          severity: 'warning',
        },
      ],
    },
    {
      id: 'OB15-1002',
      programVersion: '15-day-2027',
      newEmpNo: 'N802',
      newName: 'عبدالله بندر الشمري',
      homeShowroom: 'معرض الحياة مول – الرياض',
      regionId: 'riyadh',
      regionName: 'إقليم الرياض',
      hireDate: '2026-11-25',
      eliteEmpNo: 'E102',
      eliteName: 'عبدالله ماجد المطيري',
      showroomCode: 'M105',
      showroomName: 'معرض الرياض بارك',
      storeManagerName: 'ماجد ناصر العتيبي',
      supervisorName: 'بندر ماجد الشمري',
      startDate: '2026-11-29',
      currentDay: 15,
      started: true,
      taskProgress: p2Tasks,
      academyProgress: markAcademyUpTo(15),
      dailyEvals: p2Evals,
      day14TrialReady: true,
      day14TrialNotes: 'اجتاز التقييم التجريبي النظري والعملي بكفاءة عالية وجاهز للاختبار النهائي.',
      gaps: [
        {
          id: 'G-201',
          area: 'أجهزة التعطير',
          description: 'كان يحتاج مراجعة لاختيار الجهاز الأنسب حسب مساحة المكان.',
          reason: 'اليوم 6',
          source: 'day14',
          beforeLevel: 2,
          requiredActivity: 'مراجعة مواصفات أجهزة التعطير وتشغيلها عمليًا.',
          practicalApplication: 'تنفيذ سيناريو بيع جهاز تعطير مع المنتج المكمل.',
          targetOutcome: 'ترشيح الجهاز المناسب للمساحة وشرح الصيانة والضمان بدقة.',
          targetDate: '2026-12-12',
          responsible: 'عبدالله ماجد المطيري',
          afterLevel: 4,
          status: 'resolved',
          notes: 'أُغلقت الفجوة بالكامل وأتقن الشرح والتطبيق.',
        },
      ],
      theoryExamAttempt1: {
        attempt: 1,
        date: '2026-12-13',
        score: 88,
        weakAxes: [],
        notes: 'تمكن معرفي ممتاز في جميع الفئات والأنظمة والسياسات الرقابية.',
        evaluatorName: 'قسم التدريب والتطوير',
        passed: true,
      },
      practicalExamAttempt1: makePracticalAttempt(
        1,
        '2026-12-13',
        'بندر ماجد الشمري',
        {
          appearance: 95,
          products: 88,
          sales_process: 86,
          cx: 90,
          pos_loyalty: 85,
          finance: 84,
          inventory_vm: 85,
          erm: 82,
          compliance: 92,
        },
        'أداء ميداني متزن ومستقل في استقبال العملاء وإغلاق البيع واستخدام شاشة المعارض.',
        []
      ),
      additionalWeek: null,
      theoryExamAttempt2: null,
      practicalExamAttempt2: null,
      certifiedAt: '2026-12-13',
      postTrainingRecommendations: 'الانتقال إلى معرض الحياة مول مع متابعة المشرف الشهرية وتطوير متوسط القطع في الفاتورة.',
      incentiveApproved: false,
      supervisorVisits: [
        {
          id: 'SV15-201',
          date: '2026-12-13',
          day: 15,
          supervisorName: 'بندر ماجد الشمري',
          observedSkills: ['إدارة العملية البيعية', 'البيع الإضافي والتكميلي', 'شاشة المعارض', 'السياسات الرقابية'],
          mentorRegularity: 'regular',
          traineeCommitment: 'high',
          customerParticipationLevel: 'high',
          readinessAssessment: 'ready_for_final',
          supervisorNotes: 'ممتاز ومؤهل للعمل باستقلالية تامة.',
          mentorDirectives: 'شكر وتقدير على انتظام تنفيذ برنامج الـ 15 يومًا.',
          traineeDirectives: 'الحفاظ على نفس الانضباط في معرضك الدائم.',
          followUpActions: 'اعتماد الجاهزية وانتقال البائع لمعرض الحياة مول.',
        },
      ],
      followUpLog: [
        {
          id: 'FL15-201',
          date: '2026-12-13 19:00',
          day: 15,
          category: 'readiness_certified',
          title: 'اعتماد الجاهزية – جاهز للبيع',
          summary: 'اجتاز الاختبار النظري (88%) والاختبار العملي (87%) بصورة مستقلة.',
          details: 'استوفى شروط الاجتياز كاملة وأصبح بائع النخبة مؤهلًا لاستحقاق الحافز (400 ريال) بانتظار الاعتماد الإداري.',
          author: 'بندر ماجد الشمري',
          authorRole: 'supervisor',
          severity: 'positive',
        },
      ],
    },
    {
      id: 'OB15-1003',
      programVersion: '15-day-2027',
      newEmpNo: 'N803',
      newName: 'هند تركي الغامدي',
      homeShowroom: 'معرض السلام مول – الرياض',
      regionId: 'riyadh',
      regionName: 'إقليم الرياض',
      hireDate: '2026-11-24',
      eliteEmpNo: 'E104',
      eliteName: 'سارة محمد الدوسري',
      showroomCode: 'M112',
      showroomName: 'معرض القصر مول – الرياض',
      storeManagerName: 'منى خالد السبيعي',
      supervisorName: 'تركي سعد العنزي',
      startDate: '2026-11-28',
      currentDay: 15,
      started: true,
      taskProgress: p3Tasks,
      academyProgress: markAcademyUpTo(15),
      dailyEvals: p3Evals,
      day14TrialReady: true,
      day14TrialNotes: 'معرفة نظرية ممتازة مع حاجة لرفع الجرأة في الإغلاق.',
      gaps: [
        {
          id: 'G-301',
          area: 'إغلاق البيع',
          description: 'تتردد في طلب الإغلاق وقراءة إشارات الشراء في الاختبار العملي.',
          reason: 'عدم اجتياز محور إدارة العملية البيعية في التقييم العملي الأول (68%).',
          source: 'additional_week',
          beforeLevel: 2,
          requiredActivity: 'تمثيلات أدوار مركزة على إشارات الشراء وأساليب الإغلاق.',
          practicalApplication: 'إدارة 5 عملاء فعليين من الاستقبال حتى الإغلاق تحت ملاحظة النخبة.',
          targetOutcome: 'تحقيق 80% فأكثر في محور إدارة العملية البيعية في إعادة الاختبار.',
          targetDate: '2026-12-16',
          responsible: 'سارة محمد الدوسري',
          afterLevel: 3,
          status: 'in_progress',
          notes: 'تحسن واضح خلال اليومين الإضافيين الأول والثاني.',
        },
      ],
      theoryExamAttempt1: {
        attempt: 1,
        date: '2026-12-12',
        score: 86,
        weakAxes: [],
        notes: 'اجتازت الاختبار النظري بنجاح (86%).',
        evaluatorName: 'قسم التدريب والتطوير',
        passed: true,
      },
      practicalExamAttempt1: makePracticalAttempt(
        1,
        '2026-12-12',
        'تركي سعد العنزي',
        {
          appearance: 90,
          products: 82,
          sales_process: 64,
          cx: 74,
          pos_loyalty: 72,
          finance: 75,
          inventory_vm: 80,
          erm: 78,
          compliance: 85,
        },
        'المعرفة والانضباط جيدان لكن النتيجة العملية (74%) دون حد 80%؛ يُفتح مسار التأهيل العملي الإضافي لمدة أسبوع مع نفس بائع النخبة.',
        ['إدارة العملية البيعية', 'شاشة المعارض والفواتير ومكافآتي']
      ),
      additionalWeek: {
        track: 'practical',
        startDate: '2026-12-13',
        totalDays: 6,
        reEvalDate: '2026-12-19',
        schedule: DEFAULT_ADDITIONAL_WEEK_SCHEDULE.map((d, idx) => ({
          ...d,
          completed: idx < 2,
          notes: idx === 0 ? 'تم تحليل نتيجة العملي الأول وبناء الخطة الفردية.' : idx === 1 ? 'تنفيذ 4 تمثيلات أدوار مركزة على الإغلاق.' : '',
          behavioral:
            idx < 2
              ? makeBehavioral(4, { accept_feedback: 5, learning_drive: 5, emotional_control: idx === 0 ? 3 : 4 }, {
                  positiveBehaviors: 'إيجابية عالية واستجابة ممتازة للتدريب المكثف خلال الأسبوع الإضافي.',
                  expectedBehavior: 'الحفاظ على الهدوء والثقة أثناء إعادة التقييم العملي.',
                })
              : undefined,
        })),
      },
      theoryExamAttempt2: null,
      practicalExamAttempt2: null,
      certifiedAt: null,
      postTrainingRecommendations: '',
      incentiveApproved: false,
      supervisorVisits: [],
      followUpLog: [
        {
          id: 'FL15-301',
          date: '2026-12-12 20:00',
          day: 15,
          category: 'additional_week_opened',
          title: 'فتح أسبوع التأهيل الإضافي – المسار العملي',
          summary: 'اجتازت النظري (86%) ولم تجتز العملي (74%) — تم فتح أسبوع تأهيل عملي إضافي مع نفس النخبة.',
          details: 'الاحتفاظ بنتيجة المحاولة الأولى بشكل منفصل والتركيز على خطة فردية لإدارة العملية البيعية وشاشة المعارض قبل إعادة التقييم العملي.',
          author: 'تركي سعد العنزي',
          authorRole: 'supervisor',
          severity: 'warning',
        },
      ],
    },
    {
      id: 'OB15-1004',
      programVersion: '15-day-2027',
      newEmpNo: 'N804',
      newName: 'مشعل نايف الحربي',
      homeShowroom: 'معرض الياسمين مول – جدة',
      regionId: 'western',
      regionName: 'إقليم الغربية',
      hireDate: '2026-11-26',
      eliteEmpNo: 'E201',
      eliteName: 'يوسف سعد السبيعي',
      showroomCode: 'M201',
      showroomName: 'معرض رد سي مول – جدة',
      storeManagerName: 'خالد حسن الزهراني',
      supervisorName: 'نايف خالد الزهراني',
      startDate: '2026-11-30',
      currentDay: 15,
      started: true,
      taskProgress: p4Tasks,
      academyProgress: markAcademyUpTo(15),
      dailyEvals: p4Evals,
      day14TrialReady: true,
      day14TrialNotes: 'أكمل معالجة الفجوات وجاهز لتسجيل التقييم العملي من المشرف.',
      gaps: [],
      theoryExamAttempt1: {
        attempt: 1,
        date: '2026-12-14',
        score: 84,
        weakAxes: ['العرض المرئي'],
        notes: 'اجتاز الاختبار النظري بنجاح وبانتظار إجراء الاختبار العملي من مشرف المبيعات.',
        evaluatorName: 'قسم التدريب والتطوير',
        passed: true,
      },
      practicalExamAttempt1: null, // Demonstrates Scenario 14: one exam recorded -> strictly "بانتظار التقييم النهائي"!
      additionalWeek: null,
      theoryExamAttempt2: null,
      practicalExamAttempt2: null,
      certifiedAt: null,
      postTrainingRecommendations: '',
      incentiveApproved: false,
      supervisorVisits: [],
      followUpLog: [
        {
          id: 'FL15-401',
          date: '2026-12-14 11:00',
          day: 15,
          category: 'final_exam_theory',
          title: 'تسجيل نتيجة الاختبار النظري (84%)',
          summary: 'اجتاز الاختبار النظري – تبقى الحالة «بانتظار التقييم النهائي» لحين رصد الاختبار العملي.',
          details: 'لا يُعد البائع ناجحًا أو راسبًا قبل تسجيل نتيجة الاختبارين النهائيين بشكل مستقل.',
          author: 'قسم التدريب والتطوير',
          authorRole: 'training',
          severity: 'info',
        },
      ],
    },
    {
      id: 'OB15-1005',
      programVersion: '15-day-2027',
      newEmpNo: 'N805',
      newName: 'نورة سعيد القحطاني',
      homeShowroom: 'معرض العثيم مول – الخبر',
      regionId: 'eastern',
      regionName: 'إقليم الشرقية',
      hireDate: '2026-12-09',
      eliteEmpNo: 'E301',
      eliteName: 'سلطان خالد القحطاني',
      showroomCode: 'M301',
      showroomName: 'معرض الظهران مول',
      storeManagerName: 'طلال فهد الدوسري',
      supervisorName: 'مشعل فهد السبيعي',
      startDate: '2026-12-11',
      currentDay: 4,
      started: true,
      taskProgress: p5Tasks,
      academyProgress: markAcademyUpTo(2),
      dailyEvals: {
        1: makeEval(1, 'سلطان خالد القحطاني', 4, { date: '2026-12-11 21:00' }),
        2: makeEval(2, 'سلطان خالد القحطاني', 3, { date: '2026-12-12 21:15' }),
        3: makeEval(3, 'سلطان خالد القحطاني', 2, {
          date: '2026-12-13 21:30',
          devPoint: 'تقديم بدائل عطرية مناسبة للعميل غير المتأكد من ذوقه',
        }),
      },
      day14TrialReady: false,
      day14TrialNotes: '',
      gaps: [],
      theoryExamAttempt1: null,
      practicalExamAttempt1: null,
      additionalWeek: null,
      theoryExamAttempt2: null,
      practicalExamAttempt2: null,
      certifiedAt: null,
      postTrainingRecommendations: '',
      incentiveApproved: false,
      supervisorVisits: [],
      followUpLog: [
        {
          id: 'FL15-501',
          date: '2026-12-11 09:00',
          day: 1,
          category: 'program_assigned',
          title: 'بدء رحلة التأهيل (15 يومًا)',
          summary: 'إسناد نورة سعيد القحطاني للنخبة سلطان خالد القحطاني في معرض الظهران مول.',
          details: 'تتابع حاليًا مرحلة المعرفة بالمنتجات (اليوم 4).',
          author: 'قسم التدريب والتطوير',
          authorRole: 'training',
          severity: 'info',
        },
      ],
    },
  ]
}

// Preserved Historical Records from the Previous 6-Day Program (Completely Separate from 15-Day Metrics!)
export const INITIAL_LEGACY_6DAY: LegacySixDayRecord[] = [
  {
    id: 'LEG6-001',
    programVersion: '6-day-legacy',
    newEmpNo: 'N701',
    newName: 'بدر عبدالعزيز العتيبي (أرشيف 6 أيام)',
    regionName: 'إقليم الرياض',
    showroomName: 'معرض النخيل مول – الرياض',
    eliteName: 'عمر عبدالله الغامدي',
    supervisorName: 'بندر ماجد الشمري',
    startDate: '2026-10-05',
    endDate: '2026-10-10',
    status: 'passed',
    finalScore: 89,
    dailyAvg: 88,
    supervisorScore: 91,
    completedItems: 34,
    totalItems: 34,
    notes: 'سجل تاريخي محفوظ من برنامج الستة أيام السابق قبل الانتقال لرحلة الـ 15 يومًا.',
  },
  {
    id: 'LEG6-002',
    programVersion: '6-day-legacy',
    newEmpNo: 'N702',
    newName: 'ريم فهد الشهري (أرشيف 6 أيام)',
    regionName: 'إقليم الغربية',
    showroomName: 'معرض رد سي مول – جدة',
    eliteName: 'يوسف سعد السبيعي',
    supervisorName: 'نايف خالد الزهراني',
    startDate: '2026-10-12',
    endDate: '2026-10-20',
    status: 'extended_passed',
    finalScore: 82,
    dailyAvg: 80,
    supervisorScore: 84,
    completedItems: 43,
    totalItems: 43,
    notes: 'اجتازت بعد تمديد 3 أيام في النسخة السابقة (برنامج الستة أيام).',
  },
]
