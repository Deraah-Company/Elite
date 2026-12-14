import { useState } from 'react'
import {
  ArrowRight,
  Award,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  CheckSquare,
  FileText,
  Microscope,
  RefreshCw,
  ScrollText,
} from 'lucide-react'
import { computeProgramScore } from '../data/scoring'
import { DAY_TITLES, PLAN_TASKS } from '../data/templates'
import type {
  EliteMentor,
  FollowUpEntry,
  OnboardingProgram,
  SavedDailyEvaluation,
  SavedSupervisorVisit,
} from '../data/types'
import { DailyBehavioralEval } from './DailyBehavioralEval'
import { FollowUpLogPanel } from './FollowUpLogPanel'
import { FullReportModal } from './FullReportModal'
import { ReadinessGauge } from './ReadinessGauge'
import { ChangeEliteModal, ExtendProgramModal } from './RegisterModals'
import { SupervisorScientificVisit } from './SupervisorScientificVisit'

type Tab = 'daily' | 'supervisor' | 'plan' | 'log'

interface Props {
  program: OnboardingProgram
  elites: EliteMentor[]
  onBack: () => void
  onUpdateProgram: (updated: OnboardingProgram, toastMsg?: string) => void
}

export function ProgramDetail({ program, elites, onBack, onUpdateProgram }: Props) {
  const [tab, setTab] = useState<Tab>('daily')
  const [planDay, setPlanDay] = useState<number>(Math.min(program.currentDay, program.totalDays))
  const [showChangeElite, setShowChangeElite] = useState(false)
  const [showExtend, setShowExtend] = useState(false)
  const [showReport, setShowReport] = useState(false)
  const [closeFeedback, setCloseFeedback] = useState<{ ok: boolean; msg: string } | null>(null)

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
      details: evaluation.note || (evaluation.weaknesses.length ? `ملاحظات الضعف المرصودة:\n- ${evaluation.weaknesses.join('\n- ')}` : 'أنجز كافة السلوكيات الإيجابية المطلوبة لليوم.'),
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

    // Replace older auto-entry for the same day if re-saved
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
      `تم حفظ تقييم اليوم ${day} (${evaluation.score}%) وتحديث نسبة الاجتياز`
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
      title:
        target
          ? `تمديد التدريب (+3 أيام) مع تغيير النخبة إلى ${target.name}`
          : `تمديد التدريب (+3 أيام) مع نفس النخبة (${program.eliteName})`,
      summary: `تم فتح أيام التمديد العلاجية (7، 8، 9) بنموذج تقييم مختلف. ${reason}`,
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
      'تم تفعيل تمديد 3 أيام (أيام 7–9) وفتح نموذج التقييم العلاجي!'
    )
    setCloseFeedback(null)
    setTab('daily')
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
    // Sync invoice counter if invoice target updated
    const invTask = PLAN_TASKS.find((t) => t.id === taskId && t.title.includes('فاتور') || t.title.includes('فواتير'))
    const nextInvoices =
      invTask && value != null ? Math.max(program.invoices, value) : program.invoices

    onUpdateProgram({
      ...program,
      invoices: nextInvoices,
      taskProgress: nextProg,
    })
  }

  const planDays = Array.from({ length: program.totalDays }, (_, i) => i + 1)
  const itemsForDay = PLAN_TASKS.filter((t) => t.day === planDay)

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
            {/* Quick editable Exam / Practical / Invoices controls for live testing */}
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

        {/* Main Workspace Tabs */}
        <div className="tabs">
          <button className={tab === 'daily' ? 'on' : ''} onClick={() => setTab('daily')}>
            <CheckSquare size={17} /> التقييم اليومي المنفرد {program.wasExtended ? '(+3 أيام تمديد)' : '(أيام 1–6)'}
          </button>
          <button className={tab === 'supervisor' ? 'on sup-tab' : ''} onClick={() => setTab('supervisor')}>
            <Microscope size={17} /> زيارة المشرف العلمية ({program.supervisorVisits.length})
          </button>
          <button className={tab === 'log' ? 'on' : ''} onClick={() => setTab('log')}>
            <ScrollText size={17} /> سجل المتابعة المؤثر ({program.followUpLog.length})
          </button>
          <button className={tab === 'plan' ? 'on' : ''} onClick={() => setTab('plan')}>
            <Calendar size={17} /> خطة وبنود الأيام ({program.totalDays} أيام)
          </button>
        </div>

        {/* Tab 1: Per-Day Behavioral Evaluation (+ Extension Remedial Form) */}
        {tab === 'daily' && (
          <DailyBehavioralEval program={program} onSaveDayEval={handleSaveDaily} />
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

        {/* Tab 4: 6-Day / 9-Day Plan Board */}
        {tab === 'plan' && (
          <div className="box">
            <div className="row between" style={{ marginBottom: 12 }}>
              <div className="h3" style={{ margin: 0 }}>
                <Award size={20} color="var(--magenta)" /> تقويم وبنود خطة التدريب ({program.totalDays} أيام)
              </div>
              <div className="row mini">
                <span className="owner-tag elite">النخبة</span>
                <span className="owner-tag seller">البائع</span>
                <span className="owner-tag supervisor">المشرف</span>
              </div>
            </div>

            <div className="day-strip">
              {planDays.map((d) => {
                const tasks = PLAN_TASKS.filter((t) => t.day === d)
                const done = tasks.filter((t) => program.taskProgress[t.id]?.done).length
                return (
                  <button
                    key={d}
                    type="button"
                    className={`day-pill ${planDay === d ? 'sel' : ''} ${d > 6 ? 'ext' : ''} ${done === tasks.length && tasks.length > 0 ? 'scored' : ''}`}
                    onClick={() => setPlanDay(d)}
                  >
                    <span className="mini" style={{ fontWeight: 900 }}>
                      {d > 6 ? `تمديد ${d - 6}` : `اليوم ${d}`}
                    </span>
                    <b>{done}/{tasks.length}</b>
                    <small style={{ maxWidth: 105, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {DAY_TITLES[d]?.replace(/^تمديد \d · /, '')}
                    </small>
                  </button>
                )
              })}
            </div>

            <div className="h3" style={{ fontSize: 20 }}>
              اليوم {planDay}: {DAY_TITLES[planDay]}
            </div>
            <div className="dayitems">
              {itemsForDay.map((it) => {
                const pr = program.taskProgress[it.id]
                const done = !!pr?.done
                return (
                  <div key={it.id} className={`ditem ${done ? 'done' : ''}`}>
                    <button
                      type="button"
                      className="tick-btn"
                      onClick={() => toggleTask(it.id, !done)}
                    >
                      {done ? '✓' : ''}
                    </button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 900, fontSize: 14.5 }}>
                        {it.title}
                        <span className={`owner-tag ${it.owner}`}>
                          {it.owner === 'elite' ? 'النخبة' : it.owner === 'seller' ? 'البائع' : 'المشرف'}
                        </span>
                      </div>
                      <div className="mini muted" style={{ marginTop: 2 }}>{it.details}</div>
                      {it.kind === 'target' && it.target && (
                        <div className="row" style={{ gap: 6, marginTop: 6 }}>
                          <input
                            type="number"
                            min={0}
                            className="input sm"
                            style={{ width: 76 }}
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
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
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
