import {
  BEHAVIORAL_CRITERIA_8,
  CURRICULUM_15,
  DEFAULT_BEHAVIORAL_ALERT_CONFIG,
  PASS_MARK,
  PRACTICAL_EXAM_AXES,
  TASK_STATUS_META,
} from './curriculum15'
import type {
  AdditionalTrack,
  BehavioralAlertItem,
  BehavioralAssessmentEntry,
  BehavioralCriterionId,
  BehavioralMetrics,
  BehavioralRating,
  DayCardStatus,
  IncentiveStatus,
  JourneyStatus,
  OnboardingProgram15,
  PracticalExamAxisEntry,
  PracticalSkillLevel,
  SeparatedMetrics,
  SkillCategoryKey,
} from './types'

export const JOURNEY_STATUS_META: Record<
  JourneyStatus,
  { label: string; chipClass: string; desc: string }
> = {
  not_started: {
    label: 'لم يبدأ التأهيل',
    chipClass: '',
    desc: 'تم إسناد البائع الجديد لبائع النخبة ولم يبدأ تنفيذ اليوم الأول بعد.',
  },
  in_progress: {
    label: 'قيد التأهيل',
    chipClass: 'b',
    desc: 'البائع في مسار الأيام الخمسة عشر للتدريب الميداني والمعرفي.',
  },
  awaiting_final_eval: {
    label: 'بانتظار التقييم النهائي',
    chipClass: 'p',
    desc: 'بانتظار استكمال تسجيل نتيجة الاختبار النظري (قسم التدريب) والعملي (مشرف المبيعات) بشكل مستقل.',
  },
  in_additional_training: {
    label: 'قيد التأهيل الإضافي',
    chipClass: 'y',
    desc: 'مفتوح له أسبوع التأهيل الإضافي لمعالجة الفجوات وفق نتيجة التقييم الأول.',
  },
  awaiting_re_eval: {
    label: 'بانتظار إعادة التقييم',
    chipClass: 'y',
    desc: 'أكمل جدول أسبوع التأهيل الإضافي وبانتظار تسجيل نتيجة إعادة الاختبار.',
  },
  passed_ready: {
    label: 'اجتاز التأهيل – جاهز للبيع',
    chipClass: 'g',
    desc: 'اجتاز الاختبار النظري (≥80%) والاختبار العملي (≥80%) بصورة مستقلة وتم اعتماد جاهزيته.',
  },
  failed_admin_decision: {
    label: 'لم يجتز التأهيل – بانتظار القرار الإداري',
    chipClass: 'r',
    desc: 'لم يجتز التقييم في المحاولة الثانية؛ يُرفع تقرير شامل لإدارة المبيعات لاتخاذ القرار الإداري.',
  },
}

export const DAY_STATUS_META: Record<DayCardStatus, { label: string; chipClass: string }> = {
  not_started: { label: 'لم يبدأ', chipClass: '' },
  in_progress: { label: 'قيد التنفيذ', chipClass: 'b' },
  completed: { label: 'مكتمل', chipClass: 'g' },
  needs_review: { label: 'يحتاج إلى مراجعة', chipClass: 'r' },
}

export const INCENTIVE_STATUS_META: Record<IncentiveStatus, { label: string; chipClass: string }> = {
  not_eligible: { label: 'غير مستحق حاليًا', chipClass: '' },
  eligible_pending_approval: { label: 'مؤهل للاستحقاق – بانتظار الاعتماد', chipClass: 'y' },
  approved: { label: 'معتمد (400 ريال)', chipClass: 'g' },
}

export const ADDITIONAL_TRACK_LABELS: Record<AdditionalTrack, string> = {
  knowledge: 'المسار الأول: تأهيل معرفي إضافي (عدم اجتياز النظري)',
  practical: 'المسار الثاني: تأهيل عملي إضافي (عدم اجتياز العملي)',
  both: 'المسار الثالث: تأهيل معرفي وعملي إضافي (عدم اجتياز الاختبارين)',
}

/** Creates an empty behavioral assessment with NO automatic scores (all criteria = 'not_observed') */
export function createEmptyBehavioralEntry(): BehavioralAssessmentEntry {
  const ratings = {} as Record<BehavioralCriterionId, BehavioralRating>
  for (const c of BEHAVIORAL_CRITERIA_8) {
    ratings[c.id] = 'not_observed'
  }
  return {
    ratings,
    dailyScorePct: null,
    positiveBehaviors: '',
    needsImprovementBehaviors: '',
    observedSituation: '',
    correctiveAction: '',
    expectedBehavior: '',
    additionalNotes: '',
    resolutionStatus: 'none',
    followUpNote: '',
  }
}

/**
 * Exact Behavioral Score Formula (Section 3):
 * dailyScorePct = achievedSum / (ratedCount * 5) * 100
 * Excludes 'not_observed' completely. Returns null ("لم يتم التقييم") when ratedCount === 0.
 */
export function computeDailyBehavioralScore(ratings: Record<BehavioralCriterionId, BehavioralRating>) {
  let achievedSum = 0
  let ratedCount = 0
  const lowCriteriaIds: BehavioralCriterionId[] = []
  const score1Ids: BehavioralCriterionId[] = []

  for (const c of BEHAVIORAL_CRITERIA_8) {
    const val = ratings[c.id]
    if (val === 'not_observed' || val == null) continue
    achievedSum += val
    ratedCount++
    if (val <= 2) lowCriteriaIds.push(c.id)
    if (val === 1) score1Ids.push(c.id)
  }

  const maxPossible = ratedCount * 5
  const scorePct = ratedCount > 0 ? Math.round((achievedSum / maxPossible) * 100) : null

  return { scorePct, ratedCount, achievedSum, maxPossible, lowCriteriaIds, score1Ids }
}

/** Computes Behavioral Index, Trend, Per-Criterion Averages, and Configurable Early-Warning Alerts */
export function computeBehavioralMetrics(p: OnboardingProgram15): BehavioralMetrics {
  const cfg = p.behavioralAlertConfig || DEFAULT_BEHAVIORAL_ALERT_CONFIG
  const historyEntries: BehavioralMetrics['historyEntries'] = []

  // Collect Days 1..15 chronologically
  for (let d = 1; d <= 15; d++) {
    const ev = p.dailyEvals[d]
    if (!ev?.behavioral) continue
    const calc = computeDailyBehavioralScore(ev.behavioral.ratings)
    historyEntries.push({
      key: `day-${d}`,
      day: d,
      isAdditional: false,
      label: `ي${d}`,
      date: ev.savedAt || '',
      author: ev.author || p.eliteName,
      entry: { ...ev.behavioral, dailyScorePct: calc.scorePct },
    })
  }

  // Collect Additional Week days chronologically (Section 9)
  if (p.additionalWeek) {
    for (const ad of p.additionalWeek.schedule) {
      if (!ad.behavioral) continue
      const calc = computeDailyBehavioralScore(ad.behavioral.ratings)
      historyEntries.push({
        key: `add-${ad.dayNum}`,
        day: ad.dayNum,
        isAdditional: true,
        label: `إض${ad.dayNum}`,
        date: p.additionalWeek.startDate,
        author: p.eliteName,
        entry: { ...ad.behavioral, dailyScorePct: calc.scorePct },
      })
    }
  }

  const trendPoints: BehavioralMetrics['trendPoints'] = []
  const critBuckets = {} as Record<BehavioralCriterionId, { sum: number; count: number }>
  for (const c of BEHAVIORAL_CRITERIA_8) {
    critBuckets[c.id] = { sum: 0, count: 0 }
  }

  let evaluatedSum = 0
  let evaluatedDaysCount = 0
  let openNotesCount = 0
  let resolvedNotesCount = 0
  const alerts: BehavioralAlertItem[] = []

  // Track consecutive low scores (<= consecutiveLowMaxScore) per criterion across consecutive evaluated training days
  const consecutiveTracker = {} as Record<BehavioralCriterionId, number>
  for (const c of BEHAVIORAL_CRITERIA_8) consecutiveTracker[c.id] = 0

  for (const item of historyEntries) {
    const { entry, day, isAdditional, label } = item
    const calc = computeDailyBehavioralScore(entry.ratings)
    if (calc.scorePct !== null) {
      evaluatedSum += calc.scorePct
      evaluatedDaysCount++
      trendPoints.push({ label, day, isAdditional, scorePct: calc.scorePct })
    }

    for (const c of BEHAVIORAL_CRITERIA_8) {
      const val = entry.ratings[c.id]
      if (val !== 'not_observed' && val != null) {
        critBuckets[c.id].sum += val
        critBuckets[c.id].count++

        // Alert Rule 1: Score = 1 on any criterion
        if (cfg.alertOnScore1 && val === 1) {
          alerts.push({
            id: `AL-S1-${item.key}-${c.id}`,
            kind: 'score_1',
            criterionId: c.id,
            criterionTitle: c.title,
            dayLabel: isAdditional ? `الأسبوع الإضافي – يوم ${day}` : `اليوم ${day}`,
            message: `حصل على درجة (1 – غير مرضٍ) في معيار «${c.title.replace(/^\d+\.\s*/, '')}» (${isAdditional ? `يوم إضافي ${day}` : `اليوم ${day}`}).`,
            dayRef: day,
            isAdditional,
          })
        }

        // Alert Rule 2: Repeated <= consecutiveLowMaxScore over consecutiveDaysThreshold consecutive days
        if (val <= cfg.consecutiveLowMaxScore) {
          consecutiveTracker[c.id]++
          if (consecutiveTracker[c.id] >= cfg.consecutiveDaysThreshold) {
            alerts.push({
              id: `AL-CON-${item.key}-${c.id}`,
              kind: 'consecutive_low',
              criterionId: c.id,
              criterionTitle: c.title,
              dayLabel: isAdditional ? `الأسبوع الإضافي – يوم ${day}` : `اليوم ${day}`,
              message: `تكرار درجة (${cfg.consecutiveLowMaxScore} أو أقل) في معيار «${c.title.replace(/^\d+\.\s*/, '')}» خلال ${consecutiveTracker[c.id]} أيام تدريبية متتالية.`,
              dayRef: day,
              isAdditional,
            })
          }
        } else {
          consecutiveTracker[c.id] = 0
        }
      }
    }

    // Open vs Resolved behavioral notes & Alert Rule 3
    const hasLowOrNote =
      calc.lowCriteriaIds.length > 0 ||
      !!entry.needsImprovementBehaviors.trim() ||
      !!entry.observedSituation.trim()
    if (entry.resolutionStatus === 'open' || (entry.resolutionStatus === 'none' && calc.lowCriteriaIds.length > 0)) {
      openNotesCount++
      if (cfg.alertOnUnresolvedNote) {
        alerts.push({
          id: `AL-UNR-${item.key}`,
          kind: 'unresolved_note',
          dayLabel: isAdditional ? `الأسبوع الإضافي – يوم ${day}` : `اليوم ${day}`,
          message: `ملاحظة سلوكية مفتوحة دون إغلاق (${isAdditional ? `يوم إضافي ${day}` : `اليوم ${day}`}): ${entry.observedSituation || entry.needsImprovementBehaviors || 'تحتاج متابعة الإجراء التصحيحي'}.`,
          dayRef: day,
          isAdditional,
        })
      }
    } else if (entry.resolutionStatus === 'resolved' && hasLowOrNote) {
      resolvedNotesCount++
    }
  }

  // Also count behavioral gaps tracked in Day 14 / Additional Week
  for (const g of p.gaps) {
    if (g.category === 'behavioral') {
      if (g.status === 'resolved') resolvedNotesCount++
      else openNotesCount++
    }
  }

  const perCriterion = {} as BehavioralMetrics['perCriterion']
  const ranked: { id: BehavioralCriterionId; title: string; avg: number; pct: number }[] = []
  for (const c of BEHAVIORAL_CRITERIA_8) {
    const b = critBuckets[c.id]
    if (b.count > 0) {
      const avg = Number((b.sum / b.count).toFixed(2))
      const pct = Math.round((avg / 5) * 100)
      perCriterion[c.id] = { avg, pct, count: b.count }
      ranked.push({ id: c.id, title: c.title.replace(/^\d+\.\s*/, ''), avg, pct })
    } else {
      perCriterion[c.id] = { avg: null, pct: null, count: 0 }
    }
  }

  const sortedDesc = [...ranked].sort((a, b) => b.avg - a.avg)
  const highestCriteria = sortedDesc.filter((x) => x.avg >= 4).slice(0, 3)
  const improvementCriteria = [...ranked]
    .filter((x) => x.avg < 3.6)
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 3)

  // Current day behavioral score (exact day if evaluated, else latest evaluated day or null)
  const curDayEval = p.dailyEvals[p.currentDay]?.behavioral
  const curDayCalc = curDayEval ? computeDailyBehavioralScore(curDayEval.ratings) : null
  const currentDayScorePct =
    curDayCalc?.scorePct ?? (trendPoints.length > 0 ? trendPoints[trendPoints.length - 1].scorePct : null)

  const periodAveragePct =
    evaluatedDaysCount > 0 ? Math.round(evaluatedSum / evaluatedDaysCount) : null

  return {
    currentDayScorePct,
    periodAveragePct,
    evaluatedDaysCount,
    trendPoints,
    perCriterion,
    highestCriteria,
    improvementCriteria,
    openNotesCount,
    resolvedNotesCount,
    alerts,
    historyEntries,
  }
}

/** Calculate weighted practical exam score from per-axis scores & weights (admin-adjustable weights) */
export function computeWeightedPracticalScore(
  axisScores: Record<string, PracticalExamAxisEntry>
): number {
  let weightedSum = 0
  let weightTotal = 0
  for (const ax of PRACTICAL_EXAM_AXES) {
    const entry = axisScores[ax.id]
    if (!entry) continue
    const w = Math.max(0, Number(entry.weight) || 0)
    const sc = Math.max(0, Math.min(100, Number(entry.score) || 0))
    weightedSum += sc * w
    weightTotal += w
  }
  if (weightTotal <= 0) return 0
  return Math.round(weightedSum / weightTotal)
}

/**
 * Computes all metrics for a 15-day onboarding program with STRICT separation between:
 * 1. Task & Academy Completion %
 * 2. Practical Skill Mastery Levels (excluding 'not_applicable' so it never counts as 0/fail!)
 * 3. Independent Final Exam Results (Theory >= 80% AND Practical >= 80%, NEVER averaged!)
 * 4. Readiness Certification & Mentor Incentive Status
 */
export function computeProgramMetrics(p: OnboardingProgram15): SeparatedMetrics {
  const dayStatuses: SeparatedMetrics['dayStatuses'] = {}
  let totalTasksCount = 0
  let completedTasksCount = 0
  let totalCoursesCount = 0
  let completedCoursesCount = 0
  let completedDaysCount = 0
  let anyActivity = p.started

  for (const dayDef of CURRICULUM_15) {
    const allDayTasks = [...dayDef.trainingTasks, ...dayDef.practicalTasks]
    let dayDone = 0
    let dayTouched = false
    let dayNeedsReview = false

    for (const t of allDayTasks) {
      totalTasksCount++
      const st = p.taskProgress[t.id]?.status || 'not_done'
      if (st !== 'not_done') {
        dayTouched = true
        anyActivity = true
      }
      if (TASK_STATUS_META[st].countsAsDone) {
        dayDone++
        completedTasksCount++
      }
      if (st === 'needs_retraining') {
        dayNeedsReview = true
      }
    }

    for (const course of dayDef.academyCourses) {
      totalCoursesCount++
      if (p.academyProgress[`${dayDef.day}:${course}`]) {
        completedCoursesCount++
        dayTouched = true
        anyActivity = true
      }
    }

    const ev = p.dailyEvals[dayDef.day]
    if (ev) {
      dayTouched = true
      anyActivity = true
      if (ev.needsReviewFlag) dayNeedsReview = true
      // If any evaluated practical skill on this day is Level 1 ("لا يستطيع التنفيذ"), flag day as needs_review
      for (const lvl of Object.values(ev.practicalSkills)) {
        if (lvl === 1) dayNeedsReview = true
      }
    }

    const totalForDay = allDayTasks.length
    const pct = totalForDay > 0 ? Math.round((dayDone / totalForDay) * 100) : 0

    let status: DayCardStatus = 'not_started'
    if (dayDef.day === 15) {
      const bothRecorded = !!(p.theoryExamAttempt1 && p.practicalExamAttempt1)
      const oneRecorded = !!(p.theoryExamAttempt1 || p.practicalExamAttempt1)
      if (bothRecorded && p.theoryExamAttempt1!.score >= PASS_MARK && p.practicalExamAttempt1!.score >= PASS_MARK) {
        status = 'completed'
      } else if (bothRecorded) {
        status = 'needs_review'
      } else if (oneRecorded || dayTouched) {
        status = 'in_progress'
      }
    } else {
      if (dayNeedsReview) {
        status = 'needs_review'
      } else if (dayDone === totalForDay && totalForDay > 0 && (!!ev || dayDef.day === 14)) {
        status = 'completed'
      } else if (dayTouched) {
        status = 'in_progress'
      }
    }

    if (status === 'completed') completedDaysCount++
    dayStatuses[dayDef.day] = { status, doneCount: dayDone, totalCount: totalForDay, pct }
  }

  const taskCompletionPct = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0
  const academyCompletionPct = totalCoursesCount > 0 ? Math.round((completedCoursesCount / totalCoursesCount) * 100) : 0

  // 2. Skill Mastery Levels (5 categories — STRICTLY excluding 'not_applicable')
  const buckets: Record<SkillCategoryKey, { sum: number; count: number; pending: number }> = {
    products: { sum: 0, count: 0, pending: 0 },
    sales: { sum: 0, count: 0, pending: 0 },
    customer_service: { sum: 0, count: 0, pending: 0 },
    operations: { sum: 0, count: 0, pending: 0 },
    compliance: { sum: 0, count: 0, pending: 0 },
  }

  const weakSkillsDays1To13: { day: number; label: string; level: number }[] = []
  let pendingEvaluationSkillsCount = 0
  const strengthsSet = new Set<string>()

  const practiceTotals = {
    customersServed: 0,
    coSales: 0,
    soloSales: 0,
    invoicesIssued: 0,
    roleplaysDone: 0,
    opsExercisesDone: 0,
  }

  const pushRating = (cat: SkillCategoryKey, lvl: PracticalSkillLevel | undefined) => {
    if (!lvl) return
    if (lvl === 'not_applicable') {
      buckets[cat].pending++
      pendingEvaluationSkillsCount++
      return
    }
    buckets[cat].sum += lvl
    buckets[cat].count++
  }

  for (const dayDef of CURRICULUM_15) {
    const ev = p.dailyEvals[dayDef.day]
    if (!ev) continue

    // Practice volume totals (purely practice indicators)
    practiceTotals.customersServed += ev.practiceMetrics.customersServed || 0
    practiceTotals.coSales += ev.practiceMetrics.coSales || 0
    practiceTotals.soloSales += ev.practiceMetrics.soloSales || 0
    practiceTotals.invoicesIssued += ev.practiceMetrics.invoicesIssued || 0
    practiceTotals.roleplaysDone += ev.practiceMetrics.roleplaysDone || 0
    practiceTotals.opsExercisesDone += ev.practiceMetrics.opsExercisesDone || 0

    // Discipline items -> compliance bucket
    const discVals = Object.values(ev.discipline)
    const discYes = discVals.filter((v) => v === 'yes').length
    const discApplicable = discVals.filter((v) => v !== 'na').length
    if (discApplicable > 0) {
      const discLvl = Math.max(1, Math.min(4, Math.round((discYes / discApplicable) * 4))) as 1 | 2 | 3 | 4
      pushRating('compliance', discLvl)
    }

    // Practical skills of that day
    for (const sk of dayDef.practicalEvalSkills) {
      const lvl = ev.practicalSkills[sk.id]
      if (!lvl) continue
      pushRating(sk.category, lvl)
      if (lvl !== 'not_applicable' && lvl <= 2 && dayDef.day <= 13) {
        weakSkillsDays1To13.push({ day: dayDef.day, label: sk.label, level: lvl })
      }
      if (lvl === 4) {
        strengthsSet.add(sk.label)
      }
    }

    // Customer handling items -> customer_service / sales
    pushRating('customer_service', ev.customerHandling.greeting)
    pushRating('sales', ev.customerHandling.discovery)
    pushRating('sales', ev.customerHandling.presentation)
    pushRating('sales', ev.customerHandling.objections)
    pushRating('customer_service', ev.customerHandling.initiative)
    pushRating('compliance', ev.customerHandling.feedbackAcceptance)

    if (ev.feedback.strengths.trim()) {
      strengthsSet.add(ev.feedback.strengths.trim())
    }
  }

  const skillLevels = {} as SeparatedMetrics['skillLevels']
  for (const key of Object.keys(buckets) as SkillCategoryKey[]) {
    const b = buckets[key]
    if (b.count > 0) {
      const avg = Number((b.sum / b.count).toFixed(1))
      skillLevels[key] = {
        avgLevel: avg,
        pct: Math.round((avg / 4) * 100),
        ratedCount: b.count,
        pendingCount: b.pending,
      }
    } else {
      skillLevels[key] = {
        avgLevel: null,
        pct: null,
        ratedCount: 0,
        pendingCount: b.pending,
      }
    }
  }

  const openGapsCount = p.gaps.filter((g) => g.status !== 'resolved').length
  const resolvedGapsCount = p.gaps.filter((g) => g.status === 'resolved').length

  // 3. STRICT INDEPENDENT PASS/FAIL DECISION LOGIC (Section 9, 10, 11)
  // Never average theory and practical! Both must be >= 80% independently.
  const t1 = p.theoryExamAttempt1
  const p1 = p.practicalExamAttempt1
  const t2 = p.theoryExamAttempt2
  const p2 = p.practicalExamAttempt2

  const effectiveTheory = t2 ?? t1
  const effectivePractical = p2 ?? p1

  const theoryStatus: SeparatedMetrics['theoryStatus'] = !effectiveTheory
    ? 'pending'
    : effectiveTheory.score >= PASS_MARK
      ? 'passed'
      : 'failed'

  const practicalStatus: SeparatedMetrics['practicalStatus'] = !effectivePractical
    ? 'pending'
    : effectivePractical.score >= PASS_MARK
      ? 'passed'
      : 'failed'

  // Determine if Attempt 1 requires Additional Week
  let additionalTrackNeeded: AdditionalTrack | null = null
  let needsAdditionalWeek = false
  if (t1 && p1) {
    const t1Pass = t1.score >= PASS_MARK
    const p1Pass = p1.score >= PASS_MARK
    if (!t1Pass && p1Pass) {
      additionalTrackNeeded = 'knowledge'
      needsAdditionalWeek = true
    } else if (t1Pass && !p1Pass) {
      additionalTrackNeeded = 'practical'
      needsAdditionalWeek = true
    } else if (!t1Pass && !p1Pass) {
      additionalTrackNeeded = 'both'
      needsAdditionalWeek = true
    }
  }

  // Compute exact Journey Status (7 official statuses)
  let journeyStatus: JourneyStatus = 'in_progress'

  if (!anyActivity && !t1 && !p1) {
    journeyStatus = 'not_started'
  } else if (t1 && p1) {
    const t1Pass = t1.score >= PASS_MARK
    const p1Pass = p1.score >= PASS_MARK
    if (t1Pass && p1Pass) {
      journeyStatus = 'passed_ready'
    } else {
      // Failed at least one on Attempt 1 -> check Attempt 2 for whichever failed!
      const needT2 = !t1Pass
      const needP2 = !p1Pass
      const hasAllRequiredReExams = (!needT2 || !!t2) && (!needP2 || !!p2)

      if (hasAllRequiredReExams) {
        const finalTheoryPass = (t2 ?? t1).score >= PASS_MARK
        const finalPracticalPass = (p2 ?? p1).score >= PASS_MARK
        journeyStatus =
          finalTheoryPass && finalPracticalPass ? 'passed_ready' : 'failed_admin_decision'
      } else {
        // Still in Additional Week or awaiting re-eval
        const allAddDaysDone =
          !!p.additionalWeek &&
          p.additionalWeek.schedule.length > 0 &&
          p.additionalWeek.schedule.every((d) => d.completed)
        journeyStatus = allAddDaysDone ? 'awaiting_re_eval' : 'in_additional_training'
      }
    }
  } else if (t1 || p1) {
    // Only one exam recorded -> strictly "بانتظار التقييم النهائي" (NOT pass, NOT fail!)
    journeyStatus = 'awaiting_final_eval'
  } else {
    // No final exams recorded yet
    const days1to14Done = Array.from({ length: 14 }, (_, i) => i + 1).every(
      (d) => dayStatuses[d]?.status === 'completed'
    )
    journeyStatus = days1to14Done || p.currentDay >= 15 ? 'awaiting_final_eval' : 'in_progress'
  }

  // 4. Readiness & Mentor Incentive (400 SAR)
  const isReadyForSales = journeyStatus === 'passed_ready'
  let incentiveStatus: IncentiveStatus = 'not_eligible'
  if (isReadyForSales) {
    incentiveStatus = p.incentiveApproved ? 'approved' : 'eligible_pending_approval'
  }

  // 5. Behavioral & Professional Metrics (Strictly independent from Task Completion % and 80% Exam Pass!)
  const behavioral = computeBehavioralMetrics(p)

  return {
    journeyStatus,
    completedDaysCount,
    dayStatuses,
    completedTasksCount,
    totalTasksCount,
    taskCompletionPct,
    completedCoursesCount,
    totalCoursesCount,
    academyCompletionPct,
    skillLevels,
    openGapsCount,
    resolvedGapsCount,
    effectiveTheory,
    effectivePractical,
    theoryStatus,
    practicalStatus,
    additionalTrackNeeded,
    needsAdditionalWeek,
    isReadyForSales,
    incentiveStatus,
    strengths: Array.from(strengthsSet).slice(0, 6),
    weakSkillsDays1To13,
    pendingEvaluationSkillsCount,
    practiceTotals,
    behavioral,
  }
}
