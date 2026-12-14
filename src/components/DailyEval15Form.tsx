import { useEffect, useState } from 'react'
import { Check, Eye, EyeOff, PlusCircle, Save, X } from 'lucide-react'
import { CURRICULUM_15, PRACTICAL_LEVEL_META } from '../data/curriculum15'
import { createEmptyBehavioralEntry } from '../data/scoring'
import type {
  BehavioralAssessmentEntry,
  DisciplineAnswer,
  OnboardingProgram15,
  PracticalSkillLevel,
  SavedDailyEval15,
} from '../data/types'
import { BehavioralAssessmentSection, validateBehavioralEntry } from './BehavioralAssessmentSection'

interface Props {
  program: OnboardingProgram15
  day: number
  onSave: (day: number, evalData: SavedDailyEval15) => void
  onCreateGapFromFeedback?: (area: string, description: string, category?: 'sales' | 'behavioral', correctiveAction?: string) => void
  onClose?: () => void
}

function buildDefaultEval(day: number, author: string): SavedDailyEval15 {
  const def = CURRICULUM_15.find((d) => d.day === day)!
  const practicalSkills: Record<string, PracticalSkillLevel> = {}
  for (const sk of def.practicalEvalSkills) {
    practicalSkills[sk.id] = 3
  }
  return {
    day,
    savedAt: '',
    author,
    discipline: {
      onTime: 'yes',
      attendanceLogged: 'yes',
      appearance: 'yes',
      professionalBehavior: 'yes',
      policyCompliance: 'yes',
    },
    knowledge: {
      comprehension: 3,
      explainOwnWords: 3,
      linkToCustomer: 3,
      academyCompleted: def.academyCourses.length > 0 ? 'yes' : 'na',
      oralAnswered: 0,
      oralCheckedIds: [],
    },
    practicalSkills,
    customerHandling: {
      greeting: 3,
      discovery: day >= 3 ? 3 : 'not_applicable',
      presentation: day >= 2 ? 3 : 'not_applicable',
      objections: day >= 7 ? 3 : 'not_applicable',
    },
    behavioral: createEmptyBehavioralEntry(),
    practiceMetrics: {
      customersServed: 0,
      coSales: 0,
      soloSales: 0,
      invoicesIssued: 0,
      roleplaysDone: 0,
      opsExercisesDone: 0,
    },
    feedback: {
      strengths: '',
      mainDevPoint: '',
      errorsFound: '',
      correctiveActions: '',
      nextDayFocus: '',
      additionalNotes: '',
    },
    needsReviewFlag: false,
  }
}

export function DailyEval15Form({ program, day, onSave, onCreateGapFromFeedback, onClose }: Props) {
  const def = CURRICULUM_15.find((d) => d.day === day)!
  const existing = program.dailyEvals[day]

  const [form, setForm] = useState<SavedDailyEval15>(() => ({
    ...(existing || buildDefaultEval(day, program.eliteName)),
    behavioral: existing?.behavioral || createEmptyBehavioralEntry(),
  }))
  const [showAnswers, setShowAnswers] = useState(false)
  const [savedBanner, setSavedBanner] = useState('')
  const [behError, setBehError] = useState('')

  useEffect(() => {
    const ex = program.dailyEvals[day]
    setForm({
      ...(ex || buildDefaultEval(day, program.eliteName)),
      behavioral: ex?.behavioral || createEmptyBehavioralEntry(),
    })
    setSavedBanner('')
    setBehError('')
  }, [day, program.id, program.dailyEvals, program.eliteName])

  function setDiscipline(key: keyof SavedDailyEval15['discipline'], val: DisciplineAnswer) {
    setForm((f) => ({ ...f, discipline: { ...f.discipline, [key]: val } }))
    setSavedBanner('')
  }

  function setPracticalSkill(id: string, val: PracticalSkillLevel) {
    setForm((f) => ({ ...f, practicalSkills: { ...f.practicalSkills, [id]: val } }))
    setSavedBanner('')
  }

  function setCustomerHandling(key: keyof SavedDailyEval15['customerHandling'], val: PracticalSkillLevel) {
    setForm((f) => ({ ...f, customerHandling: { ...f.customerHandling, [key]: val } }))
    setSavedBanner('')
  }

  function toggleOral(qId: string) {
    setForm((f) => {
      const has = f.knowledge.oralCheckedIds.includes(qId)
      const next = has
        ? f.knowledge.oralCheckedIds.filter((x) => x !== qId)
        : [...f.knowledge.oralCheckedIds, qId]
      return {
        ...f,
        knowledge: { ...f.knowledge, oralCheckedIds: next, oralAnswered: next.length },
      }
    })
    setSavedBanner('')
  }

  function handleSave() {
    const beh = form.behavioral || createEmptyBehavioralEntry()
    const err = validateBehavioralEntry(beh)
    if (err) {
      setBehError(err)
      return
    }
    setBehError('')
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const saved: SavedDailyEval15 = {
      ...form,
      behavioral: beh,
      day,
      author: program.eliteName,
      savedAt: now,
    }
    onSave(day, saved)
    setSavedBanner(`تم حفظ نموذج المتابعة اليومية (شامل التقييم السلوكي والمهني) لليوم ${day} بنجاح (${now})`)
  }

  const disciplineItems: { key: keyof SavedDailyEval15['discipline']; label: string }[] = [
    { key: 'onTime', label: 'حضر في الموعد المحدد' },
    { key: 'attendanceLogged', label: 'سجّل الحضور والانصراف وفق الإجراءات' },
    { key: 'appearance', label: 'التزم بالزي والمظهر والنظافة الشخصية' },
    { key: 'professionalBehavior', label: 'التزم بالسلوك المهني' },
    { key: 'policyCompliance', label: 'التزم بالسياسات والإجراءات' },
  ]

  const customerItems: { key: 'greeting' | 'discovery' | 'presentation' | 'objections'; label: string; trainedFromDay: number }[] = [
    { key: 'greeting', label: 'الترحيب والاستقبال', trainedFromDay: 1 },
    { key: 'discovery', label: 'استكشاف الاحتياجات', trainedFromDay: 3 },
    { key: 'presentation', label: 'تقديم المنتجات', trainedFromDay: 2 },
    { key: 'objections', label: 'التعامل مع الاعتراضات', trainedFromDay: 7 },
  ]

  return (
    <div className="box" style={{ marginTop: 14, borderWidth: 2.5, borderColor: 'var(--magenta)', background: '#fffafd' }}>
      <div className="row between" style={{ marginBottom: 14 }}>
        <div>
          <span className="chip m">نموذج المتابعة اليومية – بائع النخبة</span>
          <div className="h3" style={{ margin: '4px 0 0' }}>تقييم نهاية اليوم {day}: {def.title}</div>
          <div className="mini muted">يُعبّأ في نهاية اليوم التدريبي؛ اختيار «لم تتح فرصة للتقييم» لا يُحتسب صفرًا ولا رسوبًا.</div>
        </div>
        {onClose && (
          <button type="button" className="btn alt sm" onClick={onClose}>
            <X size={15} /> إخفاء
          </button>
        )}
      </div>

      {/* Section 1: Discipline */}
      <div className="behavior-q">
        <div style={{ fontWeight: 900, fontSize: 15.5, marginBottom: 8 }}>أولًا: الالتزام والانضباط</div>
        {disciplineItems.map((it) => (
          <div key={it.key} className="row between" style={{ padding: '7px 0', borderBottom: '1px dashed var(--line)' }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>{it.label}</span>
            <div className="row" style={{ gap: 6 }}>
              {([
                ['yes', 'نعم', '#059669'],
                ['no', 'لا', '#dc2626'],
                ['na', 'غير منطبق', '#64748b'],
              ] as const).map(([val, lbl, col]) => {
                const on = form.discipline[it.key] === val
                return (
                  <button
                    key={val}
                    type="button"
                    className="btn alt sm"
                    style={{
                      padding: '3px 11px',
                      fontSize: 12.5,
                      boxShadow: 'none',
                      borderColor: on ? col : 'var(--line)',
                      background: on ? col : '#fff',
                      color: on ? '#fff' : 'var(--ink)',
                    }}
                    onClick={() => setDiscipline(it.key, val)}
                  >
                    {lbl}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Section 2: Cognitive / Knowledge Comprehension + 3 Official Oral Questions */}
      <div className="behavior-q">
        <div className="row between" style={{ marginBottom: 8 }}>
          <div style={{ fontWeight: 900, fontSize: 15.5 }}>ثانيًا: الاستيعاب المعرفي وبنك الأسئلة الشفهية</div>
          <button
            type="button"
            className="btn alt sm"
            style={{ fontSize: 12 }}
            onClick={() => setShowAnswers((s) => !s)}
          >
            {showAnswers ? <EyeOff size={14} /> : <Eye size={14} />}{' '}
            {showAnswers ? 'إخفاء الإجابات المرجعية' : 'إظهار الإجابات المرجعية للنخبة'}
          </button>
        </div>

        {(
          [
            ['comprehension', 'مدى استيعاب موضوعات اليوم'],
            ['explainOwnWords', 'القدرة على شرح المعلومات بطريقته'],
            ['linkToCustomer', 'القدرة على ربط المعلومات باحتياجات العملاء'],
          ] as const
        ).map(([k, lbl]) => (
          <div key={k} style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 800, fontSize: 13.5, marginBottom: 5 }}>{lbl}</div>
            <div className="row" style={{ gap: 6 }}>
              {PRACTICAL_LEVEL_META.map((m) => {
                const on = form.knowledge[k] === m.level
                return (
                  <button
                    key={String(m.level)}
                    type="button"
                    className="btn alt sm"
                    style={{
                      padding: '4px 10px',
                      fontSize: 12,
                      boxShadow: 'none',
                      borderColor: on ? m.color : 'var(--line)',
                      background: on ? m.color : '#fff',
                      color: on ? '#fff' : 'var(--ink)',
                    }}
                    onClick={() => setForm((f) => ({ ...f, knowledge: { ...f.knowledge, [k]: m.level } }))}
                  >
                    {m.short}
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        <div className="row between" style={{ padding: '8px 0', borderTop: '1px dashed var(--line)' }}>
          <span style={{ fontWeight: 800, fontSize: 13.5 }}>
            إتمام المحتوى المطلوب على أكاديمية درعه {def.academyCourses.length ? `(${def.academyCourses.join('، ')})` : '(لا توجد دورة محددة اليوم)'}
          </span>
          <div className="row" style={{ gap: 6 }}>
            {([
              ['yes', 'نعم', '#059669'],
              ['no', 'لا', '#dc2626'],
              ['na', 'غير منطبق', '#64748b'],
            ] as const).map(([val, lbl, col]) => {
              const on = form.knowledge.academyCompleted === val
              return (
                <button
                  key={val}
                  type="button"
                  className="btn alt sm"
                  style={{
                    padding: '3px 10px',
                    fontSize: 12,
                    boxShadow: 'none',
                    borderColor: on ? col : 'var(--line)',
                    background: on ? col : '#fff',
                    color: on ? '#fff' : 'var(--ink)',
                  }}
                  onClick={() => setForm((f) => ({ ...f, knowledge: { ...f.knowledge, academyCompleted: val } }))}
                >
                  {lbl}
                </button>
              )
            })}
          </div>
        </div>

        {/* 3 Official Oral Questions linked to Day */}
        {def.oralQuestions.length > 0 && (
          <div style={{ marginTop: 10, background: 'var(--paper)', borderRadius: 14, padding: 12, border: '1.5px solid var(--line)' }}>
            <div className="row between" style={{ marginBottom: 6 }}>
              <b style={{ fontSize: 13.5 }}>الإجابة عن 3 أسئلة شفهية مرتبطة بموضوعات اليوم (من بنك الأسئلة المعتمد):</b>
              <span className="chip b">{form.knowledge.oralCheckedIds.length} / {def.oralQuestions.length} إجابة صحيحة</span>
            </div>
            {def.oralQuestions.map((oq) => {
              const checked = form.knowledge.oralCheckedIds.includes(oq.id)
              return (
                <button
                  key={oq.id}
                  type="button"
                  className={`behavior-opt ${checked ? 'checked' : ''}`}
                  style={{ padding: '8px 11px', marginTop: 6, fontSize: 13.5 }}
                  onClick={() => toggleOral(oq.id)}
                >
                  <span className="behavior-box" style={{ width: 22, height: 22 }}>
                    {checked ? <Check size={14} strokeWidth={3} /> : ''}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div>
                      <span className="chip" style={{ fontSize: 10.5, marginInlineEnd: 6 }}>{oq.bank}</span>
                      {oq.question}
                    </div>
                    {showAnswers && oq.referenceAnswer && (
                      <div className="mini" style={{ color: '#047857', marginTop: 3 }}>
                        الإجابة المرجعية: <b>{oq.referenceAnswer}</b>
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Section 3: Practical Application (4-level color-coded scale + separate "لم تتح فرصة للتقييم") */}
      {def.practicalEvalSkills.length > 0 && (
        <div className="behavior-q">
          <div style={{ fontWeight: 900, fontSize: 15.5, marginBottom: 4 }}>ثالثًا: التطبيق العملي لمهارات اليوم (مقياس الإتقان 1 – 4)</div>
          <div className="mini muted" style={{ marginBottom: 10 }}>
            1 أحمر: لا يستطيع التنفيذ · 2 برتقالي: بمساعدة مباشرة · 3 أزرق: بتوجيه محدود · 4 أخضر: مستقل وصحيح · رمادي: لم تتح فرصة للتقييم (لا يُحتسب رسوبًا أو صفرًا).
          </div>
          {def.practicalEvalSkills.map((sk) => {
            const cur = form.practicalSkills[sk.id]
            return (
              <div key={sk.id} style={{ padding: '10px 12px', borderRadius: 14, background: 'var(--paper)', border: '1.5px solid var(--line)', marginBottom: 8 }}>
                <div style={{ fontWeight: 900, fontSize: 14, marginBottom: 7 }}>{sk.label}</div>
                <div className="row" style={{ gap: 6 }}>
                  {PRACTICAL_LEVEL_META.map((m) => {
                    const on = cur === m.level
                    return (
                      <button
                        key={String(m.level)}
                        type="button"
                        className="btn alt sm"
                        style={{
                          padding: '5px 10px',
                          fontSize: 12,
                          boxShadow: on ? '0 2px 0 var(--ink)' : 'none',
                          borderColor: on ? m.color : 'var(--line)',
                          background: on ? m.color : m.bg,
                          color: on ? '#fff' : m.color,
                        }}
                        onClick={() => setPracticalSkill(sk.id, m.level)}
                      >
                        {m.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Section 4: Customer Handling (no duplication with Behavioral section!) */}
      <div className="behavior-q">
        <div style={{ fontWeight: 900, fontSize: 15.5, marginBottom: 4 }}>رابعًا: التعامل مع العملاء</div>
        <div className="mini muted" style={{ marginBottom: 10 }}>
          يُقيَّم فقط ما تدرب عليه البائع بالفعل حتى اليوم {day}. (تجنبًا للتكرار: نُقل معيارا «المبادرة» و«تقبل التوجيهات» إلى قسم التقييم السلوكي والمهني المستقل أدناه).
        </div>
        {customerItems.map((it) => {
          const cur = form.customerHandling[it.key]
          const trained = day >= it.trainedFromDay
          return (
            <div key={it.key} style={{ padding: '8px 0', borderBottom: '1px dashed var(--line)' }}>
              <div className="row between" style={{ marginBottom: 5 }}>
                <span style={{ fontWeight: 800, fontSize: 13.5 }}>
                  {it.label}{' '}
                  <span className={`chip ${trained ? 'g' : ''}`} style={{ fontSize: 10.5 }}>
                    {trained ? 'مُدرَّب حتى اليوم' : `يُدرَّب في اليوم ${it.trainedFromDay}`}
                  </span>
                </span>
              </div>
              <div className="row" style={{ gap: 5 }}>
                {PRACTICAL_LEVEL_META.map((m) => {
                  const on = cur === m.level
                  return (
                    <button
                      key={String(m.level)}
                      type="button"
                      className="btn alt sm"
                      style={{
                        padding: '3px 9px',
                        fontSize: 11.5,
                        boxShadow: 'none',
                        borderColor: on ? m.color : 'var(--line)',
                        background: on ? m.color : '#fff',
                        color: on ? '#fff' : 'var(--ink)',
                      }}
                      onClick={() => setCustomerHandling(it.key, m.level)}
                    >
                      {m.short}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Section 5: Independent Behavioral & Professional Assessment (Sections 2, 3, 4, 11) */}
      <BehavioralAssessmentSection
        value={form.behavioral || createEmptyBehavioralEntry()}
        onChange={(next: BehavioralAssessmentEntry) => {
          setForm((f) => ({ ...f, behavioral: next }))
          setBehError('')
          setSavedBanner('')
        }}
        validationError={behError}
        onLogBehavioralGap={
          onCreateGapFromFeedback
            ? (title, desc, action) => onCreateGapFromFeedback(title, desc, 'behavioral', action)
            : undefined
        }
      />

      {/* Section 6: Field Practice Indicators (NOT pass/fail criteria!) */}
      <div className="behavior-q">
        <div style={{ fontWeight: 900, fontSize: 15.5, marginBottom: 3 }}>سادسًا: مؤشرات الممارسة الميدانية اليوم</div>
        <div className="mini muted" style={{ marginBottom: 10 }}>
          تُستخدم لقياس حجم الممارسة العملية فقط، ولا تُعتبر وحدها دليلًا على الجاهزية أو سببًا تلقائيًا للرسوب.
        </div>
        <div className="grid g3" style={{ gap: 10 }}>
          {(
            [
              ['customersServed', 'عملاء شارك في خدمتهم'],
              ['coSales', 'عمليات بيع مشتركة مع النخبة'],
              ['soloSales', 'عمليات بيع أدارها بنفسه'],
              ['invoicesIssued', 'فواتير فعلية وفق الصلاحيات'],
              ['roleplaysDone', 'تمثيلات أدوار نُفذت'],
              ['opsExercisesDone', 'تطبيقات تشغيلية نُفذت'],
            ] as const
          ).map(([k, lbl]) => (
            <div key={k}>
              <label className="f" style={{ marginTop: 0, fontSize: 12.5 }}>{lbl}</label>
              <input
                type="number"
                min={0}
                max={200}
                className="input sm"
                value={form.practiceMetrics[k]}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    practiceMetrics: { ...f.practiceMetrics, [k]: Math.max(0, Number(e.target.value) || 0) },
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* Section 7: Feedback */}
      <div className="behavior-q">
        <div className="row between" style={{ marginBottom: 8 }}>
          <div style={{ fontWeight: 900, fontSize: 15.5 }}>سابعًا: التغذية الراجعة العامة لليوم</div>
          <label className="row mini" style={{ gap: 6, cursor: 'pointer', fontWeight: 800, color: '#b91c1c' }}>
            <input
              type="checkbox"
              checked={!!form.needsReviewFlag}
              onChange={(e) => setForm((f) => ({ ...f, needsReviewFlag: e.target.checked }))}
            />
            تأشير اليوم بحالة «يحتاج إلى مراجعة»
          </label>
        </div>

        <div className="grid g2" style={{ gap: 10 }}>
          <div>
            <label className="f" style={{ marginTop: 0 }}>أبرز نقاط القوة اليوم</label>
            <textarea className="input sm" rows={2} value={form.feedback.strengths} onChange={(e) => setForm((f) => ({ ...f, feedback: { ...f.feedback, strengths: e.target.value } }))} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>أهم نقطة تحتاج إلى تطوير</label>
            <textarea className="input sm" rows={2} value={form.feedback.mainDevPoint} onChange={(e) => setForm((f) => ({ ...f, feedback: { ...f.feedback, mainDevPoint: e.target.value } }))} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>الأخطاء التي تم اكتشافها</label>
            <textarea className="input sm" rows={2} value={form.feedback.errorsFound} onChange={(e) => setForm((f) => ({ ...f, feedback: { ...f.feedback, errorsFound: e.target.value } }))} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>الإجراءات المتخذة لتصحيحها</label>
            <textarea className="input sm" rows={2} value={form.feedback.correctiveActions} onChange={(e) => setForm((f) => ({ ...f, feedback: { ...f.feedback, correctiveActions: e.target.value } }))} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>المطلوب متابعته في اليوم التالي</label>
            <textarea className="input sm" rows={2} value={form.feedback.nextDayFocus} onChange={(e) => setForm((f) => ({ ...f, feedback: { ...f.feedback, nextDayFocus: e.target.value } }))} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>ملاحظات إضافية</label>
            <textarea className="input sm" rows={2} value={form.feedback.additionalNotes} onChange={(e) => setForm((f) => ({ ...f, feedback: { ...f.feedback, additionalNotes: e.target.value } }))} />
          </div>
        </div>

        {onCreateGapFromFeedback && form.feedback.mainDevPoint.trim() && (
          <div style={{ marginTop: 10 }}>
            <button
              type="button"
              className="btn alt sm"
              onClick={() => onCreateGapFromFeedback(def.title, form.feedback.mainDevPoint.trim())}
            >
              <PlusCircle size={14} /> تحويل نقطة التطوير إلى فجوة تدريبية مفتوحة للمعالجة في اليوم 14
            </button>
          </div>
        )}
      </div>

      <div className="row between" style={{ marginTop: 12 }}>
        <span className="mini muted">المقيّم: <b>{program.eliteName}</b> · اليوم {day} من 15</span>
        <button type="button" className="btn" onClick={handleSave}>
          <Save size={16} /> حفظ التقييم اليومي لليوم {day}
        </button>
      </div>

      {savedBanner && (
        <div className="callout success" style={{ marginTop: 10, fontWeight: 800 }}>
          ✓ {savedBanner}
        </div>
      )}
    </div>
  )
}
