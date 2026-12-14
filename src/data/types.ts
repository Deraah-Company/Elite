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

export interface EliteMentor {
  empNo: string
  name: string
  regionId: RegionId
  regionName: string
  area: string
  showroomCode: string
  showroomName: string
  supervisorName: string
  avgInvoice: number
  rating: number // out of 5
  graduatedCount: number
  specialty: string
  maxCapacity: number // default 2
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

export interface PlanTaskTemplate {
  id: number
  day: number // 1..6 or 7..9 for extension
  ord: number
  kind: 'buddy' | 'policy' | 'course' | 'task' | 'target' | 'practice' | 'test' | 'remedial'
  owner: 'elite' | 'seller' | 'supervisor'
  title: string
  details: string
  courseTitle?: string
  target?: number
}

export interface PlanTaskProgress {
  done: boolean
  value?: number
  note?: string
  doneBy?: string
  doneAt?: string
}

// Behavioral checklist item (NO 1-5 scale!)
export interface BehaviorOption {
  id: string
  text: string
  /** If true, checking this option indicates a positive achieved behavior; if false, it's a red-flag/negative observation */
  positive: boolean
  /** Short warning label shown on outside card if missed (when positive) or triggered (when negative) */
  shortIssueLabel?: string
}

export interface DailyQuestionDef {
  id: string
  title: string
  subtitle?: string
  mode: 'positive_behaviors' | 'red_flags'
  options: BehaviorOption[]
}

export interface DayEvaluationDef {
  day: number
  isExtension: boolean
  title: string
  focusBadge: string
  description: string
  questions: DailyQuestionDef[]
}

export interface SavedDailyEvaluation {
  day: number
  isExtension: boolean
  checkedOptionIds: string[]
  score: number // 0..100
  note: string
  weaknesses: string[] // human-readable weakness tags extracted from this day
  strengths: string[]
  author: string
  savedAt: string
}

// Scientific Supervisor Visit (distinct from Elite mentor daily checklist!)
export type CompetencyLevel = 0 | 1 | 2 | 3 // 0=لم يتحقق (0%), 1=بداية تطبيق (40%), 2=تطبيق معياري (75%), 3=إتقان كامل (100%)

export interface SupervisorDomainDef {
  id: string
  title: string
  frameworkRef: string
  weight: number // sums to 100
  description: string
  evidenceChecks: { id: string; text: string }[]
}

export interface SavedSupervisorVisit {
  id: string
  date: string
  day: number
  supervisorName: string
  visitType: 'mid_audit' | 'final_audit' | 'extension_audit'
  domains: Record<
    string,
    {
      level: CompetencyLevel
      checkedEvidenceIds: string[]
      finding: string
    }
  >
  totalScore: number // weighted 0..100
  recommendation: 'ready' | 'needs_coaching' | 'recommend_extension'
  summary: string
  actionPlan: string
  weaknesses: string[]
  strengths: string[]
}

export type FollowUpCategory =
  | 'daily_eval'
  | 'extension_eval'
  | 'supervisor_visit'
  | 'attendance_late'
  | 'policy_violation'
  | 'customer_praise'
  | 'sales_milestone'
  | 'coaching_note'
  | 'mentor_change'
  | 'program_extension'
  | 'program_assigned'

export interface FollowUpEntry {
  id: string
  date: string
  day: number
  category: FollowUpCategory
  title: string
  summary: string
  details: string
  author: string
  authorRole: 'elite' | 'supervisor' | 'trainer' | 'system'
  /** Direct impact on final passing percentage! e.g. -3, -5, +2, 0 */
  scoreImpact: number
  severity: 'info' | 'positive' | 'warning' | 'critical'
  /** Optional rich payload so clicking opens full details */
  snapshot?: {
    score?: number
    checkedLabels?: string[]
    missedLabels?: string[]
    redFlagLabels?: string[]
    domainScores?: { title: string; pct: number; levelLabel: string }[]
    oldMentorName?: string
    newMentorName?: string
    reason?: string
    recommendation?: string
  }
}

export type OnboardingStatus = 'active' | 'extended' | 'passed' | 'failed'

export interface OnboardingProgram {
  id: string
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
  supervisorName: string
  startDate: string
  currentDay: number // 1..6 (or 7..9 if extended)
  totalDays: 6 | 9
  status: OnboardingStatus
  wasExtended: boolean
  extensionReason?: string
  extensionChangedMentor?: boolean
  invoices: number
  finalExamScore: number | null // 0..100
  practicalScore: number | null // 0..100
  taskProgress: Record<number, PlanTaskProgress>
  dailyEvaluations: Record<number, SavedDailyEvaluation>
  supervisorVisits: SavedSupervisorVisit[]
  followUpLog: FollowUpEntry[]
}

export interface ScoreBreakdown {
  dailyAvg: number | null
  dailyWeight: number
  supervisorAvg: number | null
  supervisorWeight: number
  planAndInvoicesPct: number
  planWeight: number
  examAndPracticalPct: number | null
  examWeight: number
  baseWeightedScore: number
  followUpImpact: number // sum of scoreImpact from followUpLog (capped cleanly e.g. -25 to +15)
  finalScore: number // 0..100
  passThreshold: number // 80
  isPassing: boolean
  gapToPass: number // max(0, 80 - finalScore)
  missingReasons: string[]
  outsideWarnings: { label: string; severity: 'warning' | 'critical'; day?: number }[]
  strengths: string[]
}
