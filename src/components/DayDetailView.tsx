import { useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Compass,
  Info,
  PlayCircle,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react'
import {
  CURRICULUM_15,
  DAILY_MENTOR_GUIDE,
  STAGES,
  TASK_STATUS_META,
} from '../data/curriculum15'
import { DAY_STATUS_META } from '../data/scoring'
import type {
  DayTaskDef,
  OnboardingProgram15,
  PracticalExamAttempt,
  SavedDailyEval15,
  SeparatedMetrics,
  StageId,
  TaskExecutionStatus,
  TheoreticalExamAttempt,
  TrainingGap,
  UserRoleView,
} from '../data/types'
import { DailyEval15Form } from './DailyEval15Form'
import { Day14GapRemediation } from './Day14GapRemediation'
import { Day15FinalExams } from './Day15FinalExams'

interface Props {
  program: OnboardingProgram15
  metrics: SeparatedMetrics
  roleView: UserRoleView
  selectedDay: number
  onSelectDay: (day: number) => void
  onUpdateTaskStatus: (taskId: string, status: TaskExecutionStatus) => void
  onToggleAcademyCourse: (day: number, course: string) => void
  onSaveDailyEval: (day: number, evalData: SavedDailyEval15) => void
  onAddGap: (gap: TrainingGap) => void
  onUpdateGap: (gap: TrainingGap) => void
  onDeleteGap: (gapId: string) => void
  onUpdateDay14Trial: (ready: boolean, notes: string) => void
  onSaveTheoryExam: (attempt: 1 | 2, data: TheoreticalExamAttempt) => void
  onSavePracticalExam: (attempt: 1 | 2, data: PracticalExamAttempt) => void
  onJumpToAdditionalWeek: () => void
  onJumpToCertification: () => void
}

type SectionKey = 'objective' | 'guide' | 'training' | 'practical' | 'academy' | 'outcome' | 'eval'

export function DayDetailView({
  program,
  metrics,
  roleView,
  selectedDay,
  onSelectDay,
  onUpdateTaskStatus,
  onToggleAcademyCourse,
  onSaveDailyEval,
  onAddGap,
  onUpdateGap,
  onDeleteGap,
  onUpdateDay14Trial,
  onSaveTheoryExam,
  onSavePracticalExam,
  onJumpToAdditionalWeek,
  onJumpToCertification,
}: Props) {
  const [stageFilter, setStageFilter] = useState<StageId | 'all'>('all')
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    objective: true,
    guide: true,
    training: true,
    practical: true,
    academy: true,
    outcome: true,
    eval: false,
  })

  const dayDef = CURRICULUM_15.find((d) => d.day === selectedDay) || CURRICULUM_15[0]
  const dayMetric = metrics.dayStatuses[selectedDay]
  const dayStage = STAGES.find((s) => s.id === dayDef.stageId)!
  const dayEval = program.dailyEvals[selectedDay]

  const visibleDays =
    stageFilter === 'all'
      ? CURRICULUM_15
      : CURRICULUM_15.filter((d) => d.stageId === stageFilter)

  function toggleSection(k: SectionKey) {
    setOpenSections((prev) => ({ ...prev, [k]: !prev[k] }))
  }

  function formatDayDate(dayNum: number) {
    const dt = new Date(new Date(program.startDate).getTime() + (dayNum - 1) * 864e5)
    return dt.toLocaleDateString('ar-SA-u-nu-latn', { day: 'numeric', month: 'short' })
  }

  function renderTaskRow(t: DayTaskDef) {
    const curStatus: TaskExecutionStatus = program.taskProgress[t.id]?.status || 'not_done'
    const meta = TASK_STATUS_META[curStatus]
    const isChecked = meta.countsAsDone

    return (
      <div
        key={t.id}
        className="task-row-15"
        style={{
          background: isChecked ? '#f0fdf4' : curStatus === 'needs_retraining' ? '#fef2f2' : '#fff',
          borderColor: isChecked ? '#86efac' : curStatus === 'needs_retraining' ? '#fca5a5' : 'var(--line)',
        }}
      >
        <div className="row between" style={{ gap: 10, alignItems: 'flex-start' }}>
          <div className="row" style={{ gap: 10, flex: 1, minWidth: 220, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
            <button
              type="button"
              className="tick-btn"
              style={{
                width: 28,
                height: 28,
                fontSize: 15,
                marginTop: 2,
                background: isChecked ? '#059669' : '#fff',
                color: isChecked ? '#fff' : 'var(--ink)',
                borderColor: isChecked ? '#047857' : 'var(--ink)',
              }}
              onClick={() => onUpdateTaskStatus(t.id, isChecked ? 'not_done' : 'independent')}
              title={isChecked ? 'تأشير كغير منفذ' : 'تأشير كمطبّق بصورة مستقلة'}
            >
              {isChecked ? '✓' : ''}
            </button>
            <div style={{ flex: 1 }}>
              {t.section && <span className="chip b" style={{ fontSize: 10.5, marginInlineEnd: 6 }}>{t.section}</span>}
              <span style={{ fontWeight: 800, fontSize: 14 }}>{t.title}</span>
            </div>
          </div>

          <select
            className="input sm"
            style={{
              width: 215,
              padding: '5px 9px',
              fontSize: 12.5,
              fontWeight: 800,
              color: meta.color,
              background: meta.bg,
              borderColor: meta.color,
            }}
            value={curStatus}
            onChange={(e) => onUpdateTaskStatus(t.id, e.target.value as TaskExecutionStatus)}
          >
            {(Object.keys(TASK_STATUS_META) as TaskExecutionStatus[]).map((stKey) => (
              <option key={stKey} value={stKey}>
                {TASK_STATUS_META[stKey].label}
              </option>
            ))}
          </select>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* 5 Stages Navigation + 15 Day Cards Grid */}
      <div className="box">
        <div className="row between" style={{ marginBottom: 10 }}>
          <div>
            <div className="h3" style={{ margin: 0 }}>مراحل رحلة التأهيل الخمس (15 يومًا)</div>
            <div className="muted mini">
              اختر المرحلة أو أي يوم من الأيام الخمسة عشر لاستعراض محتواه التدريبي، تطبيقاته العملية، وتقييم نهاية اليوم.
            </div>
          </div>
          <span className="chip m">اليوم المختار: اليوم {selectedDay} من 15</span>
        </div>

        {/* 5 Stage Filter Pills */}
        <div className="row" style={{ gap: 7, marginBottom: 14 }}>
          <button
            type="button"
            className={`region-tab ${stageFilter === 'all' ? 'on' : ''}`}
            style={{ padding: '6px 13px', fontSize: 13 }}
            onClick={() => setStageFilter('all')}
          >
            كل المراحل (15 يومًا)
          </button>
          {STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              className={`region-tab ${stageFilter === st.id ? 'on' : ''}`}
              style={{
                padding: '6px 13px',
                fontSize: 13,
                borderColor: stageFilter === st.id ? st.color : 'var(--line)',
                background: stageFilter === st.id ? st.color : '#fff',
              }}
              onClick={() => {
                setStageFilter(st.id)
                if (!st.days.includes(selectedDay)) {
                  onSelectDay(st.days[0])
                  setOpenSections((prev) => ({ ...prev, eval: false }))
                }
              }}
            >
              <span>{st.id}. {st.title}</span>
              <span className="cnt">{st.daysLabel}</span>
            </button>
          ))}
        </div>

        {/* 15 Training Day Cards */}
        <div className="days-15-grid">
          {visibleDays.map((d) => {
            const dm = metrics.dayStatuses[d.day]
            const dMeta = DAY_STATUS_META[dm.status]
            const stage = STAGES.find((s) => s.id === d.stageId)!
            const isSel = selectedDay === d.day
            return (
              <button
                key={d.day}
                type="button"
                className={`day15-card ${isSel ? 'sel' : ''} st-${dm.status}`}
                onClick={() => {
                  onSelectDay(d.day)
                  setOpenSections((prev) => ({ ...prev, eval: false }))
                }}
              >
                <div className="row between" style={{ width: '100%' }}>
                  <span style={{ fontWeight: 900, fontSize: 12, color: stage.color }}>
                    اليوم {d.day}
                  </span>
                  <span className="mini muted" style={{ fontSize: 11 }}>{formatDayDate(d.day)}</span>
                </div>
                <div className="day15-title">{d.title}</div>
                <div className="row between" style={{ width: '100%', marginTop: 'auto', paddingTop: 4 }}>
                  <span className={`chip ${dMeta.chipClass}`} style={{ fontSize: 10.5, padding: '1px 7px' }}>
                    {dMeta.label}
                  </span>
                  <span className="mini" style={{ fontWeight: 900, fontSize: 11.5 }}>
                    {dm.doneCount}/{dm.totalCount} ({dm.pct}%)
                  </span>
                </div>
                <div style={{ width: '100%', height: 5, background: '#efe3d3', borderRadius: 5, overflow: 'hidden', marginTop: 4 }}>
                  <div style={{ height: '100%', width: `${dm.pct}%`, background: stage.color }} />
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Focused Selected Day View (with Collapsible Sections!) */}
      <div className="box" style={{ borderWidth: 2, borderColor: dayStage.color }}>
        {/* Selected Day Top Header */}
        <div className="row between" style={{ marginBottom: 14, alignItems: 'flex-start' }}>
          <div>
            <div className="row" style={{ gap: 7, marginBottom: 5 }}>
              <span className="chip" style={{ background: dayStage.color, color: '#fff' }}>
                المرحلة {dayStage.id}: {dayStage.title}
              </span>
              <span className={`chip ${DAY_STATUS_META[dayMetric.status].chipClass}`}>
                حالة اليوم: {DAY_STATUS_META[dayMetric.status].label}
              </span>
              <span className="chip b">التاريخ: {formatDayDate(selectedDay)}</span>
              <span className="chip">المهام المطبّقة: {dayMetric.doneCount}/{dayMetric.totalCount} ({dayMetric.pct}%)</span>
            </div>
            <div className="h3" style={{ margin: 0, fontSize: 26 }}>
              اليوم {selectedDay}: {dayDef.title}
            </div>
          </div>

          <div className="row" style={{ gap: 6 }}>
            {selectedDay > 1 && (
              <button type="button" className="btn alt sm" onClick={() => onSelectDay(selectedDay - 1)}>
                → اليوم السابق
              </button>
            )}
            {selectedDay < 15 && (
              <button type="button" className="btn alt sm" onClick={() => onSelectDay(selectedDay + 1)}>
                اليوم التالي ←
              </button>
            )}
          </div>
        </div>

        {/* Collapsible 1: Training Objective */}
        <div className="acc-card">
          <button type="button" className="acc-head" onClick={() => toggleSection('objective')}>
            <span className="row" style={{ gap: 7 }}><Target size={17} color={dayStage.color} /> <b>الهدف التدريبي والمخرج المتوقع</b></span>
            {openSections.objective ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>
          {openSections.objective && (
            <div className="acc-body">
              <div style={{ fontWeight: 800, fontSize: 15 }}>{dayDef.objective}</div>
              <div style={{ marginTop: 8, padding: '8px 12px', borderRadius: 12, background: '#ecfdf5', border: '1px solid #a7f3d0', fontSize: 13.5 }}>
                <b style={{ color: '#065f46' }}>المخرج المتوقع: </b>
                {dayDef.expectedOutcome}
              </div>
              {dayDef.importantNote && (
                <div className="callout" style={{ marginTop: 8, fontSize: 13 }}>
                  <Info size={14} style={{ verticalAlign: 'middle', marginInlineEnd: 5 }} />
                  <b>{dayDef.importantNote}</b>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Collapsible 2: Daily Mentor Guide (Section 6 — 4 steps + 20/20/50/10 indicative split) */}
        {!dayDef.isFinalEvalDay && (
          <div className="acc-card">
            <button type="button" className="acc-head" onClick={() => toggleSection('guide')}>
              <span className="row" style={{ gap: 7 }}><Compass size={17} color="var(--magenta)" /> <b>آلية التدريب اليومية لبائع النخبة (ماذا أدرب وكيف؟)</b></span>
              {openSections.guide ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
            </button>
            {openSections.guide && (
              <div className="acc-body">
                <div className="row" style={{ gap: 6, marginBottom: 10 }}>
                  {DAILY_MENTOR_GUIDE.steps.map((step, i) => (
                    <span key={step} className="row" style={{ gap: 6 }}>
                      <span className="chip m" style={{ fontSize: 12.5 }}>{i + 1}. {step}</span>
                      {i < DAILY_MENTOR_GUIDE.steps.length - 1 && <span style={{ fontWeight: 900 }}>←</span>}
                    </span>
                  ))}
                </div>
                <div className="grid g4" style={{ gap: 8 }}>
                  {DAILY_MENTOR_GUIDE.distribution.map((d) => (
                    <div key={d.label} style={{ background: '#fff', border: `1.5px solid ${d.color}`, borderRadius: 12, padding: '7px 10px', textAlign: 'center' }}>
                      <b style={{ fontSize: 18, color: d.color, fontFamily: 'var(--display)' }}>{d.pct}</b>
                      <div className="mini" style={{ fontWeight: 800 }}>{d.label}</div>
                    </div>
                  ))}
                </div>
                <div className="mini muted" style={{ marginTop: 8 }}>{DAILY_MENTOR_GUIDE.note}</div>
              </div>
            )}
          </div>
        )}

        {/* Collapsible 3: Training Tasks (with 6-level execution status!) */}
        <div className="acc-card">
          <button type="button" className="acc-head" onClick={() => toggleSection('training')}>
            <span className="row" style={{ gap: 7 }}>
              <BookOpen size={17} color="#0369a1" />
              <b>مهام التدريب ({dayDef.trainingTasks.length} مهمة)</b>
              <span className="mini muted">— حدّد حالة كل مهمة (الشرح ≠ الإتقان)</span>
            </span>
            {openSections.training ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>
          {openSections.training && (
            <div className="acc-body" style={{ display: 'grid', gap: 8 }}>
              {dayDef.trainingTasks.map(renderTaskRow)}
            </div>
          )}
        </div>

        {/* Collapsible 4: Practical Application */}
        <div className="acc-card">
          <button type="button" className="acc-head" onClick={() => toggleSection('practical')}>
            <span className="row" style={{ gap: 7 }}>
              <Wrench size={17} color="#059669" />
              <b>التطبيق العملي الميداني ({dayDef.practicalTasks.length} تطبيقات)</b>
            </span>
            {openSections.practical ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>
          {openSections.practical && (
            <div className="acc-body" style={{ display: 'grid', gap: 8 }}>
              {dayDef.practicalTasks.map(renderTaskRow)}
            </div>
          )}
        </div>

        {/* Collapsible 5: Linked Academy Content */}
        {dayDef.academyCourses.length > 0 && (
          <div className="acc-card">
            <button type="button" className="acc-head" onClick={() => toggleSection('academy')}>
              <span className="row" style={{ gap: 7 }}>
                <PlayCircle size={17} color="var(--magenta)" />
                <b>محتوى أكاديمية درعه المرتبط ({dayDef.academyCourses.join(' · ')})</b>
              </span>
              {openSections.academy ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
            </button>
            {openSections.academy && (
              <div className="acc-body">
                <div style={{ display: 'grid', gap: 8 }}>
                  {dayDef.academyCourses.map((course) => {
                    const key = `${selectedDay}:${course}`
                    const done = !!program.academyProgress[key]
                    return (
                      <div key={key} className={`ditem ${done ? 'done' : ''}`} style={{ alignItems: 'center' }}>
                        <button
                          type="button"
                          className="tick-btn"
                          style={{ width: 30, height: 30, fontSize: 16 }}
                          onClick={() => onToggleAcademyCourse(selectedDay, course)}
                        >
                          {done ? '✓' : ''}
                        </button>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 900 }}>دورة أكاديمية درعه: {course}</div>
                          <div className="mini muted">
                            يراعى الترتيب الإلزامي للدورات على الأكاديمية؛ يمكن تقديم المهارة ميدانيًا أولًا ثم استكمال الدورة الإلكترونية فور إتاحتها.
                          </div>
                        </div>
                        <span className={`chip ${done ? 'g' : 'y'}`}>{done ? 'مكتملة ✓' : 'قيد الإتمام'}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Special Workspace for Day 14: Gap Remediation & Trial Check */}
        {dayDef.isGapDay && (
          <Day14GapRemediation
            program={program}
            metrics={metrics}
            onAddGap={onAddGap}
            onUpdateGap={onUpdateGap}
            onDeleteGap={onDeleteGap}
            onUpdateTrial={onUpdateDay14Trial}
          />
        )}

        {/* Special Workspace for Day 15: Independent Final Exams (Theory + Practical) */}
        {dayDef.isFinalEvalDay && (
          <Day15FinalExams
            program={program}
            metrics={metrics}
            roleView={roleView}
            attempt={1}
            onSaveTheory={onSaveTheoryExam}
            onSavePractical={onSavePracticalExam}
            onOpenAdditionalWeek={onJumpToAdditionalWeek}
            onOpenCertification={onJumpToCertification}
          />
        )}

        {/* End-of-Day Evaluation CTA for Days 1–14 (opens DailyEval15Form when Elite clicks "قيّم اليوم") */}
        {!dayDef.isFinalEvalDay && (
          <>
            <div
              style={{
                marginTop: 16,
                padding: '15px 18px',
                borderRadius: 18,
                background: 'linear-gradient(135deg, #fdf2f8, #fce7f3)',
                border: '2px dashed var(--magenta)',
              }}
            >
              <div className="row between">
                <div>
                  <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--plum)', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Sparkles size={18} color="var(--magenta)" /> نهاية اليوم {selectedDay} — نموذج المتابعة والتقييم اليومي لبائع النخبة
                  </div>
                  <div className="mini muted" style={{ marginTop: 2 }}>
                    {dayEval
                      ? `تم حفظ تقييم نهاية اليوم ${selectedDay} (${dayEval.savedAt}) · الأسئلة الشفهية: ${dayEval.knowledge.oralAnswered}/3 · اضغط للعرض أو التعديل.`
                      : `بعد استكمال الشرح والتطبيق العملي لليوم ${selectedDay}، اضغط «قيّم اليوم» لتعبئة الانضباط، الاستيعاب، المهارات (1–4)، التعامل مع العملاء، مؤشرات الممارسة، والتغذية الراجعة.`}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => toggleSection('eval')}
                >
                  <ClipboardCheck size={17} />
                  {openSections.eval
                    ? `إخفاء تقييم اليوم ${selectedDay}`
                    : dayEval
                      ? `عرض / تعديل تقييم اليوم ${selectedDay}`
                      : `قيّم اليوم ${selectedDay} الآن`}
                </button>
              </div>
            </div>

            {openSections.eval && (
              <DailyEval15Form
                program={program}
                day={selectedDay}
                onSave={onSaveDailyEval}
                onCreateGapFromFeedback={(area, desc, cat, action) => {
                  onAddGap({
                    id: `GAP-D${selectedDay}-${Date.now().toString().slice(-4)}`,
                    category: cat || 'sales',
                    area,
                    description: desc,
                    reason: `مرصود في التقييم اليومي لليوم ${selectedDay}`,
                    source: 'daily_eval',
                    beforeLevel: 2,
                    requiredActivity: action || 'مراجعة وتطبيق مركز مع بائع النخبة',
                    practicalApplication: 'تمثيل دور وتطبيق ميداني',
                    targetOutcome: 'تحقيق تحسن ملموس قبل اليوم 14',
                    targetDate: new Date().toISOString().slice(0, 10),
                    responsible: program.eliteName,
                    afterLevel: null,
                    status: 'open',
                    notes: '',
                  })
                }}
                onClose={() => toggleSection('eval')}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
