import { useState } from 'react'
import { AlertOctagon, Calendar, CheckSquare, FileWarning, HeartHandshake, Plus, Save, Wrench } from 'lucide-react'
import {
  BEHAVIORAL_CRITERIA_8,
  DEFAULT_ADDITIONAL_WEEK_SCHEDULE,
  GAP_AREAS_21,
  GAP_CATEGORY_META,
  PASS_MARK,
} from '../data/curriculum15'
import { ADDITIONAL_TRACK_LABELS, computeDailyBehavioralScore, createEmptyBehavioralEntry } from '../data/scoring'
import type {
  AdditionalTrack,
  AdditionalWeekPlan,
  BehavioralAssessmentEntry,
  GapCategory,
  OnboardingProgram15,
  PracticalExamAttempt,
  SeparatedMetrics,
  TheoreticalExamAttempt,
  TrainingGap,
  UserRoleView,
} from '../data/types'
import { BehavioralAssessmentSection, validateBehavioralEntry } from './BehavioralAssessmentSection'
import { Day15FinalExams } from './Day15FinalExams'

const TRACK_ACTIONS: Record<AdditionalTrack, string[]> = {
  knowledge: [
    'عرض المحاور المعرفية التي ظهر بها ضعف في الاختبار النظري الأول.',
    'إعادة دراسة المحتوى المرتبط على أكاديمية درعه.',
    'مراجعة المعلومات مع بائع النخبة المدرب.',
    'تنفيذ أسئلة شفهية وتطبيقات عملية مركزة.',
    'تنفيذ اختبار تجريبي قبل موعد الإعادة.',
    'إعادة الاختبار النظري بواسطة قسم التدريب والتطوير.',
  ],
  practical: [
    'عرض المهارات التي لم يتقنها البائع في الاختبار العملي الأول.',
    'إعداد أنشطة ميدانية مرتبطة بكل مهارة ضعيفة.',
    'تنفيذ تمثيلات أدوار مركزة داخل المعرض.',
    'تكرار الممارسات البيعية والتشغيلية تحت إشراف النخبة.',
    'تقديم تغذية راجعة يومية موثقة.',
    'إعادة الاختبار العملي بواسطة مشرف المبيعات.',
  ],
  both: [
    'دمج الأنشطة المعرفية والميدانية في خطة فردية واحدة.',
    'معالجة الفجوات المعرفية والمهارية وفق الأولوية.',
    'متابعة تقدم البائع بصورة يومية وتحديث حالة كل فجوة.',
    'إجراء تقييم تجريبي نظري وعملي قبل إعادة الاختبار.',
    'إعادة الاختبارين النظري والعملي بشكل مستقل.',
  ],
}

interface Props {
  program: OnboardingProgram15
  metrics: SeparatedMetrics
  roleView: UserRoleView
  onUpdateAdditionalWeek: (plan: AdditionalWeekPlan) => void
  onAddGap: (gap: TrainingGap) => void
  onUpdateGap: (gap: TrainingGap) => void
  onSaveTheoryAttempt2: (attempt: 1 | 2, data: TheoreticalExamAttempt) => void
  onSavePracticalAttempt2: (attempt: 1 | 2, data: PracticalExamAttempt) => void
  onOpenReport: () => void
}

export function AdditionalWeekPanel({
  program,
  metrics,
  roleView,
  onUpdateAdditionalWeek,
  onAddGap,
  onUpdateGap,
  onSaveTheoryAttempt2,
  onSavePracticalAttempt2,
  onOpenReport,
}: Props) {
  const track = metrics.additionalTrackNeeded
  const [newGapCategory, setNewGapCategory] = useState<GapCategory>('sales')
  const [newGapArea, setNewGapArea] = useState(GAP_AREAS_21[0])
  const [newGapDesc, setNewGapDesc] = useState('')
  const [newGapReason, setNewGapReason] = useState('')
  const [newGapActivity, setNewGapActivity] = useState('')
  const [newGapOutcome, setNewGapOutcome] = useState('')
  const [newGapDate, setNewGapDate] = useState(new Date().toISOString().slice(0, 10))
  const [openBehDayNum, setOpenBehDayNum] = useState<number | null>(null)
  const [draftBeh, setDraftBeh] = useState<BehavioralAssessmentEntry>(createEmptyBehavioralEntry())
  const [behErr, setBehErr] = useState('')

  if (!track) return null

  const plan: AdditionalWeekPlan = program.additionalWeek || {
    track,
    startDate: new Date().toISOString().slice(0, 10),
    totalDays: 6,
    reEvalDate: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
    schedule: DEFAULT_ADDITIONAL_WEEK_SCHEDULE.map((d) => ({ ...d, completed: false, notes: '' })),
  }

  function changeTotalDays(daysCount: number) {
    const clamped = Math.max(3, Math.min(7, daysCount))
    const nextSchedule = Array.from({ length: clamped }, (_, i) => {
      const existing = plan.schedule[i]
      if (existing) return existing
      const def = DEFAULT_ADDITIONAL_WEEK_SCHEDULE[i] || {
        dayNum: i + 1,
        title: `اليوم الإضافي ${i + 1}`,
        activity: 'مراجعة وتطبيق عملي مخصص للفجوات المفتوحة',
      }
      return { ...def, completed: false, notes: '' }
    })
    onUpdateAdditionalWeek({ ...plan, totalDays: clamped, schedule: nextSchedule })
  }

  function submitPlanGap(e: React.FormEvent) {
    e.preventDefault()
    if (!newGapDesc.trim()) return
    onAddGap({
      id: `AGAP-${Date.now().toString().slice(-5)}`,
      category: newGapCategory,
      area: newGapArea,
      description: newGapDesc.trim(),
      reason: newGapReason.trim() || 'عدم اجتياز التقييم النهائي الأول / متابعة سلوكية',
      source: 'additional_week',
      beforeLevel: 2,
      requiredActivity: newGapActivity.trim() || 'تدريب فردي مركز مع بائع النخبة',
      practicalApplication: 'تطبيق ميداني ومراجعة يومية',
      targetOutcome: newGapOutcome.trim() || 'إغلاق الفجوة وتحقيق التحسن المطلوب قبل إعادة التقييم',
      targetDate: newGapDate,
      responsible: program.eliteName,
      afterLevel: null,
      status: 'open',
      notes: '',
    })
    setNewGapDesc('')
    setNewGapReason('')
    setNewGapActivity('')
    setNewGapOutcome('')
  }

  function openDayBehavioral(dayNum: number, existing?: BehavioralAssessmentEntry) {
    if (openBehDayNum === dayNum) {
      setOpenBehDayNum(null)
      setBehErr('')
      return
    }
    setOpenBehDayNum(dayNum)
    setDraftBeh(existing ? { ...existing, ratings: { ...existing.ratings } } : createEmptyBehavioralEntry())
    setBehErr('')
  }

  function saveDayBehavioral(dayIdx: number) {
    const err = validateBehavioralEntry(draftBeh)
    if (err) {
      setBehErr(err)
      return
    }
    const calc = computeDailyBehavioralScore(draftBeh.ratings)
    const saved: BehavioralAssessmentEntry = { ...draftBeh, dailyScorePct: calc.scorePct }
    const nextSchedule = plan.schedule.map((d, i) => (i === dayIdx ? { ...d, behavioral: saved } : d))
    onUpdateAdditionalWeek({ ...plan, schedule: nextSchedule })
    setBehErr('')
    setOpenBehDayNum(null)
  }

  const reExamShowMode =
    track === 'knowledge' ? 'theory' : track === 'practical' ? 'practical' : 'both'

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Header Banner */}
      <div className="box" style={{ background: '#fffbeb', borderColor: '#d97706', borderWidth: 2 }}>
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div>
            <span className="chip y" style={{ fontSize: 13 }}>أسبوع التأهيل الإضافي – معالجة الفجوات (مع نفس بائع النخبة: {program.eliteName})</span>
            <div className="h3" style={{ margin: '6px 0 4px' }}>{ADDITIONAL_TRACK_LABELS[track]}</div>
            <div className="mini muted">
              لا يُعاد البرنامج التدريبي بالكامل، وإنما تُبنى خطة فردية مركزة تعالج أسباب عدم الاجتياز مع الاحتفاظ بنتائج المحاولة الأولى بشكل منفصل تمامًا.
            </div>
          </div>
          <div style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 14, padding: '8px 12px', minWidth: 210 }}>
            <div className="mini muted" style={{ fontWeight: 900 }}>نتائج المحاولة الأولى (محفوظة):</div>
            <div className="row between mini" style={{ marginTop: 4 }}>
              <span>الاختبار النظري (1):</span>
              <b style={{ color: (program.theoryExamAttempt1?.score ?? 0) >= PASS_MARK ? '#059669' : '#dc2626' }}>
                {program.theoryExamAttempt1?.score ?? '—'}%
              </b>
            </div>
            <div className="row between mini" style={{ marginTop: 2 }}>
              <span>الاختبار العملي (1):</span>
              <b style={{ color: (program.practicalExamAttempt1?.score ?? 0) >= PASS_MARK ? '#059669' : '#dc2626' }}>
                {program.practicalExamAttempt1?.score ?? '—'}%
              </b>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 12, background: '#fff', borderRadius: 14, padding: 12, border: '1px solid #f3d082' }}>
          <b className="mini">خطوات المسار المعتمد لمعالجة الفجوات:</b>
          <ul style={{ margin: '6px 0 0', paddingInlineStart: 20, fontSize: 13.5 }}>
            {TRACK_ACTIONS[track].map((step, i) => (
              <li key={i} style={{ marginBottom: 3, fontWeight: 700 }}>{step}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Escalation Banner if Failed Attempt 2! (NO Automatic Termination!) */}
      {metrics.journeyStatus === 'failed_admin_decision' && (
        <div className="callout danger" style={{ padding: 16 }}>
          <div className="row between">
            <div>
              <div style={{ fontWeight: 900, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertOctagon size={20} /> لم يجتز التأهيل – بانتظار القرار الإداري
              </div>
              <div className="mini" style={{ marginTop: 4 }}>
                لم يجتز البائع إعادة التقييم في المحاولة الثانية (حد الاجتياز 80% لكل اختبار بشكل مستقل). لا يتخذ النظام أي قرار آلي بإنهاء خدمات البائع؛ يُرفع تقرير التأهيل النهائي الشامل لإدارة المبيعات لاتخاذ القرار الإداري المناسب.
              </div>
            </div>
            <button type="button" className="btn danger sm" onClick={onOpenReport}>
              <FileWarning size={15} /> عرض تقرير إدارة المبيعات
            </button>
          </div>
        </div>
      )}

      {/* Flexible Customizable Additional Week Schedule */}
      <div className="box">
        <div className="row between" style={{ marginBottom: 12 }}>
          <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={20} color="#b45309" /> الجدول المرن للأسبوع الإضافي (قابل للتخصيص)
          </div>
          <div className="row" style={{ gap: 10 }}>
            <label className="row mini" style={{ gap: 6, fontWeight: 800 }}>
              عدد أيام التدريب الفعلية:
              <input
                type="number"
                min={3}
                max={7}
                className="input sm"
                style={{ width: 62 }}
                value={plan.totalDays}
                onChange={(e) => changeTotalDays(Number(e.target.value) || 6)}
              />
            </label>
            <label className="row mini" style={{ gap: 6, fontWeight: 800 }}>
              تاريخ إعادة التقييم:
              <input
                type="date"
                className="input sm"
                style={{ width: 150 }}
                value={plan.reEvalDate}
                onChange={(e) => onUpdateAdditionalWeek({ ...plan, reEvalDate: e.target.value })}
              />
            </label>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          {plan.schedule.map((dayItem, idx) => (
            <div
              key={dayItem.dayNum}
              className={`ditem ${dayItem.completed ? 'done' : ''}`}
              style={{ flexDirection: 'column', gap: 8 }}
            >
              <div className="row between">
                <div className="row" style={{ gap: 10 }}>
                  <button
                    type="button"
                    className="tick-btn"
                    onClick={() => {
                      const next = plan.schedule.map((d, i) =>
                        i === idx ? { ...d, completed: !d.completed } : d
                      )
                      onUpdateAdditionalWeek({ ...plan, schedule: next })
                    }}
                  >
                    {dayItem.completed ? '✓' : ''}
                  </button>
                  <div>
                    <div style={{ fontWeight: 900 }}>{dayItem.title}</div>
                    <input
                      className="input sm"
                      style={{ marginTop: 4, minWidth: 320 }}
                      value={dayItem.activity}
                      onChange={(e) => {
                        const next = plan.schedule.map((d, i) =>
                          i === idx ? { ...d, activity: e.target.value } : d
                        )
                        onUpdateAdditionalWeek({ ...plan, schedule: next })
                      }}
                    />
                  </div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <span className={`chip ${dayItem.completed ? 'g' : 'y'}`}>
                    {dayItem.completed ? 'مكتمل ✓' : 'قيد التنفيذ'}
                  </span>
                  <button
                    type="button"
                    className="btn alt sm"
                    style={{ fontSize: 12 }}
                    onClick={() => openDayBehavioral(dayItem.dayNum, dayItem.behavioral)}
                  >
                    <HeartHandshake size={14} />{' '}
                    {dayItem.behavioral?.dailyScorePct != null
                      ? `سلوكي: ${dayItem.behavioral.dailyScorePct}%`
                      : 'التقييم السلوكي اليومي'}
                  </button>
                </div>
              </div>
              <input
                className="input sm"
                placeholder="ملاحظات التنفيذ والتحسن الملحوظ في هذا اليوم..."
                value={dayItem.notes}
                onChange={(e) => {
                  const next = plan.schedule.map((d, i) =>
                    i === idx ? { ...d, notes: e.target.value } : d
                  )
                  onUpdateAdditionalWeek({ ...plan, schedule: next })
                }}
              />
              {openBehDayNum === dayItem.dayNum && (
                <div style={{ marginTop: 6 }}>
                  <BehavioralAssessmentSection
                    value={draftBeh}
                    onChange={(next) => {
                      setDraftBeh(next)
                      setBehErr('')
                    }}
                    validationError={behErr}
                  />
                  <div className="row between" style={{ marginTop: 8 }}>
                    <button type="button" className="btn alt sm" onClick={() => setOpenBehDayNum(null)}>إغلاق</button>
                    <button type="button" className="btn sm" onClick={() => saveDayBehavioral(idx)}>
                      <Save size={14} /> حفظ التقييم السلوكي لليوم الإضافي {dayItem.dayNum}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Individual Gap Remediation Plan (11 required fields per gap) */}
      <div className="box">
        <div className="h3" style={{ margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Wrench size={20} color="var(--magenta)" /> نموذج الخطة الفردية لمعالجة الفجوات ({program.gaps.length})
        </div>

        <form onSubmit={submitPlanGap} style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 16, padding: 14, marginBottom: 14 }}>
          <div className="grid g3" style={{ gap: 8 }}>
            <div>
              <label className="f" style={{ marginTop: 0 }}>تصنيف الفجوة</label>
              <select
                className="input sm"
                value={newGapCategory}
                onChange={(e) => {
                  const cat = e.target.value as GapCategory
                  setNewGapCategory(cat)
                  setNewGapArea(
                    cat === 'behavioral'
                      ? BEHAVIORAL_CRITERIA_8[0].title.replace(/^\d+\.\s*/, '')
                      : GAP_AREAS_21[0]
                  )
                }}
              >
                {(Object.keys(GAP_CATEGORY_META) as GapCategory[]).map((k) => (
                  <option key={k} value={k}>{GAP_CATEGORY_META[k].label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>المحور التدريبي / السلوكي</label>
              <select className="input sm" value={newGapArea} onChange={(e) => setNewGapArea(e.target.value)}>
                {(newGapCategory === 'behavioral'
                  ? BEHAVIORAL_CRITERIA_8.map((c) => c.title.replace(/^\d+\.\s*/, ''))
                  : GAP_AREAS_21
                ).map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>وصف الفجوة *</label>
              <input className="input sm" required placeholder="وصف محدد للفجوة..." value={newGapDesc} onChange={(e) => setNewGapDesc(e.target.value)} />
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>سبب تحديدها</label>
              <input className="input sm" placeholder="مثال: نتيجة الاختبار العملي الأول" value={newGapReason} onChange={(e) => setNewGapReason(e.target.value)} />
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>النشاط التدريبي المطلوب</label>
              <input className="input sm" placeholder="النشاط المحدد..." value={newGapActivity} onChange={(e) => setNewGapActivity(e.target.value)} />
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>المخرج المستهدف</label>
              <input className="input sm" placeholder="النتيجة المطلوب تحقيقها..." value={newGapOutcome} onChange={(e) => setNewGapOutcome(e.target.value)} />
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>تاريخ التنفيذ</label>
              <input type="date" className="input sm" value={newGapDate} onChange={(e) => setNewGapDate(e.target.value)} />
            </div>
          </div>
          <div className="row between" style={{ marginTop: 10 }}>
            <span className="mini muted">المسؤول عن التدريب: <b>{program.eliteName}</b></span>
            <button type="submit" className="btn sm"><Plus size={14} /> إضافة فجوة للخطة الفردية</button>
          </div>
        </form>

        {program.gaps.map((g) => (
          <div key={g.id} style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 14, padding: 12, marginBottom: 8 }}>
            <div className="row between">
              <div>
                <span className="chip m">{g.area}</span>{' '}
                <b>{g.description}</b>
              </div>
              <select
                className="input sm"
                style={{ width: 150 }}
                value={g.status}
                onChange={(e) => onUpdateGap({ ...g, status: e.target.value as TrainingGap['status'] })}
              >
                <option value="open">مفتوحة</option>
                <option value="in_progress">قيد المعالجة</option>
                <option value="resolved">تمت المعالجة ✓</option>
              </select>
            </div>
            <div className="mini muted" style={{ marginTop: 5 }}>
              <b>السبب:</b> {g.reason} · <b>النشاط:</b> {g.requiredActivity} · <b>المخرج:</b> {g.targetOutcome} · <b>التاريخ:</b> {g.targetDate} · <b>المسؤول:</b> {g.responsible}
            </div>
            <div className="row" style={{ gap: 10, marginTop: 8 }}>
              <span className="chip r">قبل التدريب: {g.beforeLevel}/4</span>
              <label className="row mini" style={{ gap: 5 }}>
                بعد التدريب:
                <select
                  className="input sm"
                  style={{ width: 130, padding: '3px 8px' }}
                  value={g.afterLevel ?? ''}
                  onChange={(e) =>
                    onUpdateGap({ ...g, afterLevel: e.target.value ? (Number(e.target.value) as 1 | 2 | 3 | 4) : null })
                  }
                >
                  <option value="">لم يُقَس</option>
                  <option value={1}>1/4</option>
                  <option value={2}>2/4</option>
                  <option value={3}>3/4</option>
                  <option value={4}>4/4</option>
                </select>
              </label>
              <input
                className="input sm"
                style={{ flex: 1, minWidth: 180 }}
                placeholder="ملاحظات بعد التدريب..."
                value={g.notes}
                onChange={(e) => onUpdateGap({ ...g, notes: e.target.value })}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Re-Evaluation (Attempt 2) — strictly preserves Attempt 1! */}
      <div className="box" style={{ background: '#f8fafc', borderColor: '#0284c7', borderWidth: 2 }}>
        <div className="h3" style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 8, color: '#0369a1' }}>
          <CheckSquare size={20} /> إعادة التقييم النهائي (المحاولة الثانية)
        </div>
        <div className="mini muted">
          تُسجَّل نتيجة إعادة الاختبار المطلوب فقط دون حذف أو استبدال نتيجة المحاولة الأولى.
        </div>
        <Day15FinalExams
          program={program}
          metrics={metrics}
          roleView={roleView}
          attempt={2}
          onlyShow={reExamShowMode}
          onSaveTheory={onSaveTheoryAttempt2}
          onSavePractical={onSavePracticalAttempt2}
        />
      </div>
    </div>
  )
}
