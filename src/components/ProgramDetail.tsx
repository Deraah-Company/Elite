import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Award,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Flame,
  Microscope,
  PlayCircle,
  RefreshCw,
  ScrollText,
  UserCheck,
} from 'lucide-react'
import { computeProgramScore } from '../data/scoring'
import { DAY_TITLES, PLAN_TASKS } from '../data/templates'
import type {
  EliteMentor,
  FollowUpEntry,
  OnboardingProgram,
  PlanTaskTemplate,
  SavedDailyEvaluation,
  SavedSupervisorVisit,
} from '../data/types'
import { DailyBehavioralEval } from './DailyBehavioralEval'
import { FollowUpLogPanel } from './FollowUpLogPanel'
import { FullReportModal } from './FullReportModal'
import { ReadinessGauge } from './ReadinessGauge'
import { ChangeEliteModal, ExtendProgramModal } from './RegisterModals'
import { SupervisorScientificVisit } from './SupervisorScientificVisit'

type Tab = 'plan' | 'supervisor' | 'log'

interface Props {
  program: OnboardingProgram
  elites: EliteMentor[]
  onBack: () => void
  onUpdateProgram: (updated: OnboardingProgram, toastMsg?: string) => void
}

export function ProgramDetail({ program, elites, onBack, onUpdateProgram }: Props) {
  const [tab, setTab] = useState<Tab>('plan')
  const [selectedDay, setSelectedDay] = useState<number>(Math.min(program.currentDay, program.totalDays))
  const [showDayEval, setShowDayEval] = useState<boolean>(false)
  const [showChangeElite, setShowChangeElite] = useState(false)
  const [showExtend, setShowExtend] = useState(false)
  const [showReport, setShowReport] = useState(false)
  const [closeFeedback, setCloseFeedback] = useState<{ ok: boolean; msg: string } | null>(null)
  const evalRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setSelectedDay(Math.min(program.currentDay, program.totalDays))
    setShowDayEval(false)
  }, [program.id])

  const score = computeProgramScore(program)
  const statusMap: Record<OnboardingProgram['status'], [string, string]> = {
    active: ['جارٍ', 'm'],
    extended: ['تمديد 3 أيام', 'y'],
    passed: ['تخرّج بنجاح 🎉', 'g'],
    failed: ['لم يجتز', 'r'],
  }

  function handleSaveDaily(day: number, evaluation: SavedDailyEvaluation) {
    const newLogEntry: FollowUpEntry = {
      id: `FL-D${day}-${Date.now().toString().slice(-4)}`,
      date: evaluation.savedAt,
      day,
      category: evaluation.isExtension ? 'extension_eval' : 'daily_eval',
      title: evaluation.isExtension ? `تقييم التمديد العلاجي – اليوم ${day}` : `تقييم النخبة اليومي – اليوم ${day}`,
      summary: `الدرجة ${evaluation.score}% · ${evaluation.weaknesses.length ? `${evaluation.weaknesses.length} ملاحظة ضعف` : 'أداء مكتمل دون ملاحظات سلبية'}`,
      details:
        evaluation.note ||
        (evaluation.weaknesses.length
          ? `ملاحظات الضعف المرصودة:\n- ${evaluation.weaknesses.join('\n- ')}`
          : 'أنجز كافة السلوكيات الإيجابية المطلوبة لليوم.'),
      author: evaluation.author,
      authorRole: 'elite',
      scoreImpact: 0,
      severity: evaluation.score >= 80 ? 'positive' : evaluation.score >= 65 ? 'warning' : 'critical',
      snapshot: {
        score: evaluation.score,
        checkedLabels: evaluation.strengths,
        missedLabels: evaluation.weaknesses,
      },
    }

    const filteredLog = program.followUpLog.filter(
      (l) => !(l.day === day && (l.category === 'daily_eval' || l.category === 'extension_eval'))
    )

    onUpdateProgram(
      {
        ...program,
        currentDay: Math.max(program.currentDay, Math.min(day, program.totalDays)),
        dailyEvaluations: { ...program.dailyEvaluations, [day]: evaluation },
        followUpLog: [newLogEntry, ...filteredLog],
      },
      `تم حفظ تقييم نهاية اليوم ${day} (${evaluation.score}%) وتحديث نسبة الاجتياز`
    )
  }

  function handleSaveSupervisorVisit(visit: SavedSupervisorVisit) {
    const recLabel =
      visit.recommendation === 'ready'
        ? 'جاهز للاستقلال والتخرّج'
        : visit.recommendation === 'needs_coaching'
          ? 'يحتاج متابعة مكثفة'
          : 'يوصى بالتمديد 3 أيام'

    const logEntry: FollowUpEntry = {
      id: `FL-${visit.id}`,
      date: visit.date,
      day: visit.day,
      category: 'supervisor_visit',
      title: `زيارة المشرف العلمية (اليوم ${visit.day})`,
      summary: `النتيجة العلمية: ${visit.totalScore}% · التوصية: ${recLabel}`,
      details: `${visit.summary}\n\nخطة العمل:\n${visit.actionPlan}`,
      author: visit.supervisorName,
      authorRole: 'supervisor',
      scoreImpact: 0,
      severity: visit.totalScore >= 80 ? 'positive' : visit.totalScore >= 65 ? 'warning' : 'critical',
      snapshot: {
        score: visit.totalScore,
        recommendation: recLabel,
        missedLabels: visit.weaknesses,
        checkedLabels: visit.strengths,
      },
    }

    onUpdateProgram(
      {
        ...program,
        supervisorVisits: [...program.supervisorVisits, visit],
        followUpLog: [logEntry, ...program.followUpLog],
      },
      `تم اعتماد زيارة المشرف العلمية (${visit.totalScore}%)`
    )
  }

  function handleAddFollowUp(entry: FollowUpEntry) {
    onUpdateProgram(
      {
        ...program,
        followUpLog: [entry, ...program.followUpLog],
      },
      `تم تسجيل القيد وتطبيق الأثر (${entry.scoreImpact > 0 ? `+${entry.scoreImpact}%` : `${entry.scoreImpact}%`}) على النتيجة النهائية`
    )
  }

  function handleDeleteFollowUp(entryId: string) {
    onUpdateProgram(
      {
        ...program,
        followUpLog: program.followUpLog.filter((x) => x.id !== entryId),
      },
      'تم حذف القيد وإعادة حساب نسبة الاجتياز'
    )
  }

  function handleChangeElite(newEliteEmpNo: string, reason: string) {
    const target = elites.find((e) => e.empNo === newEliteEmpNo)
    if (!target) return
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const logEntry: FollowUpEntry = {
      id: `FL-CHG-${Date.now().toString().slice(-5)}`,
      date: now,
      day: program.currentDay,
      category: 'mentor_change',
      title: `تعديل بائع النخبة إلى ${target.name}`,
      summary: `تم نقل التدريب من ${program.eliteName} إلى ${target.name} (${target.showroomName}).`,
      details: `السبب: ${reason}\nالمعرض الجديد: ${target.showroomName}`,
      author: program.supervisorName,
      authorRole: 'supervisor',
      scoreImpact: 0,
      severity: 'info',
      snapshot: {
        oldMentorName: program.eliteName,
        newMentorName: target.name,
        reason,
      },
    }

    onUpdateProgram(
      {
        ...program,
        eliteEmpNo: target.empNo,
        eliteName: target.name,
        showroomCode: target.showroomCode,
        showroomName: target.showroomName,
        supervisorName: target.supervisorName,
        followUpLog: [logEntry, ...program.followUpLog],
      },
      `تم تعديل بائع النخبة إلى ${target.name} بنجاح`
    )
  }

  function handleConfirmExtend(mode: 'same' | 'change', newEliteEmpNo: string | null, reason: string) {
    const target = mode === 'change' && newEliteEmpNo ? elites.find((e) => e.empNo === newEliteEmpNo) : null
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')

    const logEntry: FollowUpEntry = {
      id: `FL-EXT-${Date.now().toString().slice(-5)}`,
      date: now,
      day: program.currentDay,
      category: 'program_extension',
      title: target
        ? `تمديد التدريب (+3 أيام) مع تغيير النخبة إلى ${target.name}`
        : `تمديد التدريب (+3 أيام) مع نفس النخبة (${program.eliteName})`,
      summary: `تم فتح أيام التمديد العلاجية (7، 8، 9) بمهام وتقييم علاجي مختلف. ${reason}`,
      details: `قرار التمديد: ${target ? `تغيير بائع النخبة من ${program.eliteName} إلى ${target.name}` : `الاستمرار مع نفس بائع النخبة ${program.eliteName}`}\nسبب التمديد: ${reason}`,
      author: program.supervisorName,
      authorRole: 'supervisor',
      scoreImpact: 0,
      severity: 'warning',
      snapshot: {
        oldMentorName: target ? program.eliteName : undefined,
        newMentorName: target ? target.name : undefined,
        reason,
      },
    }

    onUpdateProgram(
      {
        ...program,
        status: 'extended',
        wasExtended: true,
        totalDays: 9,
        currentDay: Math.max(7, program.currentDay),
        extensionReason: reason,
        extensionChangedMentor: !!target,
        eliteEmpNo: target ? target.empNo : program.eliteEmpNo,
        eliteName: target ? target.name : program.eliteName,
        showroomCode: target ? target.showroomCode : program.showroomCode,
        showroomName: target ? target.showroomName : program.showroomName,
        supervisorName: target ? target.supervisorName : program.supervisorName,
        followUpLog: [logEntry, ...program.followUpLog],
      },
      'تم تفعيل تمديد 3 أيام (أيام 7–9) وفتح المهام والتقييم العلاجي!'
    )
    setCloseFeedback(null)
    setTab('plan')
    setSelectedDay(7)
    setShowDayEval(false)
  }

  function handleCloseProgram() {
    if (score.finalScore >= 80) {
      onUpdateProgram(
        { ...program, status: 'passed' },
        `مبروك! تخرّج ${program.newName} بنسبة اجتياز ${score.finalScore}% 🎉`
      )
      setCloseFeedback({
        ok: true,
        msg: `تم اعتماد تخرّج البائع ${program.newName} بنجاح بنسبة ${score.finalScore}% 🎉 — تبدأ خطة المتابعة 30/60/90 مع المشرف.`,
      })
    } else if (!program.wasExtended) {
      setCloseFeedback({
        ok: false,
        msg: `نسبة الاجتياز الحالية (${score.finalScore}%) أقل من 80% — يُنصح بتمديد التدريب +3 أيام مع اختيار الاستمرار مع نفس النخبة أو تغييره.`,
      })
      setShowExtend(true)
    } else {
      onUpdateProgram(
        { ...program, status: 'failed' },
        `أُغلق البرنامج بعد التمديد بنسبة ${score.finalScore}% (أقل من 80%)`
      )
      setCloseFeedback({
        ok: false,
        msg: `أُغلق البرنامج بعد انتهاء فترة التمديد بنسبة ${score.finalScore}% (أقل من حد التخرّج 80%). يُرفع التقرير الشامل لإدارة الموارد البشرية.`,
      })
    }
  }

  function toggleTask(taskId: number, done: boolean, value?: number) {
    const nextProg = {
      ...program.taskProgress,
      [taskId]: {
        done,
        value: value ?? program.taskProgress[taskId]?.value,
        doneBy: program.eliteName,
        doneAt: new Date().toISOString().slice(0, 10),
      },
    }
    const invTask = PLAN_TASKS.find((t) => t.id === taskId && (t.title.includes('فاتور') || t.title.includes('فواتير')))
    const nextInvoices = invTask && value != null ? Math.max(program.invoices, value) : program.invoices

    onUpdateProgram({
      ...program,
      invoices: nextInvoices,
      taskProgress: nextProg,
    })
  }

  function openDayEvaluation() {
    setShowDayEval(true)
    setTimeout(() => {
      evalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const planDays = Array.from({ length: program.totalDays }, (_, i) => i + 1)
  const itemsForDay = PLAN_TASKS.filter((t) => t.day === selectedDay)
  const eliteTasks = itemsForDay.filter((t) => t.owner === 'elite')
  const sellerTasks = itemsForDay.filter((t) => t.owner === 'seller')
  const supervisorTasks = itemsForDay.filter((t) => t.owner === 'supervisor')
  const dayEval = program.dailyEvaluations[selectedDay]
  const dayDoneCount = itemsForDay.filter((t) => program.taskProgress[t.id]?.done).length

  function renderTaskCard(it: PlanTaskTemplate) {
    const pr = program.taskProgress[it.id]
    const done = !!pr?.done
    return (
      <div key={it.id} className={`ditem ${done ? 'done' : ''}`}>
        <button
          type="button"
          className="tick-btn"
          onClick={() => toggleTask(it.id, !done)}
          title={done ? 'إلغاء الإتمام' : 'تأشير كمُنجز'}
        >
          {done ? '✓' : ''}
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 900, fontSize: 14.5 }}>
            {it.title}
            <span className={`owner-tag ${it.owner}`}>
              {it.owner === 'elite' ? 'النخبة' : it.owner === 'seller' ? 'البائع الجديد' : 'المشرف'}
            </span>
          </div>
          <div className="mini muted" style={{ marginTop: 2 }}>{it.details}</div>
          <div className="row" style={{ gap: 8, marginTop: 6 }}>
            {it.courseTitle && (
              <span className="chip m" style={{ fontSize: 11.5 }}>
                <PlayCircle size={13} /> فيديو / دورة: {it.courseTitle}
              </span>
            )}
            {it.kind === 'target' && it.target && (
              <div className="row" style={{ gap: 6 }}>
                <input
                  type="number"
                  min={0}
                  className="input sm"
                  style={{ width: 72 }}
                  value={pr?.value ?? ''}
                  placeholder="0"
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    toggleTask(it.id, v >= it.target!, v)
                  }}
                />
                <span className="mini muted">من المستهدف ({it.target})</span>
              </div>
            )}
            {done && pr?.doneAt && (
              <span className="mini" style={{ color: '#059669', fontWeight: 800 }}>
                ✓ تم الإنجاز ({pr.doneAt})
              </span>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Hero */}
      <section className="band plum">
        <div className="wrap">
          <div className="row between" style={{ marginBottom: 10 }}>
            <button className="btn alt sm" onClick={onBack}>
              <ArrowRight size={16} /> العودة لكروت النخبة والبرامج
            </button>
            <div className="row" style={{ gap: 8 }}>
              <span className={`chip ${statusMap[program.status][1]}`} style={{ fontSize: 13.5, padding: '4px 12px' }}>
                {statusMap[program.status][0]}
              </span>
              <span className="kicker">
                اليوم {program.currentDay} من {program.totalDays}
              </span>
            </div>
          </div>

          <h1 className="mega" style={{ fontSize: 'clamp(34px, 5vw, 60px)' }}>{program.newName}</h1>
          <p className="lead" style={{ fontSize: 16 }}>
            يتدرّب مع بائع النخبة <b>{program.eliteName}</b> في <b>{program.showroomName}</b> ({program.regionName})
            · ثم يعود لفرعه: <b>{program.homeShowroom}</b> · المشرف: <b>{program.supervisorName}</b>
          </p>

          <div className="row" style={{ marginTop: 14, gap: 10 }}>
            <span className={`sticker ${score.finalScore >= 80 ? 'mint' : score.finalScore >= 65 ? 'gold' : 'red'}`}>
              نسبة الاجتياز الحية: {score.finalScore}%
            </span>
            <span className="sticker gold">{program.invoices} فواتير منجزة</span>
            <span className="sticker">
              {Object.keys(program.dailyEvaluations).length}/{program.totalDays} تقييم يومي
            </span>
            <span className="sticker">
              {program.supervisorVisits.length} زيارة مشرف علمية
            </span>
          </div>
        </div>
        <svg className="wave" viewBox="0 0 1440 46" preserveAspectRatio="none" aria-hidden>
          <path d="M0 22 C 120 4, 240 40, 360 22 S 600 4, 720 22 960 40, 1080 22 1320 4, 1440 22 V46 H0Z" fill="var(--cream)" />
        </svg>
      </section>

      <div className="wrap main-pad">
        {/* Action Bar: Change Elite + Extend +3 Days + Full Report + Close Program */}
        <div className="row between" style={{ marginTop: 16, gap: 10 }}>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn alt sm" onClick={() => setShowChangeElite(true)}>
              <RefreshCw size={15} /> تعديل بائع النخبة
            </button>
            {!program.wasExtended && program.status === 'active' && (
              <button className="btn gold sm" onClick={() => setShowExtend(true)}>
                <CalendarPlus size={15} /> تمديد التدريب (+3 أيام)
              </button>
            )}
            <button className="btn alt sm" onClick={() => setShowReport(true)}>
              <FileText size={15} /> عرض التقرير الكامل
            </button>
          </div>

          <div className="row" style={{ gap: 8 }}>
            <div className="row" style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 30, padding: '4px 12px', gap: 8 }}>
              <span className="mini muted" style={{ fontWeight: 800 }}>الفواتير:</span>
              <input
                type="number"
                min={0}
                max={30}
                className="input sm"
                style={{ width: 58, padding: '2px 6px' }}
                value={program.invoices}
                onChange={(e) => onUpdateProgram({ ...program, invoices: Math.max(0, Number(e.target.value)) })}
              />
              <span className="mini muted" style={{ fontWeight: 800 }}>الاختبار %:</span>
              <input
                type="number"
                min={0}
                max={100}
                placeholder="—"
                className="input sm"
                style={{ width: 62, padding: '2px 6px' }}
                value={program.finalExamScore ?? ''}
                onChange={(e) =>
                  onUpdateProgram({
                    ...program,
                    finalExamScore: e.target.value === '' ? null : Math.min(100, Math.max(0, Number(e.target.value))),
                  })
                }
              />
            </div>

            {(program.status === 'active' || program.status === 'extended') && (
              <button className="btn mint sm" onClick={handleCloseProgram}>
                <CheckCircle2 size={16} /> إنهاء البرنامج وتطبيق التخرّج
              </button>
            )}
          </div>
        </div>

        {closeFeedback && (
          <div className={`callout ${closeFeedback.ok ? 'success' : 'danger'}`} style={{ marginTop: 12, fontWeight: 800 }}>
            {closeFeedback.msg}
          </div>
        )}

        {/* Prominent Live 80% Readiness Gauge */}
        <ReadinessGauge score={score} />

        {/* Outside Weaknesses Snapshot */}
        {score.outsideWarnings.length > 0 && (
          <div className="outside-issues" style={{ marginTop: 14 }}>
            <div className="outside-issues-title">
              الملاحظات ونقاط الضعف الظاهرة على الكارت الخارجي ({score.outsideWarnings.length}):
            </div>
            <div className="issue-pills">
              {score.outsideWarnings.map((w, i) => (
                <span key={i} className={`issue-pill ${w.severity === 'warning' ? 'warn' : ''}`}>
                  {w.severity === 'critical' ? '🚨 ' : '⚠️ '}
                  {w.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Main Workspace Tabs (Default = Daily Plan + End-of-Day Evaluation!) */}
        <div className="tabs">
          <button className={tab === 'plan' ? 'on' : ''} onClick={() => setTab('plan')}>
            <Calendar size={17} /> خطة وبنود الأيام ({program.totalDays} أيام) + تقييم نهاية اليوم
          </button>
          <button className={tab === 'supervisor' ? 'on sup-tab' : ''} onClick={() => setTab('supervisor')}>
            <Microscope size={17} /> زيارة المشرف العلمية ({program.supervisorVisits.length})
          </button>
          <button className={tab === 'log' ? 'on' : ''} onClick={() => setTab('log')}>
            <ScrollText size={17} /> سجل المتابعة المؤثر ({program.followUpLog.length})
          </button>
        </div>

        {/* Tab 1 (DEFAULT): 6/9-Day Calendar -> Daily Tasks (Elite + New Seller videos/courses) -> End-of-Day "قيّم اليوم" Button */}
        {tab === 'plan' && (
          <div className="box">
            <div className="row between" style={{ marginBottom: 12 }}>
              <div>
                <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Award size={22} color="var(--magenta)" /> تقويم ومهام الأيام ({program.totalDays} أيام)
                </div>
                <div className="muted mini">
                  اختر اليوم لتتابع مهام <b>بائع النخبة</b> مع البائع الجديد، ومهام <b>البائع الجديد</b> (فيديوهات، دورات، فواتير)، وفي آخر اليوم اضغط <b>«قيّم اليوم»</b> لفتح التقييم السلوكي الخاص بهذا اليوم.
                </div>
              </div>
              {program.wasExtended && (
                <span className="chip y" style={{ fontSize: 13 }}>
                  <Flame size={14} /> مفعّل: تمديد 3 أيام (7–9) بتقييم علاجي مختلف
                </span>
              )}
            </div>

            {/* Visual Day Calendar Strip */}
            <div className="day-strip">
              {planDays.map((d) => {
                const tasks = PLAN_TASKS.filter((t) => t.day === d)
                const done = tasks.filter((t) => program.taskProgress[t.id]?.done).length
                const ev = program.dailyEvaluations[d]
                const isExt = d > 6
                const isSel = selectedDay === d
                const dayDate = new Date(new Date(program.startDate).getTime() + (d - 1) * 864e5)
                const dateLabel = dayDate.toLocaleDateString('ar-SA-u-nu-latn', { day: 'numeric', month: 'short' })

                return (
                  <button
                    key={d}
                    type="button"
                    className={`day-pill ${isSel ? 'sel' : ''} ${isExt ? 'ext' : ''} ${done === tasks.length && tasks.length > 0 ? 'scored' : ''}`}
                    style={{ minWidth: 118, flex: '1 1 118px' }}
                    onClick={() => {
                      setSelectedDay(d)
                      setShowDayEval(false)
                    }}
                  >
                    <span className="mini muted" style={{ fontSize: 11 }}>{dateLabel}</span>
                    <span style={{ fontWeight: 900, fontSize: 14, color: isExt ? '#b45309' : 'var(--magenta)' }}>
                      {isExt ? `تمديد · يوم ${d}` : `اليوم ${d}`}
                    </span>
                    <small style={{ maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: '2px 0' }}>
                      {DAY_TITLES[d]?.replace(/^تمديد \d · /, '')}
                    </small>
                    <div className="row" style={{ gap: 5, marginTop: 3 }}>
                      <span className="chip b" style={{ fontSize: 11, padding: '1px 7px' }}>
                        بنود {done}/{tasks.length}
                      </span>
                      <span
                        className={`chip ${!ev ? '' : ev.score >= 80 ? 'g' : ev.score >= 65 ? 'y' : 'r'}`}
                        style={{ fontSize: 11, padding: '1px 7px' }}
                      >
                        {ev ? `تقييم ${ev.score}%` : 'لم يُقيّم'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Selected Day Header */}
            <div
              className="row between"
              style={{
                background: selectedDay > 6 ? '#fffbeb' : '#fff',
                border: `2px solid ${selectedDay > 6 ? '#f59e0b' : 'var(--line)'}`,
                borderRadius: 16,
                padding: '12px 16px',
                marginBottom: 14,
              }}
            >
              <div>
                <div className="row" style={{ gap: 8 }}>
                  <span className={`chip ${selectedDay > 6 ? 'y' : 'm'}`}>
                    {selectedDay > 6 ? `يوم تمديد علاجي (${selectedDay - 6} من 3)` : `اليوم ${selectedDay} من 6`}
                  </span>
                  <span className="chip b">المنجز: {dayDoneCount} من {itemsForDay.length} بنود</span>
                  {dayEval && (
                    <span className={`chip ${dayEval.score >= 80 ? 'g' : dayEval.score >= 65 ? 'y' : 'r'}`}>
                      تقييم نهاية اليوم: {dayEval.score}%
                    </span>
                  )}
                </div>
                <div className="h3" style={{ margin: '6px 0 0', fontSize: 22 }}>
                  {DAY_TITLES[selectedDay]}
                </div>
              </div>

              <button type="button" className="btn sm" onClick={openDayEvaluation}>
                <ClipboardCheck size={16} /> {dayEval ? `عرض / تعديل تقييم اليوم ${selectedDay}` : `قيّم اليوم ${selectedDay}`}
              </button>
            </div>

            {/* Section A: Elite Mentor's Tasks with the New Seller */}
            {eliteTasks.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontWeight: 900, fontSize: 15.5, color: 'var(--magenta-d)', display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                  <UserCheck size={18} /> مهام أساسية ينفّذها بائع النخبة مع البائع الجديد في اليوم {selectedDay} ({eliteTasks.filter((t) => program.taskProgress[t.id]?.done).length}/{eliteTasks.length})
                </div>
                <div className="dayitems" style={{ marginTop: 6 }}>
                  {eliteTasks.map(renderTaskCard)}
                </div>
              </div>
            )}

            {/* Section B: New Seller's Own Tasks (Videos, Courses, Practice, Targets) */}
            {sellerTasks.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontWeight: 900, fontSize: 15.5, color: '#075985', display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                  <PlayCircle size={18} /> مهام البائع الجديد اليوم — دورات وفيديوهات ومستهدفات ({sellerTasks.filter((t) => program.taskProgress[t.id]?.done).length}/{sellerTasks.length})
                </div>
                <div className="dayitems" style={{ marginTop: 6 }}>
                  {sellerTasks.map(renderTaskCard)}
                </div>
              </div>
            )}

            {/* Section C: Supervisor Tasks (e.g. Day 6 / Day 9) */}
            {supervisorTasks.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontWeight: 900, fontSize: 15.5, color: '#7a5300', display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                  <Microscope size={18} /> مهام المشرف في اليوم {selectedDay}
                </div>
                <div className="dayitems" style={{ marginTop: 6 }}>
                  {supervisorTasks.map(renderTaskCard)}
                </div>
              </div>
            )}

            {/* End-of-Day Evaluation CTA Bar (Right at the bottom of the day's tasks!) */}
            <div
              ref={evalRef}
              style={{
                marginTop: 22,
                padding: '16px 18px',
                borderRadius: 18,
                background: selectedDay > 6
                  ? 'linear-gradient(135deg, #fff7ed, #fef3c7)'
                  : 'linear-gradient(135deg, #fdf2f8, #fce7f3)',
                border: `2px dashed ${selectedDay > 6 ? '#d97706' : 'var(--magenta)'}`,
              }}
            >
              <div className="row between">
                <div>
                  <div style={{ fontWeight: 900, fontSize: 16.5, color: selectedDay > 6 ? '#92400e' : 'var(--plum)' }}>
                    {selectedDay > 6
                      ? `📋 نهاية يوم التمديد (${selectedDay}) — التقييم العلاجي الخاص بهذا اليوم`
                      : `📋 نهاية اليوم ${selectedDay} — تقييم بائع النخبة للبائع الجديد`}
                  </div>
                  <div className="mini muted" style={{ marginTop: 2 }}>
                    {dayEval
                      ? `تم حفظ تقييم اليوم ${selectedDay} بدرجة ${dayEval.score}% (${dayEval.savedAt}). يمكنك فتحه لمراجعة العبارات السلوكية أو تعديلها.`
                      : `بعد الانتهاء من بنود ومهام اليوم ${selectedDay} أعلاه، يضغط بائع النخبة على «قيّم اليوم» فتظهر العبارات السلوكية الخاصة بهذا اليوم.`}
                  </div>
                </div>
                <button
                  type="button"
                  className={selectedDay > 6 ? 'btn gold' : 'btn'}
                  onClick={() => setShowDayEval((v) => !v)}
                >
                  <ClipboardCheck size={17} />
                  {showDayEval
                    ? `إخفاء نموذج تقييم اليوم ${selectedDay}`
                    : dayEval
                      ? `فتح / تعديل تقييم اليوم ${selectedDay} (${dayEval.score}%)`
                      : `قيّم اليوم ${selectedDay} الآن`}
                </button>
              </div>
            </div>

            {/* Expanded Per-Day Behavioral Evaluation (Only opens when Elite clicks "قيّم اليوم") */}
            {showDayEval && (
              <DailyBehavioralEval
                program={program}
                day={selectedDay}
                onSaveDayEval={handleSaveDaily}
                onClose={() => setShowDayEval(false)}
              />
            )}
          </div>
        )}

        {/* Tab 2: Scientific Supervisor Visit */}
        {tab === 'supervisor' && (
          <SupervisorScientificVisit program={program} onSaveVisit={handleSaveSupervisorVisit} />
        )}

        {/* Tab 3: Interactive Follow-up Log */}
        {tab === 'log' && (
          <FollowUpLogPanel
            program={program}
            onAddEntry={handleAddFollowUp}
            onDeleteEntry={handleDeleteFollowUp}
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
      {showExtend && (
        <ExtendProgramModal
          program={program}
          elites={elites}
          currentScore={score.finalScore}
          onClose={() => setShowExtend(false)}
          onConfirmExtend={handleConfirmExtend}
        />
      )}
      {showReport && <FullReportModal program={program} onClose={() => setShowReport(false)} />}
    </div>
  )
}
