import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Save,
  Sliders,
} from 'lucide-react'
import {
  PASS_MARK,
  PRACTICAL_EXAM_AXES,
  THEORETICAL_EXAM_AXES,
} from '../data/curriculum15'
import {
  ADDITIONAL_TRACK_LABELS,
  computeWeightedPracticalScore,
  JOURNEY_STATUS_META,
} from '../data/scoring'
import type {
  OnboardingProgram15,
  PracticalExamAttempt,
  PracticalExamAxisEntry,
  SeparatedMetrics,
  TheoreticalExamAttempt,
  UserRoleView,
} from '../data/types'

interface Props {
  program: OnboardingProgram15
  metrics: SeparatedMetrics
  roleView: UserRoleView
  attempt: 1 | 2
  onSaveTheory: (attempt: 1 | 2, data: TheoreticalExamAttempt) => void
  onSavePractical: (attempt: 1 | 2, data: PracticalExamAttempt) => void
  onOpenAdditionalWeek?: () => void
  onOpenCertification?: () => void
  onlyShow?: 'both' | 'theory' | 'practical'
}

function buildDefaultPracticalAxes(): Record<string, PracticalExamAxisEntry> {
  const rec: Record<string, PracticalExamAxisEntry> = {}
  for (const ax of PRACTICAL_EXAM_AXES) {
    rec[ax.id] = { score: 80, weight: ax.defaultWeight, notes: '', errors: '' }
  }
  return rec
}

export function Day15FinalExams({
  program,
  metrics,
  roleView,
  attempt,
  onSaveTheory,
  onSavePractical,
  onOpenAdditionalWeek,
  onOpenCertification,
  onlyShow = 'both',
}: Props) {
  const existingTheory = attempt === 1 ? program.theoryExamAttempt1 : program.theoryExamAttempt2
  const existingPractical = attempt === 1 ? program.practicalExamAttempt1 : program.practicalExamAttempt2

  // Theory state
  const [tDate, setTDate] = useState(existingTheory?.date || new Date().toISOString().slice(0, 10))
  const [tScore, setTScore] = useState<string>(existingTheory ? String(existingTheory.score) : '')
  const [tWeakAxes, setTWeakAxes] = useState<string[]>(existingTheory?.weakAxes || [])
  const [tNotes, setTNotes] = useState(existingTheory?.notes || '')
  const [tEvaluator, setTEvaluator] = useState(existingTheory?.evaluatorName || 'قسم التدريب والتطوير')

  // Practical state
  const [pDate, setPDate] = useState(existingPractical?.date || new Date().toISOString().slice(0, 10))
  const [pEvaluator, setPEvaluator] = useState(existingPractical?.evaluatorName || program.supervisorName)
  const [pAxes, setPAxes] = useState<Record<string, PracticalExamAxisEntry>>(
    existingPractical?.axisScores || buildDefaultPracticalAxes()
  )
  const [pNotes, setPNotes] = useState(existingPractical?.notes || '')
  const [pGapsText, setPGapsText] = useState(existingPractical?.gapsToFix.join('، ') || '')
  const [pBehResp, setPBehResp] = useState<'high' | 'moderate' | 'needs_followup'>(
    existingPractical?.behavioralResponsiveness || 'high'
  )
  const [pBehNotes, setPBehNotes] = useState(existingPractical?.behavioralSupervisorNotes || '')
  const [editWeights, setEditWeights] = useState(false)

  useEffect(() => {
    const et = attempt === 1 ? program.theoryExamAttempt1 : program.theoryExamAttempt2
    const ep = attempt === 1 ? program.practicalExamAttempt1 : program.practicalExamAttempt2
    setTDate(et?.date || new Date().toISOString().slice(0, 10))
    setTScore(et ? String(et.score) : '')
    setTWeakAxes(et?.weakAxes || [])
    setTNotes(et?.notes || '')
    setTEvaluator(et?.evaluatorName || 'قسم التدريب والتطوير')

    setPDate(ep?.date || new Date().toISOString().slice(0, 10))
    setPEvaluator(ep?.evaluatorName || program.supervisorName)
    setPAxes(ep?.axisScores || buildDefaultPracticalAxes())
    setPNotes(ep?.notes || '')
    setPGapsText(ep?.gapsToFix.join('، ') || '')
    setPBehResp(ep?.behavioralResponsiveness || 'high')
    setPBehNotes(ep?.behavioralSupervisorNotes || '')
  }, [program.id, attempt, program.theoryExamAttempt1, program.theoryExamAttempt2, program.practicalExamAttempt1, program.practicalExamAttempt2, program.supervisorName])

  const totalWeight = PRACTICAL_EXAM_AXES.reduce((s, ax) => s + (Number(pAxes[ax.id]?.weight) || 0), 0)
  const livePracticalScore = computeWeightedPracticalScore(pAxes)
  const numericTheoryScore = tScore === '' ? null : Math.max(0, Math.min(100, Number(tScore)))

  const canEditTheory = roleView === 'all' || roleView === 'training'
  const canEditPractical = roleView === 'all' || roleView === 'supervisor'

  function toggleWeakAxis(axis: string) {
    setTWeakAxes((prev) => (prev.includes(axis) ? prev.filter((x) => x !== axis) : [...prev, axis]))
  }

  function submitTheory(e: React.FormEvent) {
    e.preventDefault()
    if (numericTheoryScore === null || Number.isNaN(numericTheoryScore)) return
    onSaveTheory(attempt, {
      attempt,
      date: tDate,
      score: Math.round(numericTheoryScore),
      weakAxes: tWeakAxes,
      notes: tNotes.trim(),
      evaluatorName: tEvaluator.trim() || 'قسم التدريب والتطوير',
      passed: Math.round(numericTheoryScore) >= PASS_MARK,
    })
  }

  function submitPractical(e: React.FormEvent) {
    e.preventDefault()
    if (totalWeight !== 100) return
    const gaps = pGapsText
      .split(/[،,\n]/)
      .map((x) => x.trim())
      .filter(Boolean)
    onSavePractical(attempt, {
      attempt,
      date: pDate,
      evaluatorName: pEvaluator.trim() || program.supervisorName,
      axisScores: pAxes,
      score: livePracticalScore,
      totalScore: livePracticalScore,
      gapsToFix: gaps,
      notes: pNotes.trim(),
      behavioralResponsiveness: pBehResp,
      behavioralSupervisorNotes: pBehNotes.trim(),
      passed: livePracticalScore >= PASS_MARK,
    })
  }

  const showTheory = onlyShow === 'both' || onlyShow === 'theory'
  const showPractical = onlyShow === 'both' || onlyShow === 'practical'
  const stMeta = JOURNEY_STATUS_META[metrics.journeyStatus]

  return (
    <div style={{ marginTop: 14, display: 'grid', gap: 14 }}>
      {/* Independent Pass/Fail Rule Summary */}
      <div
        className={`callout ${metrics.isReadyForSales ? 'success' : metrics.journeyStatus === 'failed_admin_decision' ? 'danger' : ''}`}
      >
        <div className="row between">
          <div>
            <div style={{ fontWeight: 900, fontSize: 15 }}>
              {attempt === 1
                ? 'منطق اعتماد اليوم الخامس عشر (اختباران منفصلان · حد النجاح 80% لكل منهما)'
                : 'إعادة التقييم بعد أسبوع التأهيل الإضافي (المحاولة الثانية — تُحفظ المحاولة الأولى بشكل منفصل)'}
            </div>
            <div className="mini" style={{ marginTop: 3 }}>
              لا يُحتسب متوسط الاختبارين لتعويض الرسوب في أحدهما (مثال: 100% نظري + 79% عملي = لا يجتاز). وإذا لم تُسجّل إحدى النتيجتين تبقى الحالة «بانتظار التقييم النهائي».
            </div>
          </div>
          <span className={`chip ${stMeta.chipClass}`} style={{ fontSize: 13, padding: '5px 12px' }}>
            {stMeta.label}
          </span>
        </div>

        {attempt === 1 && metrics.additionalTrackNeeded && !metrics.isReadyForSales && (
          <div className="row between" style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed rgba(0,0,0,.15)' }}>
            <span style={{ fontWeight: 900, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={16} /> المسار المطلوب تلقائيًا: {ADDITIONAL_TRACK_LABELS[metrics.additionalTrackNeeded]}
            </span>
            {onOpenAdditionalWeek && (
              <button type="button" className="btn gold sm" onClick={onOpenAdditionalWeek}>
                الانتقال إلى أسبوع التأهيل الإضافي ←
              </button>
            )}
          </div>
        )}

        {metrics.isReadyForSales && onOpenCertification && (
          <div className="row between" style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed rgba(0,0,0,.15)' }}>
            <span style={{ fontWeight: 900, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={16} /> اجتاز الاختبارين بنسبة 80% فأكثر — شهادة اعتماد الجاهزية مفعّلة الآن!
            </span>
            <button type="button" className="btn mint sm" onClick={onOpenCertification}>
              فتح صفحة اعتماد الجاهزية ←
            </button>
          </div>
        )}
      </div>

      {/* Role-view reminder if user is in Elite-only view */}
      {roleView === 'elite' && (
        <div className="callout">
          أنت تعرض الواجهة بدور <b>«بائع النخبة المدرب»</b>. تسجيل الاختبار النظري من اختصاص <b>قسم التدريب والتطوير</b>، وتسجيل الاختبار العملي من اختصاص <b>مشرف المبيعات</b> (يمكنك تبديل الدور من الشريط العلوي للتجربة).
        </div>
      )}

      {/* 1. Theoretical Exam – Training & Development Dept */}
      {showTheory && (
        <form className="box" style={{ background: '#fff', borderColor: existingTheory ? (existingTheory.passed ? '#10b981' : '#ef4444') : 'var(--line)' }} onSubmit={submitTheory}>
          <div className="row between" style={{ marginBottom: 10 }}>
            <div>
              <span className="chip p"><BookOpenCheck size={13} /> قسم التدريب والتطوير · حد الاجتياز {PASS_MARK}%</span>
              <div className="h3" style={{ margin: '5px 0 0' }}>
                {attempt === 1 ? 'أولًا: الاختبار النظري النهائي' : 'إعادة الاختبار النظري (المحاولة الثانية)'}
              </div>
            </div>
            {existingTheory ? (
              <span className={`chip ${existingTheory.passed ? 'g' : 'r'}`} style={{ fontSize: 14, padding: '5px 12px' }}>
                {existingTheory.score}% — {existingTheory.passed ? 'اجتاز ✓' : 'لم يجتز ✗'}
              </span>
            ) : (
              <span className="chip">لم يُسجّل بعد</span>
            )}
          </div>

          <div className="grid g3" style={{ gap: 10 }}>
            <div>
              <label className="f" style={{ marginTop: 0 }}>تاريخ الاختبار *</label>
              <input type="date" className="input sm" required disabled={!canEditTheory} value={tDate} onChange={(e) => setTDate(e.target.value)} />
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>نتيجة الاختبار النظري (%) *</label>
              <input
                type="number"
                min={0}
                max={100}
                required
                disabled={!canEditTheory}
                placeholder="مثال: 84"
                className="input sm"
                value={tScore}
                onChange={(e) => setTScore(e.target.value)}
              />
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>جهة التقييم</label>
              <input className="input sm" disabled={!canEditTheory} value={tEvaluator} onChange={(e) => setTEvaluator(e.target.value)} />
            </div>
          </div>

          <label className="f">المحاور التي لم يجتزها البائع أو ظهر بها ضعف (من المحاور العشرة المعتمدة):</label>
          <div className="row" style={{ gap: 6, marginBottom: 10 }}>
            {THEORETICAL_EXAM_AXES.map((ax) => {
              const on = tWeakAxes.includes(ax)
              return (
                <button
                  key={ax}
                  type="button"
                  disabled={!canEditTheory}
                  className={`chip ${on ? 'r' : ''}`}
                  style={{
                    cursor: canEditTheory ? 'pointer' : 'default',
                    padding: '5px 10px',
                    border: on ? '2px solid #dc2626' : '1px solid var(--line)',
                  }}
                  onClick={() => toggleWeakAxis(ax)}
                >
                  {on ? '✗ ' : ''}{ax}
                </button>
              )
            })}
          </div>

          <label className="f">ملاحظات قسم التدريب والتطوير</label>
          <textarea
            className="input sm"
            rows={2}
            disabled={!canEditTheory}
            placeholder="ملاحظات وتوصيات قسم التدريب بناءً على نتيجة الاختبار النظري..."
            value={tNotes}
            onChange={(e) => setTNotes(e.target.value)}
          />

          <div className="row between" style={{ marginTop: 12 }}>
            <span className="mini muted">
              الحالة المحسوبة:{' '}
              <b>
                {numericTheoryScore === null
                  ? 'بانتظار إدخال الدرجة'
                  : numericTheoryScore >= PASS_MARK
                    ? `اجتاز النظري (${numericTheoryScore}% ≥ 80%)`
                    : `لم يجتز النظري (${numericTheoryScore}% < 80%)`}
              </b>
            </span>
            <button type="submit" className="btn sm" disabled={!canEditTheory || numericTheoryScore === null}>
              <Save size={15} /> حفظ نتيجة الاختبار النظري {attempt === 2 ? '(المحاولة 2)' : ''}
            </button>
          </div>
        </form>
      )}

      {/* 2. Practical Exam – Sales Supervisor (9 Weighted Axes, Admin-Adjustable Weights, Fixed 80% Pass) */}
      {showPractical && (
        <form className="box" style={{ background: '#fff', borderColor: existingPractical ? (existingPractical.passed ? '#10b981' : '#ef4444') : 'var(--line)' }} onSubmit={submitPractical}>
          <div className="row between" style={{ marginBottom: 10 }}>
            <div>
              <span className="chip b"><ClipboardCheck size={13} /> مشرف المبيعات · 9 محاور موزونة · حد الاجتياز {PASS_MARK}% ثابت</span>
              <div className="h3" style={{ margin: '5px 0 0' }}>
                {attempt === 1 ? 'ثانيًا: الاختبار العملي الميداني' : 'إعادة الاختبار العملي الميداني (المحاولة الثانية)'}
              </div>
            </div>
            <div className="row" style={{ gap: 8 }}>
              {canEditPractical && (
                <button type="button" className="btn alt sm" style={{ fontSize: 12 }} onClick={() => setEditWeights((v) => !v)}>
                  <Sliders size={14} /> {editWeights ? 'إخفاء ضبط الأوزان' : 'ضبط الأوزان إداريًا'}
                </button>
              )}
              <span className={`chip ${livePracticalScore >= PASS_MARK ? 'g' : 'r'}`} style={{ fontSize: 14, padding: '5px 12px' }}>
                الإجمالي الموزون: {livePracticalScore}% ({livePracticalScore >= PASS_MARK ? 'اجتاز ✓' : 'دون 80% ✗'})
              </span>
            </div>
          </div>

          <div className="grid g2" style={{ gap: 10, marginBottom: 12 }}>
            <div>
              <label className="f" style={{ marginTop: 0 }}>تاريخ الاختبار العملي *</label>
              <input type="date" className="input sm" required disabled={!canEditPractical} value={pDate} onChange={(e) => setPDate(e.target.value)} />
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>اسم مشرف المبيعات المقيّم</label>
              <input className="input sm" disabled={!canEditPractical} value={pEvaluator} onChange={(e) => setPEvaluator(e.target.value)} />
            </div>
          </div>

          {editWeights && (
            <div className={`callout ${totalWeight !== 100 ? 'danger' : ''}`} style={{ marginBottom: 12 }}>
              <b>ضبط أوزان المحاور إداريًا:</b> مجموع الأوزان الحالية = <b>{totalWeight}%</b> (يجب أن يساوي 100% قبل الحفظ). نسبة الاجتياز ثابتة عند <b>80%</b>.
            </div>
          )}

          {/* 9 Weighted Practical Axes */}
          <div style={{ display: 'grid', gap: 8 }}>
            {PRACTICAL_EXAM_AXES.map((ax) => {
              const entry = pAxes[ax.id] || { score: 80, weight: ax.defaultWeight, notes: '', errors: '' }
              return (
                <div key={ax.id} style={{ background: 'var(--paper)', border: '1.5px solid var(--line)', borderRadius: 14, padding: '10px 12px' }}>
                  <div className="row between" style={{ gap: 8 }}>
                    <div style={{ fontWeight: 900, fontSize: 14 }}>
                      {ax.title}{' '}
                      <span className="chip y" style={{ fontSize: 11 }}>الوزن: {entry.weight}%</span>
                    </div>
                    <div className="row" style={{ gap: 8 }}>
                      {editWeights && (
                        <label className="row mini" style={{ gap: 4 }}>
                          وزن%:
                          <input
                            type="number"
                            min={0}
                            max={100}
                            className="input sm"
                            style={{ width: 60, padding: '3px 6px' }}
                            value={entry.weight}
                            onChange={(e) =>
                              setPAxes((prev) => ({
                                ...prev,
                                [ax.id]: { ...entry, weight: Math.max(0, Math.min(100, Number(e.target.value) || 0)) },
                              }))
                            }
                          />
                        </label>
                      )}
                      <label className="row mini" style={{ gap: 5, fontWeight: 900 }}>
                        الدرجة %:
                        <input
                          type="number"
                          min={0}
                          max={100}
                          disabled={!canEditPractical}
                          className="input sm"
                          style={{ width: 70, padding: '4px 8px', fontWeight: 900 }}
                          value={entry.score}
                          onChange={(e) =>
                            setPAxes((prev) => ({
                              ...prev,
                              [ax.id]: { ...entry, score: Math.max(0, Math.min(100, Number(e.target.value) || 0)) },
                            }))
                          }
                        />
                      </label>
                    </div>
                  </div>
                  <div className="grid g2" style={{ gap: 8, marginTop: 8 }}>
                    <input
                      className="input sm"
                      disabled={!canEditPractical}
                      placeholder="ملاحظات المشرف على هذا المحور..."
                      value={entry.notes}
                      onChange={(e) =>
                        setPAxes((prev) => ({ ...prev, [ax.id]: { ...entry, notes: e.target.value } }))
                      }
                    />
                    <input
                      className="input sm"
                      disabled={!canEditPractical}
                      placeholder="الأخطاء المكتشفة (إن وجدت)..."
                      value={entry.errors}
                      onChange={(e) =>
                        setPAxes((prev) => ({ ...prev, [ax.id]: { ...entry, errors: e.target.value } }))
                      }
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="grid g2" style={{ gap: 10, marginTop: 12 }}>
            <div>
              <label className="f" style={{ marginTop: 0 }}>الفجوات التي تحتاج إلى معالجة (مفصولة بفاصلة)</label>
              <input
                className="input sm"
                disabled={!canEditPractical}
                placeholder="مثال: إدارة العملية البيعية، شاشة المعارض"
                value={pGapsText}
                onChange={(e) => setPGapsText(e.target.value)}
              />
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>ملاحظات مشرف المبيعات العامة</label>
              <input
                className="input sm"
                disabled={!canEditPractical}
                placeholder="خلاصة التقييم العملي الميداني..."
                value={pNotes}
                onChange={(e) => setPNotes(e.target.value)}
              />
            </div>
          </div>

          {/* Section 8: Behavioral Summary inside Final Practical Evaluation (No separate pass threshold!) */}
          <div style={{ marginTop: 12, padding: 12, borderRadius: 14, background: '#faf8ff', border: '1.5px solid #c4b5fd' }}>
            <div className="row between" style={{ marginBottom: 6 }}>
              <b style={{ color: '#5b21b6', fontSize: 14 }}>ملخص التقييم السلوكي والمهني (للمراجعة الختامية – دون حد رسوب آلي منفصل)</b>
              <span className="chip p">
                متوسط الفترة السلوكي: <b>{metrics.behavioral.periodAveragePct != null ? `${metrics.behavioral.periodAveragePct}%` : 'لم يتم التقييم'}</b>
              </span>
            </div>
            <div className="mini muted" style={{ marginBottom: 8 }}>
              نقاط القوة السلوكية: <b>{metrics.behavioral.highestCriteria.map((c) => c.title).join('، ') || '—'}</b> ·
              تحتاج تحسين: <b>{metrics.behavioral.improvementCriteria.map((c) => c.title).join('، ') || 'لا يوجد'}</b> ·
              ملاحظات مفتوحة: <b>{metrics.behavioral.openNotesCount}</b>
            </div>
            <div className="grid g2" style={{ gap: 8 }}>
              <div>
                <label className="f" style={{ marginTop: 0, fontSize: 12 }}>مدى استجابة البائع للتوجيهات السلوكية</label>
                <select
                  className="input sm"
                  disabled={!canEditPractical}
                  value={pBehResp}
                  onChange={(e) => setPBehResp(e.target.value as 'high' | 'moderate' | 'needs_followup')}
                >
                  <option value="high">استجابة عالية وتطور واضح</option>
                  <option value="moderate">استجابة متوسطة</option>
                  <option value="needs_followup">تحتاج متابعة خلال فترة التجربة</option>
                </select>
              </div>
              <div>
                <label className="f" style={{ marginTop: 0, fontSize: 12 }}>توصيات مشرف المبيعات السلوكية لفترة التجربة</label>
                <input
                  className="input sm"
                  disabled={!canEditPractical}
                  placeholder="توصية المشرف لمتابعة السلوك المهني بعد التأهيل..."
                  value={pBehNotes}
                  onChange={(e) => setPBehNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="row between" style={{ marginTop: 14 }}>
            <span className="mini muted">
              {totalWeight !== 100
                ? `⚠️ مجموع الأوزان ${totalWeight}% — يجب تعديله ليصبح 100%`
                : `الدرجة العملية النهائية: ${livePracticalScore}% (حد الاجتياز 80%)`}
            </span>
            <button type="submit" className="btn teal sm" disabled={!canEditPractical || totalWeight !== 100}>
              <Save size={15} /> حفظ نتيجة الاختبار العملي {attempt === 2 ? '(المحاولة 2)' : ''} ({livePracticalScore}%)
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
