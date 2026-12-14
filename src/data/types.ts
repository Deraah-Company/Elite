export type RegionId =
  | 'riyadh'
  | 'western'
  | 'eastern'
  | 'southern'
  | 'qassim_madinah'

export interface Region {
  id: RegionId
  name: string
  manager: string
}

export type UserRoleView = 'all' | 'elite' | 'supervisor' | 'training'

export type JourneyStatus =
  | 'not_started'
  | 'in_progress'
  | 'awaiting_final_eval'
  | 'in_additional_training'
  | 'awaiting_re_eval'
  | 'passed_ready'
  | 'failed_admin_decision'

export type DayCardStatus = 'not_started' | 'in_progress' | 'completed' | 'needs_review'

export type TaskExecutionStatus =
  | 'not_done'
  | 'explained'
  | 'assisted'
  | 'independent'
  | 'needs_retraining'
  | 'no_opportunity'

export type PracticalSkillLevel = 1 | 2 | 3 | 4 | 'not_applicable'

export type BehavioralRating = 1 | 2 | 3 | 4 | 5 | 'not_observed'

export type BehavioralCriterionId =
  | 'respect_others'
  | 'accept_feedback'
  | 'learning_drive'
  | 'initiative_positivity'
  | 'teamwork'
  | 'accountability'
  | 'emotional_control'
  | 'professionalism'

export interface BehavioralCriterionDef {
  id: BehavioralCriterionId
  title: string
  description: string
}

export interface BehavioralAssessmentEntry {
  ratings: Record<BehavioralCriterionId, BehavioralRating>
  dailyScorePct: number | null // null = "لم يتم التقييم"
  positiveBehaviors: string
  needsImprovementBehaviors: string
  observedSituation: string
  correctiveAction: string
  expectedBehavior: string
  additionalNotes: string
  resolutionStatus: 'none' | 'open' | 'resolved'
  followUpNote?: string
}

export interface BehavioralAlertConfig {
  alertOnScore1: boolean
  consecutiveLowMaxScore: number // default 2
  consecutiveDaysThreshold: number // default 2
  alertOnUnresolvedNote: boolean
}

export interface BehavioralAlertItem {
  id: string
  kind: 'score_1' | 'consecutive_low' | 'unresolved_note'
  criterionId?: BehavioralCriterionId
  criterionTitle?: string
  dayLabel: string
  message: string
  dayRef?: number
  isAdditional?: boolean
}

export type GapCategory = 'knowledge' | 'sales' | 'operational' | 'compliance' | 'behavioral'

export type DisciplineAnswer = 'yes' | 'no' | 'na'

export type IncentiveStatus = 'not_eligible' | 'eligible_pending_approval' | 'approved'

export type AdditionalTrack = 'knowledge' | 'practical' | 'both'

export type StageId = 1 | 2 | 3 | 4 | 5

export type SkillCategoryKey =
  | 'products'
  | 'sales'
  | 'customer_service'
  | 'operations'
  | 'compliance'

export interface StageDef {
  id: StageId
  title: string
  daysLabel: string
  days: number[]
  color: string
  skillCategory: SkillCategoryKey
}

export interface OralQuestion {
  id: string
  bank: string
  question: string
  referenceAnswer?: string
}

export interface DayTaskDef {
  id: string
  title: string
  section?: string
  kind: 'training' | 'practical'
}

export interface DayCurriculumDef {
  day: number
  stageId: StageId
  title: string
  objective: string
  skillCategory: SkillCategoryKey
  trainingTasks: DayTaskDef[]
  practicalTasks: DayTaskDef[]
  academyCourses: string[]
  expectedOutcome: string
  importantNote?: string
  oralQuestions: OralQuestion[]
  practicalEvalSkills: { id: string; label: string; category: SkillCategoryKey }[]
  isFullPracticeDay?: boolean
  isGapDay?: boolean
  isFinalEvalDay?: boolean
}

export interface EliteMentor {
  empNo: string
  name: string
  regionId: RegionId
  regionName: string
  area: string
  showroomCode: string
  showroomName: string
  storeManagerName: string
  supervisorName: string
  avgInvoice: number
  rating: number
  graduatedCount: number
  specialty: string
  maxCapacity: number // fixed max 2 per spec
}

export interface NewSeller {
  empNo: string
  name: string
  regionId: RegionId
  regionName: string
  area: string
  homeShowroom: string
  hireDate: string
  phone?: string
}

export interface TaskProgressRecord {
  status: TaskExecutionStatus
  updatedAt?: string
  note?: string
}

export interface SavedDailyEval15 {
  day: number
  savedAt: string
  author: string
  // 1. الالتزام والانضباط
  discipline: {
    onTime: DisciplineAnswer
    attendanceLogged: DisciplineAnswer
    appearance: DisciplineAnswer
    professionalBehavior: DisciplineAnswer
    policyCompliance: DisciplineAnswer
  }
  // 2. الاستيعاب المعرفي
  knowledge: {
    comprehension: PracticalSkillLevel
    explainOwnWords: PracticalSkillLevel
    linkToCustomer: PracticalSkillLevel
    academyCompleted: DisciplineAnswer
    oralAnswered: number // 0..3
    oralCheckedIds: string[]
  }
  // 3. التطبيق العملي (1..4 أو لم تتح فرصة للتقييم)
  practicalSkills: Record<string, PracticalSkillLevel>
  // 4. التعامل مع العملاء (تجنبًا للتكرار: المبادرة وتقبل التوجيهات انتقلا إلى التقييم السلوكي والمهني)
  customerHandling: {
    greeting: PracticalSkillLevel
    discovery: PracticalSkillLevel
    presentation: PracticalSkillLevel
    objections: PracticalSkillLevel
    initiative?: PracticalSkillLevel
    feedbackAcceptance?: PracticalSkillLevel
  }
  // 5. التقييم السلوكي والمهني (قسم مستقل داخل نموذج المتابعة اليومية)
  behavioral?: BehavioralAssessmentEntry
  // 6. مؤشرات الممارسة الميدانية (ليست شروط رسوب أو تخرج)
  practiceMetrics: {
    customersServed: number
    coSales: number
    soloSales: number
    invoicesIssued: number
    roleplaysDone: number
    opsExercisesDone: number
  }
  // 6. التغذية الراجعة
  feedback: {
    strengths: string
    mainDevPoint: string
    errorsFound: string
    correctiveActions: string
    nextDayFocus: string
    additionalNotes: string
  }
  needsReviewFlag?: boolean
}

export interface TrainingGap {
  id: string
  category?: GapCategory
  area: string
  description: string
  reason: string
  source: 'day14' | 'additional_week' | 'daily_eval' | 'supervisor'
  beforeLevel: 1 | 2 | 3 | 4
  requiredActivity: string
  practicalApplication: string
  targetOutcome: string
  targetDate: string
  responsible: string
  afterLevel: 1 | 2 | 3 | 4 | null
  status: 'open' | 'in_progress' | 'resolved'
  notes: string
}

export interface PracticalExamAxisDef {
  id: string
  title: string
  defaultWeight: number
  category: SkillCategoryKey
}

export interface TheoreticalExamAttempt {
  attempt: 1 | 2
  date: string
  score: number // 0..100
  weakAxes: string[]
  notes: string
  evaluatorName: string
  passed: boolean // score >= 80
}

export interface PracticalExamAxisEntry {
  score: number // 0..100
  weight: number
  notes: string
  errors: string
}

export interface PracticalExamAttempt {
  attempt: 1 | 2
  date: string
  evaluatorName: string
  axisScores: Record<string, PracticalExamAxisEntry>
  score: number // weighted 0..100
  totalScore: number // alias of score
  gapsToFix: string[]
  notes: string
  behavioralResponsiveness?: 'high' | 'moderate' | 'needs_followup'
  behavioralSupervisorNotes?: string
  passed: boolean // score >= 80
}

export interface AdditionalWeekDay {
  dayNum: number
  title: string
  activity: string
  completed: boolean
  notes: string
  behavioral?: BehavioralAssessmentEntry
}

export interface AdditionalWeekPlan {
  track: AdditionalTrack
  startDate: string
  totalDays: number // customizable, default 6 actual training days
  reEvalDate: string
  schedule: AdditionalWeekDay[]
}

export interface SupervisorFollowUpVisit {
  id: string
  date: string
  day: number
  supervisorName: string
  observedSkills: string[]
  mentorRegularity: 'regular' | 'needs_support' | 'irregular'
  traineeCommitment: 'high' | 'moderate' | 'needs_attention'
  customerParticipationLevel: 'high' | 'moderate' | 'low'
  readinessAssessment: 'on_track' | 'needs_gap_plan' | 'ready_for_final'
  supervisorNotes: string
  mentorDirectives: string
  traineeDirectives: string
  followUpActions: string
  behavioralResponsiveness?: 'high' | 'moderate' | 'needs_followup'
  behavioralSupervisorNotes?: string
}

export type FollowUpCategory =
  | 'program_assigned'
  | 'daily_eval'
  | 'supervisor_visit'
  | 'gap_logged'
  | 'final_exam_theory'
  | 'final_exam_practical'
  | 'additional_week_opened'
  | 're_eval_result'
  | 'mentor_change'
  | 'readiness_certified'
  | 'admin_escalation'
  | 'general_note'

export interface FollowUpEntry {
  id: string
  date: string
  day: number
  category: FollowUpCategory
  title: string
  summary: string
  details: string
  author: string
  authorRole: 'elite' | 'supervisor' | 'training' | 'system'
  severity: 'info' | 'positive' | 'warning' | 'critical'
}

export interface OnboardingProgram15 {
  id: string
  programVersion: '15-day-2027'
  newEmpNo: string
  newName: string
  homeShowroom: string
  regionId: RegionId
  regionName: string
  hireDate: string
  eliteEmpNo: string
  eliteName: string
  showroomCode: string
  showroomName: string
  storeManagerName: string
  supervisorName: string
  startDate: string
  currentDay: number // 1..15
  started: boolean
  // Per-task execution statuses (key = task.id)
  taskProgress: Record<string, TaskProgressRecord>
  // Academy course completion (key = `${day}:${courseName}`)
  academyProgress: Record<string, boolean>
  // Per-day end-of-day evaluations (1..15)
  dailyEvals: Record<number, SavedDailyEval15>
  // Day 14 trial check notes
  day14TrialReady: boolean
  day14TrialNotes: string
  // Open & resolved training gaps (Day 14 & Additional Week)
  gaps: TrainingGap[]
  // Attempt 1 Final Exams (Day 15) — strictly independent!
  theoryExamAttempt1: TheoreticalExamAttempt | null
  practicalExamAttempt1: PracticalExamAttempt | null
  // Additional Week (only active if Attempt 1 failed theory, practical, or both)
  additionalWeek: AdditionalWeekPlan | null
  // Attempt 2 Re-Evaluations (kept completely separate from Attempt 1!)
  theoryExamAttempt2: TheoreticalExamAttempt | null
  practicalExamAttempt2: PracticalExamAttempt | null
  // Certification metadata
  certifiedAt: string | null
  postTrainingRecommendations: string
  // Mentor incentive (400 SAR, linked to passing both exams)
  incentiveApproved: boolean
  // Supervisor visits
  supervisorVisits: SupervisorFollowUpVisit[]
  // Follow-up activity log
  followUpLog: FollowUpEntry[]
  // Admin-configurable behavioral alert thresholds
  behavioralAlertConfig?: BehavioralAlertConfig
}

export interface LegacySixDayRecord {
  id: string
  programVersion: '6-day-legacy'
  newEmpNo: string
  newName: string
  regionName: string
  showroomName: string
  eliteName: string
  supervisorName: string
  startDate: string
  endDate: string
  status: 'passed' | 'extended_passed' | 'not_passed'
  finalScore: number
  dailyAvg: number
  supervisorScore: number | null
  completedItems: number
  totalItems: number
  notes: string
}

export interface BehavioralMetrics {
  currentDayScorePct: number | null
  periodAveragePct: number | null
  evaluatedDaysCount: number
  trendPoints: { label: string; day: number; isAdditional: boolean; scorePct: number }[]
  perCriterion: Record<BehavioralCriterionId, { avg: number | null; pct: number | null; count: number }>
  highestCriteria: { id: BehavioralCriterionId; title: string; avg: number; pct: number }[]
  improvementCriteria: { id: BehavioralCriterionId; title: string; avg: number; pct: number }[]
  openNotesCount: number
  resolvedNotesCount: number
  alerts: BehavioralAlertItem[]
  historyEntries: {
    key: string
    day: number
    isAdditional: boolean
    label: string
    date: string
    author: string
    entry: BehavioralAssessmentEntry
  }[]
}

export interface SeparatedMetrics {
  journeyStatus: JourneyStatus
  completedDaysCount: number
  dayStatuses: Record<number, { status: DayCardStatus; doneCount: number; totalCount: number; pct: number }>
  // 1. Task & Academy Completion (strictly separate from mastery & exams)
  completedTasksCount: number
  totalTasksCount: number
  taskCompletionPct: number
  completedCoursesCount: number
  totalCoursesCount: number
  academyCompletionPct: number
  // 2. Skill Mastery Levels (1..4 scaled to % excluding not_applicable)
  skillLevels: Record<SkillCategoryKey, { avgLevel: number | null; pct: number | null; ratedCount: number; pendingCount: number }>
  openGapsCount: number
  resolvedGapsCount: number
  // 3. Independent Final Exams (NEVER averaged!)
  effectiveTheory: TheoreticalExamAttempt | null
  effectivePractical: PracticalExamAttempt | null
  theoryStatus: 'pending' | 'passed' | 'failed'
  practicalStatus: 'pending' | 'passed' | 'failed'
  additionalTrackNeeded: AdditionalTrack | null
  needsAdditionalWeek: boolean
  // 4. Readiness & Incentive
  isReadyForSales: boolean
  incentiveStatus: IncentiveStatus
  // Summaries
  strengths: string[]
  weakSkillsDays1To13: { day: number; label: string; level: number }[]
  pendingEvaluationSkillsCount: number
  practiceTotals: {
    customersServed: number
    coSales: number
    soloSales: number
    invoicesIssued: number
    roleplaysDone: number
    opsExercisesDone: number
  }
  behavioral: BehavioralMetrics
}
