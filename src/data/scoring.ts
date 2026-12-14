import { COMPETENCY_LEVELS, DAY_EVALUATIONS, PLAN_TASKS, SUPERVISOR_SCIENTIFIC_DOMAINS } from './templates'
import type {
  CompetencyLevel,
  DayEvaluationDef,
  OnboardingProgram,
  ScoreBreakdown,
} from './types'

export const PASS_THRESHOLD = 80

/** Compute score (0..100), extracted weaknesses, and strengths for a Behavioral Daily/Extension Evaluation */
export function computeDailyEvalResult(def: DayEvaluationDef, checkedIds: string[]) {
  const checkedSet = new Set(checkedIds)
  let totalPos = 0
  let checkedPos = 0
  let redFlagsTriggered = 0
  const weaknesses: string[] = []
  const strengths: string[] = []

  for (const q of def.questions) {
    for (const opt of q.options) {
      if (opt.positive) {
        totalPos++
        if (checkedSet.has(opt.id)) {
          checkedPos++
          strengths.push(opt.text)
        } else if (opt.shortIssueLabel) {
          weaknesses.push(opt.shortIssueLabel)
        }
      } else {
        // Red flag: checking it triggers a penalty and warning
        if (checkedSet.has(opt.id)) {
          redFlagsTriggered++
          weaknesses.push(opt.shortIssueLabel || opt.text)
        }
      }
    }
  }

  const basePct = totalPos > 0 ? (checkedPos / totalPos) * 100 : 100
  // Each red flag deducts 8 points from that day's evaluation score
  const score = Math.max(0, Math.min(100, Math.round(basePct - redFlagsTriggered * 8)))

  return { score, weaknesses, strengths, checkedPos, totalPos, redFlagsTriggered }
}

/** Compute weighted scientific score for a Supervisor Visit */
export function computeSupervisorVisitScore(
  domainsState: Record<string, { level: CompetencyLevel; checkedEvidenceIds: string[]; finding: string }>
) {
  let weightedSum = 0
  let totalWeight = 0
  const weaknesses: string[] = []
  const strengths: string[] = []
  const domainScores: { title: string; pct: number; levelLabel: string }[] = []

  for (const dom of SUPERVISOR_SCIENTIFIC_DOMAINS) {
    const st = domainsState[dom.id]
    const level = st?.level ?? 0
    const meta = COMPETENCY_LEVELS.find((l) => l.level === level) || COMPETENCY_LEVELS[0]
    const evTotal = dom.evidenceChecks.length
    const evChecked = st?.checkedEvidenceIds?.length ?? 0
    const evPct = evTotal > 0 ? (evChecked / evTotal) * 100 : meta.pct
    // Scientific blend: 70% competency rubric level + 30% verified field evidence checks
    const domainPct = Math.round(meta.pct * 0.7 + evPct * 0.3)

    weightedSum += domainPct * dom.weight
    totalWeight += dom.weight
    domainScores.push({ title: dom.title, pct: domainPct, levelLabel: meta.label })

    if (domainPct < 65) {
      weaknesses.push(`تدقيق المشرف: ضعف في ${dom.title.replace(/^\d+\.\s*/, '')} (${domainPct}%)`)
    } else if (domainPct >= 85) {
      strengths.push(`تميز علمي: ${dom.title.replace(/^\d+\.\s*/, '')} (${domainPct}%)`)
    }
  }

  const totalScore = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0
  return { totalScore, weaknesses, strengths, domainScores }
}

/**
 * Master live readiness & passing score calculator.
 * Transparently combines:
 * - Daily/Extension Behavioral Evaluations (35%)
 * - Scientific Supervisor Visits (25%)
 * - Plan Tasks & Invoices Progress (20%)
 * - Practical & Final Exam Scores (20%)
 * PLUS direct impact from Follow-up Log entries (scoreImpact), so logging an incident or achievement
 * visibly and immediately updates the final passing %!
 */
export function computeProgramScore(p: OnboardingProgram): ScoreBreakdown {
  const dailyList = Object.values(p.dailyEvaluations)
  // If extended, give extension days (7-9) slightly higher weight (1.5x) so real improvement shows clearly!
  let dailyAvg: number | null = null
  if (dailyList.length > 0) {
    let wSum = 0
    let wTot = 0
    for (const d of dailyList) {
      const w = d.isExtension ? 1.5 : 1
      wSum += d.score * w
      wTot += w
    }
    dailyAvg = Math.round(wSum / wTot)
  }

  let supervisorAvg: number | null = null
  if (p.supervisorVisits.length > 0) {
    // Latest scientific visit carries 60% weight if multiple exist, else 100%
    if (p.supervisorVisits.length === 1) {
      supervisorAvg = p.supervisorVisits[0].totalScore
    } else {
      const sorted = [...p.supervisorVisits].sort((a, b) => a.date.localeCompare(b.date))
      const latest = sorted[sorted.length - 1].totalScore
      const earlierAvg =
        sorted.slice(0, -1).reduce((s, v) => s + v.totalScore, 0) / (sorted.length - 1)
      supervisorAvg = Math.round(latest * 0.65 + earlierAvg * 0.35)
    }
  }

  // Plan tasks up to currentDay (or all totalDays if passed/failed)
  const relevantTasks = PLAN_TASKS.filter((t) => t.day <= p.totalDays)
  const doneTasks = relevantTasks.filter((t) => p.taskProgress[t.id]?.done).length
  const dueTasks = relevantTasks.filter((t) => t.day <= Math.min(p.currentDay, p.totalDays))
  const doneDueTasks = dueTasks.filter((t) => p.taskProgress[t.id]?.done).length
  const taskCompletionPct = dueTasks.length > 0 ? (doneDueTasks / dueTasks.length) * 100 : 100

  const invoiceTarget = p.wasExtended ? 6 : 5
  const invoicePct = Math.min(100, (p.invoices / invoiceTarget) * 100)
  const planAndInvoicesPct = Math.round(taskCompletionPct * 0.65 + invoicePct * 0.35)

  // Exam & Practical
  let examAndPracticalPct: number | null = null
  if (p.finalExamScore != null && p.practicalScore != null) {
    examAndPracticalPct = Math.round(p.finalExamScore * 0.55 + p.practicalScore * 0.45)
  } else if (p.finalExamScore != null) {
    examAndPracticalPct = p.finalExamScore
  } else if (p.practicalScore != null) {
    examAndPracticalPct = p.practicalScore
  }

  // Dynamic normalization across available components so early days still show a true live readiness %!
  const parts: { val: number; weight: number }[] = []
  if (dailyAvg !== null) parts.push({ val: dailyAvg, weight: 35 })
  if (supervisorAvg !== null) parts.push({ val: supervisorAvg, weight: 25 })
  parts.push({ val: planAndInvoicesPct, weight: 20 })
  if (examAndPracticalPct !== null) parts.push({ val: examAndPracticalPct, weight: 20 })

  const activeWeightSum = parts.reduce((s, x) => s + x.weight, 0)
  const baseWeightedScore =
    activeWeightSum > 0
      ? Math.round(parts.reduce((s, x) => s + x.val * x.weight, 0) / activeWeightSum)
      : 0

  // Direct impact from Follow-up Log!
  const rawImpact = p.followUpLog.reduce((s, e) => s + (e.scoreImpact || 0), 0)
  const followUpImpact = Math.max(-25, Math.min(15, rawImpact))

  const finalScore = Math.max(0, Math.min(100, baseWeightedScore + followUpImpact))
  const isPassing = finalScore >= PASS_THRESHOLD
  const gapToPass = Math.max(0, PASS_THRESHOLD - finalScore)

  // Collect outside warnings (visible directly on the outside card!)
  const outsideWarnings: { label: string; severity: 'warning' | 'critical'; day?: number }[] = []
  const seenLabels = new Set<string>()

  const pushWarning = (label: string, severity: 'warning' | 'critical', day?: number) => {
    const key = label.trim()
    if (!key || seenLabels.has(key)) return
    seenLabels.add(key)
    outsideWarnings.push({ label: key, severity, day })
  }

  // 1. Critical/warning incidents from Follow-up Log (most recent first)
  const sortedLogs = [...p.followUpLog].sort((a, b) => b.date.localeCompare(a.date))
  for (const log of sortedLogs) {
    if (log.severity === 'critical' || log.scoreImpact < 0) {
      pushWarning(
        `${log.title}${log.scoreImpact < 0 ? ` (${log.scoreImpact}%)` : ''}`,
        log.severity === 'critical' ? 'critical' : 'warning',
        log.day
      )
    }
  }

  // 2. Weaknesses from daily evaluations (latest days first)
  const sortedDays = Object.values(p.dailyEvaluations).sort((a, b) => b.day - a.day)
  for (const d of sortedDays) {
    const def = DAY_EVALUATIONS[d.day]
    for (const w of d.weaknesses) {
      const isRedFlag =
        def?.questions
          .filter((q) => q.mode === 'red_flags')
          .some((q) => q.options.some((o) => (o.shortIssueLabel || o.text) === w && d.checkedOptionIds.includes(o.id))) ??
        false
      pushWarning(`${w} (يوم ${d.day})`, isRedFlag ? 'critical' : 'warning', d.day)
    }
  }

  // 3. Weaknesses from latest supervisor scientific visit
  if (p.supervisorVisits.length > 0) {
    const latestSup = [...p.supervisorVisits].sort((a, b) => b.date.localeCompare(a.date))[0]
    for (const w of latestSup.weaknesses) {
      pushWarning(w, 'warning', latestSup.day)
    }
  }

  // 4. Invoice/exam deficits
  if (p.currentDay >= 4 && p.invoices < invoiceTarget) {
    pushWarning(`الفواتير أقل من المستهدف (${p.invoices}/${invoiceTarget})`, 'warning')
  }
  if (p.finalExamScore != null && p.finalExamScore < 80) {
    pushWarning(`الاختبار النهائي أقل من 80% (${p.finalExamScore}%)`, 'critical')
  }

  // Missing reasons before graduation
  const missingReasons: string[] = []
  if (finalScore < PASS_THRESHOLD) {
    missingReasons.push(`نسبة الاجتياز الإجمالية (${finalScore}%) أقل من حد النجاح (80%) بفارق ${gapToPass}%`)
  }
  if (dailyAvg !== null && dailyAvg < 75) {
    missingReasons.push(`متوسط تقييمات النخبة اليومية منخفض (${dailyAvg}%)`)
  }
  if (supervisorAvg === null) {
    missingReasons.push('لم تُسجّل زيارة المشرف العلمية بعد')
  } else if (supervisorAvg < 75) {
    missingReasons.push(`نتيجة زيارة المشرف العلمية (${supervisorAvg}%) أقل من المعيار`)
  }
  if (p.invoices < invoiceTarget) {
    missingReasons.push(`لم يحقق مستهدف الفواتير (${p.invoices} من ${invoiceTarget})`)
  }
  if (p.finalExamScore === null) {
    missingReasons.push('لم يُرصد الاختبار النهائي بعد')
  } else if (p.finalExamScore < 80) {
    missingReasons.push(`الاختبار النهائي (${p.finalExamScore}%) أقل من 80%`)
  }
  if (followUpImpact < 0) {
    missingReasons.push(`سجل المتابعة تسبّب في خصم (${followUpImpact}%) من النتيجة النهائية`)
  }
  if (doneTasks < relevantTasks.length && p.currentDay >= p.totalDays) {
    missingReasons.push(`متبقٍ ${relevantTasks.length - doneTasks} بند لم يكتمل في الخطة`)
  }

  // Strengths
  const strengths: string[] = []
  const seenStr = new Set<string>()
  const addStr = (s: string) => {
    if (!seenStr.has(s)) {
      seenStr.add(s)
      strengths.push(s)
    }
  }
  for (const log of sortedLogs) {
    if (log.severity === 'positive') {
      addStr(`${log.title}${log.scoreImpact > 0 ? ` (+${log.scoreImpact}%)` : ''}`)
    }
  }
  if (p.supervisorVisits.length > 0) {
    const latestSup = [...p.supervisorVisits].sort((a, b) => b.date.localeCompare(a.date))[0]
    latestSup.strengths.forEach(addStr)
  }
  if (dailyAvg !== null && dailyAvg >= 85) {
    addStr(`أداء يومي ممتاز مع النخبة (${dailyAvg}%)`)
  }
  if (p.invoices >= invoiceTarget) {
    addStr(`تجاوز مستهدف الفواتير (${p.invoices} فاتورة)`)
  }

  return {
    dailyAvg,
    dailyWeight: 35,
    supervisorAvg,
    supervisorWeight: 25,
    planAndInvoicesPct,
    planWeight: 20,
    examAndPracticalPct,
    examWeight: 20,
    baseWeightedScore,
    followUpImpact,
    finalScore,
    passThreshold: PASS_THRESHOLD,
    isPassing,
    gapToPass,
    missingReasons,
    outsideWarnings,
    strengths,
  }
}
