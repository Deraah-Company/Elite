import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Award,
  Calendar,
  CalendarPlus,
  FileText,
  GraduationCap,
  Microscope,
  RefreshCw,
  ScrollText,
} from 'lucide-react'
import { DEFAULT_ADDITIONAL_WEEK_SCHEDULE, PASS_MARK } from '../data/curriculum15'
import {
  ADDITIONAL_TRACK_LABELS,
  computeProgramMetrics,
  JOURNEY_STATUS_META,
} from '../data/scoring'
import type {
  AdditionalWeekPlan,
  BehavioralAlertConfig,
  EliteMentor,
  FollowUpEntry,
  OnboardingProgram15,
  PracticalExamAttempt,
  SavedDailyEval15,
  SupervisorFollowUpVisit,
  TaskExecutionStatus,
  TheoreticalExamAttempt,
  TrainingGap,
  UserRoleView,
} from '../data/types'
import { AdditionalWeekPanel } from './AdditionalWeekPanel'
import { DayDetailView } from './DayDetailView'
import { FollowUpLogPanel } from './FollowUpLogPanel'
import { ProgressDashboardPanel } from './ProgressDashboardPanel'
import { ReadinessCertificatePanel } from './ReadinessCertificatePanel'
import { ChangeEliteModal } from './RegisterModals'
import { ReportsModal15 } from './ReportsModal15'
import { SupervisorFollowUpPanel } from './SupervisorFollowUpPanel'

type DetailTab = 'journey' | 'additional' | 'certification' | 'supervisor' | 'log'

interface Props {
  program: OnboardingProgram15
  elites: EliteMentor[]
  roleView: UserRoleView
  onBack: () => void
  onUpdateProgram: (updated: OnboardingProgram15, toastMsg?: string) => void
}

export function ProgramDetail({ program, elites, roleView, onBack, onUpdateProgram }: Props) {
  const [tab, setTab] = useState<DetailTab>('journey')
  const [selectedDay, setSelectedDay] = useState<number>(Math.min(15, Math.max(1, program.currentDay)))
  const [showChangeElite, setShowChangeElite] = useState(false)
  const [showReports, setShowReports] = useState(false)

  useEffect(() => {
    setSelectedDay(Math.min(15, Math.max(1, program.currentDay)))
    setTab('journey')
  }, [program.id])

  const metrics = computeProgramMetrics(program)
  const stMeta = JOURNEY_STATUS_META[metrics.journeyStatus]

  function updateTaskStatus(taskId: string, status: TaskExecutionStatus) {
    const now = new Date().toISOString().slice(0, 10)
    onUpdateProgram({
      ...program,
      started: true,
      currentDay: Math.max(program.currentDay, selectedDay),
      taskProgress: {
        ...program.taskProgress,
        [taskId]: { status, updatedAt: now },
      },
    })
  }

  function toggleAcademyCourse(day: number, course: string) {
    const key = `${day}:${course}`
    onUpdateProgram({
      ...program,
      started: true,
      academyProgress: {
        ...program.academyProgress,
        [key]: !program.academyProgress[key],
      },
    })
  }

  function updateAlertConfig(cfg: BehavioralAlertConfig) {
    onUpdateProgram(
      { ...program, behavioralAlertConfig: cfg },
      'تم تحديث ضوابط التنبيه المبكر للمشكلات السلوكية'
    )
  }

  function resolveBehavioralDayNote(dayNum: number, isAdditional: boolean, followUpNote: string) {
    if (isAdditional && program.additionalWeek) {
      const nextSchedule = program.additionalWeek.schedule.map((d) =>
        d.dayNum === dayNum && d.behavioral
          ? {
              ...d,
              behavioral: {
                ...d.behavioral,
                resolutionStatus: 'resolved' as const,
                followUpNote,
              },
            }
          : d
      )
      onUpdateProgram(
        {
          ...program,
          additionalWeek: { ...program.additionalWeek, schedule: nextSchedule },
        },
        `تم توثيق تحسن الملاحظة السلوكية (اليوم الإضافي ${dayNum}) مع حفظ السجل السابق`
      )
      return
    }
    const existing = program.dailyEvals[dayNum]
    if (!existing?.behavioral) return
    onUpdateProgram(
      {
        ...program,
        dailyEvals: {
          ...program.dailyEvals,
          [dayNum]: {
            ...existing,
            behavioral: {
              ...existing.behavioral,
              resolutionStatus: 'resolved',
              followUpNote,
            },
          },
        },
      },
      `تم توثيق تحسن الملاحظة السلوكية (اليوم ${dayNum}) وإغلاقها مع الحفاظ على السجل التاريخي`
    )
  }

  function saveDailyEval(day: number, evalData: SavedDailyEval15) {
    const logEntry: FollowUpEntry = {
      id: `FL15-D${day}-${Date.now().toString().slice(-4)}`,
      date: evalData.savedAt,
      day,
      category: 'daily_eval',
      title: `نموذج المتابعة اليومية – اليوم ${day}`,
      summary: `الأسئلة الشفهية: ${evalData.knowledge.oralAnswered}/3 · ممارسة: ${evalData.practiceMetrics.customersServed} عميل`,
      details: `نقاط القوة: ${evalData.feedback.strengths || '—'}\nنقطة التطوير: ${evalData.feedback.mainDevPoint || '—'}\nالمطلوب لليوم التالي: ${evalData.feedback.nextDayFocus || '—'}`,
      author: evalData.author,
      authorRole: 'elite',
      severity: evalData.needsReviewFlag ? 'warning' : 'positive',
    }

    const filteredLogs = program.followUpLog.filter(
      (l) => !(l.day === day && l.category === 'daily_eval')
    )

    onUpdateProgram(
      {
        ...program,
        started: true,
        currentDay: Math.max(program.currentDay, Math.min(15, day)),
        dailyEvals: { ...program.dailyEvals, [day]: evalData },
        followUpLog: [logEntry, ...filteredLogs],
      },
      `تم حفظ المتابعة اليومية لليوم ${day} بنجاح`
    )
  }

  function addGap(gap: TrainingGap) {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const logEntry: FollowUpEntry = {
      id: `FL15-G-${Date.now().toString().slice(-4)}`,
      date: now,
      day: selectedDay,
      category: 'gap_logged',
      title: `تسجيل فجوة تدريبية: ${gap.area}`,
      summary: gap.description,
      details: `النشاط المطلوب: ${gap.requiredActivity}\nالتطبيق العملي: ${gap.practicalApplication}`,
      author: program.eliteName,
      authorRole: 'elite',
      severity: 'warning',
    }
    onUpdateProgram(
      {
        ...program,
        gaps: [gap, ...program.gaps],
        followUpLog: [logEntry, ...program.followUpLog],
      },
      `تم تسجيل فجوة تدريبية في محور «${gap.area}»`
    )
  }

  function updateGap(updatedGap: TrainingGap) {
    onUpdateProgram({
      ...program,
      gaps: program.gaps.map((g) => (g.id === updatedGap.id ? updatedGap : g)),
    })
  }

  function deleteGap(gapId: string) {
    onUpdateProgram(
      {
        ...program,
        gaps: program.gaps.filter((g) => g.id !== gapId),
      },
      'تم حذف الفجوة التدريبية'
    )
  }

  function updateDay14Trial(ready: boolean, notes: string) {
    onUpdateProgram({
      ...program,
      day14TrialReady: ready,
      day14TrialNotes: notes,
    })
  }

  function maybeAutoInitAdditionalWeek(nextProg: OnboardingProgram15): OnboardingProgram15 {
    const m = computeProgramMetrics(nextProg)
    let updated = nextProg
    if (m.needsAdditionalWeek && m.additionalTrackNeeded && !updated.additionalWeek) {
      updated = {
        ...updated,
        additionalWeek: {
          track: m.additionalTrackNeeded,
          startDate: new Date().toISOString().slice(0, 10),
          totalDays: 6,
          reEvalDate: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
          schedule: DEFAULT_ADDITIONAL_WEEK_SCHEDULE.map((d) => ({ ...d, completed: false, notes: '' })),
        },
      }
    }
    if (m.isReadyForSales && !updated.certifiedAt) {
      updated = { ...updated, certifiedAt: new Date().toISOString().slice(0, 10) }
    }
    return updated
  }

  function saveTheoryExam(attempt: 1 | 2, data: TheoreticalExamAttempt) {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const logEntry: FollowUpEntry = {
      id: `FL15-TH-${Date.now().toString().slice(-4)}`,
      date: now,
      day: 15,
      category: attempt === 1 ? 'final_exam_theory' : 're_eval_result',
      title: attempt === 1
        ? `الاختبار النظري النهائي: ${data.score}% (${data.passed ? 'اجتاز' : 'لم يجتز'})`
        : `إعادة الاختبار النظري (المحاولة 2): ${data.score}% (${data.passed ? 'اجتاز' : 'لم يجتز'})`,
      summary: `حد الاجتياز ${PASS_MARK}% · المحاور الضعيفة: ${data.weakAxes.length ? data.weakAxes.join('، ') : 'لا يوجد'}`,
      details: data.notes || `نتيجة الاختبار النظري: ${data.score}%`,
      author: data.evaluatorName,
      authorRole: 'training',
      severity: data.passed ? 'positive' : 'critical',
    }

    const base: OnboardingProgram15 = {
      ...program,
      started: true,
      currentDay: 15,
      theoryExamAttempt1: attempt === 1 ? data : program.theoryExamAttempt1,
      theoryExamAttempt2: attempt === 2 ? data : program.theoryExamAttempt2,
      followUpLog: [logEntry, ...program.followUpLog],
    }

    const finalized = maybeAutoInitAdditionalWeek(base)
    const nextMetrics = computeProgramMetrics(finalized)
    const extraMsg =
      nextMetrics.isReadyForSales
        ? ' — اجتاز الاختبارين وأصبح «جاهز للبيع» ✓'
        : nextMetrics.journeyStatus === 'failed_admin_decision'
          ? ' — لم يجتز المحاولة الثانية (بانتظار القرار الإداري)'
          : nextMetrics.needsAdditionalWeek && attempt === 1
            ? ` — تم فتح أسبوع التأهيل الإضافي (${ADDITIONAL_TRACK_LABELS[nextMetrics.additionalTrackNeeded!]})`
            : ''

    onUpdateProgram(finalized, `تم حفظ نتيجة الاختبار النظري (${data.score}%)${extraMsg}`)
  }

  function savePracticalExam(attempt: 1 | 2, data: PracticalExamAttempt) {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const logEntry: FollowUpEntry = {
      id: `FL15-PR-${Date.now().toString().slice(-4)}`,
      date: now,
      day: 15,
      category: attempt === 1 ? 'final_exam_practical' : 're_eval_result',
      title: attempt === 1
        ? `الاختبار العملي النهائي: ${data.totalScore}% (${data.passed ? 'اجتاز' : 'لم يجتز'})`
        : `إعادة الاختبار العملي (المحاولة 2): ${data.totalScore}% (${data.passed ? 'اجتاز' : 'لم يجتز'})`,
      summary: `المقيّم: ${data.evaluatorName} · حد الاجتياز ${PASS_MARK}%`,
      details: `${data.notes || ''}\nالفجوات: ${data.gapsToFix.join('، ') || 'لا يوجد'}`,
      author: data.evaluatorName,
      authorRole: 'supervisor',
      severity: data.passed ? 'positive' : 'critical',
    }

    const base: OnboardingProgram15 = {
      ...program,
      started: true,
      currentDay: 15,
      practicalExamAttempt1: attempt === 1 ? data : program.practicalExamAttempt1,
      practicalExamAttempt2: attempt === 2 ? data : program.practicalExamAttempt2,
      followUpLog: [logEntry, ...program.followUpLog],
    }

    const finalized = maybeAutoInitAdditionalWeek(base)
    const nextMetrics = computeProgramMetrics(finalized)
    const extraMsg =
      nextMetrics.isReadyForSales
        ? ' — اجتاز الاختبارين وأصبح «جاهز للبيع» ✓'
        : nextMetrics.journeyStatus === 'failed_admin_decision'
          ? ' — لم يجتز المحاولة الثانية (بانتظار القرار الإداري)'
          : nextMetrics.needsAdditionalWeek && attempt === 1
            ? ` — تم فتح أسبوع التأهيل الإضافي (${ADDITIONAL_TRACK_LABELS[nextMetrics.additionalTrackNeeded!]})`
            : ''

    onUpdateProgram(finalized, `تم حفظ نتيجة الاختبار العملي (${data.totalScore}%)${extraMsg}`)
  }

  function updateAdditionalWeek(plan: AdditionalWeekPlan) {
    onUpdateProgram({
      ...program,
      additionalWeek: plan,
    })
  }

  function saveSupervisorVisit(visit: SupervisorFollowUpVisit) {
    const logEntry: FollowUpEntry = {
      id: `FL15-${visit.id}`,
      date: `${visit.date} 18:00`,
      day: visit.day,
      category: 'supervisor_visit',
      title: `زيارة متابعة مشرف المبيعات (اليوم ${visit.day})`,
      summary: visit.supervisorNotes.slice(0, 120),
      details: `ملاحظات المشرف: ${visit.supervisorNotes}\nتوجيه للنخبة: ${visit.mentorDirectives}\nتوجيه للبائع: ${visit.traineeDirectives}\nإجراءات المتابعة: ${visit.followUpActions}`,
      author: visit.supervisorName,
      authorRole: 'supervisor',
      severity: visit.readinessAssessment === 'needs_gap_plan' ? 'warning' : 'positive',
    }
    onUpdateProgram(
      {
        ...program,
        supervisorVisits: [visit, ...program.supervisorVisits],
        followUpLog: [logEntry, ...program.followUpLog],
      },
      'تم حفظ زيارة متابعة مشرف المبيعات بنجاح'
    )
  }

  function handleChangeElite(newEliteEmpNo: string, reason: string) {
    const target = elites.find((e) => e.empNo === newEliteEmpNo)
    if (!target) return
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const logEntry: FollowUpEntry = {
      id: `FL15-CHG-${Date.now().toString().slice(-4)}`,
      date: now,
      day: program.currentDay,
      category: 'mentor_change',
      title: `تعديل بائع النخبة إلى ${target.name}`,
      summary: `نقل من ${program.eliteName} إلى ${target.name} (${target.showroomName}).`,
      details: `السبب: ${reason}\nمدير المعرض الجديد: ${target.storeManagerName}`,
      author: program.supervisorName,
      authorRole: 'supervisor',
      severity: 'info',
    }
    onUpdateProgram(
      {
        ...program,
        eliteEmpNo: target.empNo,
        eliteName: target.name,
        showroomCode: target.showroomCode,
        showroomName: target.showroomName,
        storeManagerName: target.storeManagerName,
        supervisorName: target.supervisorName,
        followUpLog: [logEntry, ...program.followUpLog],
      },
      `تم تعديل بائع النخبة إلى ${target.name}`
    )
  }

  return (
    <div>
      {/* Hero Header showing ALL required Section 3 fields clearly without duplication */}
      <section className="band plum">
        <div className="wrap">
          <div className="row between" style={{ marginBottom: 10 }}>
            <button type="button" className="btn alt sm" onClick={onBack}>
              <ArrowRight size={16} /> العودة للوحة الرئيسية
            </button>
            <div className="row" style={{ gap: 8 }}>
              <span className={`chip ${stMeta.chipClass}`} style={{ fontSize: 13.5, padding: '4px 12px' }}>
                {stMeta.label}
              </span>
              <span className="kicker">اليوم {program.currentDay} من 15 · مكتمل {metrics.completedDaysCount}/15</span>
            </div>
          </div>

          <div className="row between" style={{ alignItems: 'flex-end' }}>
            <div>
              <h1 className="mega" style={{ fontSize: 'clamp(32px, 4.6vw, 54px)', margin: '4px 0' }}>
                {program.newName}
              </h1>
              <div className="mini" style={{ opacity: .92, lineHeight: 1.8 }}>
                الرقم الوظيفي: <b>{program.newEmpNo}</b> · تاريخ بداية التأهيل: <b>{program.startDate}</b> · الإقليم: <b>{program.regionName}</b>
                <br />
                معرض التدريب: <b>{program.showroomName}</b> · بائع النخبة المدرب: <b>{program.eliteName}</b> · مدير المعرض: <b>{program.storeManagerName}</b> · مشرف المبيعات: <b>{program.supervisorName}</b>
              </div>
            </div>

            <div className="row" style={{ gap: 8 }}>
              <button type="button" className="btn alt sm" onClick={() => setShowChangeElite(true)}>
                <RefreshCw size={15} /> تعديل النخبة
              </button>
              <button type="button" className="btn gold sm" onClick={() => setShowReports(true)}>
                <FileText size={15} /> التقارير (يومي · مشرف · نهائي)
              </button>
            </div>
          </div>

          <div className="row" style={{ marginTop: 14, gap: 8 }}>
            <span className="sticker">إنجاز المهام: {metrics.taskCompletionPct}%</span>
            <span className={`sticker ${metrics.theoryStatus === 'passed' ? 'mint' : metrics.theoryStatus === 'failed' ? 'red' : 'gold'}`}>
              النظري: {metrics.effectiveTheory ? `${metrics.effectiveTheory.score}%` : 'بانتظار الاختبار'}
            </span>
            <span className={`sticker ${metrics.practicalStatus === 'passed' ? 'mint' : metrics.practicalStatus === 'failed' ? 'red' : 'gold'}`}>
              العملي: {metrics.effectivePractical ? `${metrics.effectivePractical.score}%` : 'بانتظار الاختبار'}
            </span>
            <span className={`sticker ${metrics.openGapsCount > 0 ? 'red' : 'mint'}`}>
              فجوات مفتوحة: {metrics.openGapsCount}
            </span>
          </div>
        </div>
        <svg className="wave" viewBox="0 0 1440 46" preserveAspectRatio="none" aria-hidden>
          <path d="M0 22 C 120 4, 240 40, 360 22 S 600 4, 720 22 960 40, 1080 22 1320 4, 1440 22 V46 H0Z" fill="var(--cream)" />
        </svg>
      </section>

      <div className="wrap main-pad">
        {/* Strictly Separated 4-Pillar Progress Dashboard + Professional Behavior Index (Section 14 & Behavioral 5-6) */}
        <ProgressDashboardPanel
          program={program}
          metrics={metrics}
          roleView={roleView}
          onJumpToExams={() => {
            setTab('journey')
            setSelectedDay(15)
          }}
          onJumpToCert={metrics.isReadyForSales ? () => setTab('certification') : undefined}
          onJumpToAdditional={metrics.needsAdditionalWeek ? () => setTab('additional') : undefined}
          onUpdateAlertConfig={updateAlertConfig}
          onResolveBehavioralDayNote={resolveBehavioralDayNote}
        />

        {/* Strengths & Open Gaps Quick Strip (Section 3) */}
        <div className="grid g2" style={{ gap: 12, marginTop: 12 }}>
          <div className="outside-issues clean">
            <div className="outside-issues-title">نقاط القوة المرصودة ({metrics.strengths.length}):</div>
            {metrics.strengths.length > 0 ? (
              <div className="issue-pills">
                {metrics.strengths.slice(0, 4).map((s, i) => (
                  <span key={i} className="chip g" style={{ fontSize: 11.5 }}>{s}</span>
                ))}
              </div>
            ) : (
              <div className="mini muted">تظهر تلقائيًا من التقييمات اليومية والمهارات المتقنة (مستوى 4).</div>
            )}
          </div>

          <div className={`outside-issues ${metrics.openGapsCount === 0 ? 'clean' : ''}`}>
            <div className="outside-issues-title">الفجوات التدريبية المفتوحة ({metrics.openGapsCount}):</div>
            {metrics.openGapsCount > 0 ? (
              <div className="issue-pills">
                {program.gaps
                  .filter((g) => g.status !== 'resolved')
                  .slice(0, 4)
                  .map((g) => (
                    <span key={g.id} className="issue-pill">
                      {g.area}: {g.description.slice(0, 48)}
                    </span>
                  ))}
              </div>
            ) : (
              <div className="mini" style={{ color: '#065f46', fontWeight: 800 }}>لا توجد فجوات تدريبية مفتوحة حاليًا.</div>
            )}
          </div>
        </div>

        {/* Main Workspace Tabs */}
        <div className="tabs">
          <button type="button" className={tab === 'journey' ? 'on' : ''} onClick={() => setTab('journey')}>
            <Calendar size={17} /> رحلة الـ 15 يومًا (5 مراحل)
          </button>

          {/* Additional Week Tab ONLY shown if Attempt 1 failed Theory, Practical, or Both (NEVER shown if passed both!) */}
          {metrics.needsAdditionalWeek && (
            <button type="button" className={tab === 'additional' ? 'on' : ''} style={{ borderColor: '#d97706' }} onClick={() => setTab('additional')}>
              <CalendarPlus size={17} /> أسبوع التأهيل الإضافي – معالجة الفجوات
            </button>
          )}

          {/* Certification Tab ONLY shown when BOTH exams >= 80% */}
          {metrics.isReadyForSales && (
            <button type="button" className={tab === 'certification' ? 'on sup-tab' : ''} onClick={() => setTab('certification')}>
              <GraduationCap size={17} /> اعتماد الجاهزية – جاهز للبيع ✓
            </button>
          )}

          <button type="button" className={tab === 'supervisor' ? 'on sup-tab' : ''} onClick={() => setTab('supervisor')}>
            <Microscope size={17} /> متابعة مشرف المبيعات ({program.supervisorVisits.length})
          </button>

          <button type="button" className={tab === 'log' ? 'on' : ''} onClick={() => setTab('log')}>
            <ScrollText size={17} /> سجل المتابعة ({program.followUpLog.length})
          </button>
        </div>

        {/* Tab Views */}
        {tab === 'journey' && (
          <DayDetailView
            program={program}
            metrics={metrics}
            roleView={roleView}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onUpdateTaskStatus={updateTaskStatus}
            onToggleAcademyCourse={toggleAcademyCourse}
            onSaveDailyEval={saveDailyEval}
            onAddGap={addGap}
            onUpdateGap={updateGap}
            onDeleteGap={deleteGap}
            onUpdateDay14Trial={updateDay14Trial}
            onSaveTheoryExam={saveTheoryExam}
            onSavePracticalExam={savePracticalExam}
            onJumpToAdditionalWeek={() => setTab('additional')}
            onJumpToCertification={() => setTab('certification')}
          />
        )}

        {tab === 'additional' && metrics.needsAdditionalWeek && (
          <AdditionalWeekPanel
            program={program}
            metrics={metrics}
            roleView={roleView}
            onUpdateAdditionalWeek={updateAdditionalWeek}
            onAddGap={addGap}
            onUpdateGap={updateGap}
            onSaveTheoryAttempt2={saveTheoryExam}
            onSavePracticalAttempt2={savePracticalExam}
            onOpenReport={() => setShowReports(true)}
          />
        )}

        {tab === 'certification' && metrics.isReadyForSales && (
          <ReadinessCertificatePanel
            program={program}
            metrics={metrics}
            roleView={roleView}
            onUpdateRecommendations={(text) =>
              onUpdateProgram({ ...program, postTrainingRecommendations: text })
            }
            onToggleIncentiveApproval={(approved) =>
              onUpdateProgram(
                { ...program, incentiveApproved: approved },
                approved ? 'تم اعتماد استحقاق حافز بائع النخبة (400 ريال) إداريًا' : 'تم إلغاء الاعتماد الإداري للحافز'
              )
            }
            onOpenReport={() => setShowReports(true)}
          />
        )}

        {tab === 'supervisor' && (
          <SupervisorFollowUpPanel
            program={program}
            metrics={metrics}
            roleView={roleView}
            onSaveVisit={saveSupervisorVisit}
          />
        )}

        {tab === 'log' && (
          <FollowUpLogPanel
            program={program}
            onAddEntry={(entry) =>
              onUpdateProgram(
                { ...program, followUpLog: [entry, ...program.followUpLog] },
                'تم حفظ الملاحظة في سجل المتابعة'
              )
            }
          />
        )}
      </div>

      {/* Modals */}
      {showChangeElite && (
        <ChangeEliteModal
          program={program}
          elites={elites}
          onClose={() => setShowChangeElite(false)}
          onChangeElite={handleChangeElite}
        />
      )}
      {showReports && (
        <ReportsModal15
          program={program}
          metrics={metrics}
          onClose={() => setShowReports(false)}
        />
      )}
    </div>
  )
}
