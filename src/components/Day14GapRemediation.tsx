import { useState } from 'react'
import { AlertTriangle, CheckCircle2, HeartHandshake, Plus, Trash2, Wrench } from 'lucide-react'
import {
  BEHAVIORAL_CRITERIA_8,
  GAP_AREAS_21,
  GAP_CATEGORY_META,
  PRACTICAL_LEVEL_META,
} from '../data/curriculum15'
import type { GapCategory, OnboardingProgram15, SeparatedMetrics, TrainingGap } from '../data/types'

interface Props {
  program: OnboardingProgram15
  metrics: SeparatedMetrics
  onAddGap: (gap: TrainingGap) => void
  onUpdateGap: (gap: TrainingGap) => void
  onDeleteGap: (gapId: string) => void
  onUpdateTrial: (ready: boolean, notes: string) => void
}

export function Day14GapRemediation({
  program,
  metrics,
  onAddGap,
  onUpdateGap,
  onDeleteGap,
  onUpdateTrial,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState<GapCategory>('sales')
  const [selectedArea, setSelectedArea] = useState(GAP_AREAS_21[0])
  const [description, setDescription] = useState('')
  const [requiredActivity, setRequiredActivity] = useState('')
  const [practicalApp, setPracticalApp] = useState('')
  const [beforeLevel, setBeforeLevel] = useState<1 | 2 | 3 | 4>(2)
  const [notes, setNotes] = useState('')

  function submitGap(e: React.FormEvent) {
    e.preventDefault()
    if (!description.trim()) return
    const gap: TrainingGap = {
      id: `GAP-${Date.now().toString().slice(-5)}`,
      category: selectedCategory,
      area: selectedArea,
      description: description.trim(),
      reason: 'مرصود من مراجعة الأيام 1 – 13 في اليوم الرابع عشر',
      source: 'day14',
      beforeLevel,
      requiredActivity: requiredActivity.trim() || 'إعادة شرح مركزة ومراجعة المصادر المعتمدة',
      practicalApplication: practicalApp.trim() || 'تمثيل دور وتطبيق ميداني عملي على المحور المحدد',
      targetOutcome: 'تحقيق تحسن ملموس وإغلاق الفجوة قبل دخول التقييم النهائي في اليوم 15',
      targetDate: new Date().toISOString().slice(0, 10),
      responsible: program.eliteName,
      afterLevel: null,
      status: 'open',
      notes: notes.trim(),
    }
    onAddGap(gap)
    setDescription('')
    setRequiredActivity('')
    setPracticalApp('')
    setNotes('')
  }

  return (
    <div style={{ marginTop: 14, display: 'grid', gap: 14 }}>
      {/* Auto-Summary of Days 1–13 Weaknesses */}
      <div className="box" style={{ background: '#fffbeb', borderColor: '#f59e0b' }}>
        <div className="h3" style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={20} color="#b45309" /> ملخص تلقائي لنتائج الأيام 1 – 13 (قبل التقييم النهائي)
        </div>
        <div className="mini muted" style={{ marginBottom: 10 }}>
          يختلف محتوى اليوم الرابع عشر من بائع إلى آخر بناءً على المهارات التي لم يصل فيها للمستوى المطلوب خلال الأيام السابقة:
        </div>

        {metrics.weakSkillsDays1To13.length > 0 ? (
          <div className="issue-pills">
            {metrics.weakSkillsDays1To13.map((w, i) => (
              <span key={i} className="issue-pill">
                اليوم {w.day}: {w.label} (المستوى {w.level}/4)
              </span>
            ))}
          </div>
        ) : (
          <div className="callout success" style={{ padding: '8px 12px' }}>
            لم تُرصد مهارات بمستوى (1 أو 2) في تقييمات الأيام 1–13 حتى الآن؛ يمكنك إضافة أي محور يحتاج إلى تعزيز إضافي أدناه.
          </div>
        )}

        {/* Behavioral Weaknesses Summary from Days 1-13 (Section 7) */}
        {(metrics.behavioral.improvementCriteria.length > 0 || metrics.behavioral.alerts.length > 0) && (
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed #d97706' }}>
            <div style={{ fontWeight: 900, fontSize: 13.5, color: '#5b21b6', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <HeartHandshake size={15} /> الفجوات والملاحظات السلوكية والمهنية المرصودة خلال الأيام 1 – 13:
            </div>
            <div className="issue-pills">
              {metrics.behavioral.improvementCriteria.map((c) => (
                <span key={c.id} className="issue-pill">
                  سلوكي: {c.title} (المتوسط {c.avg}/5)
                </span>
              ))}
              {metrics.behavioral.alerts.slice(0, 3).map((al) => (
                <span key={al.id} className="issue-pill warn">
                  {al.message}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 5 Gap Categories + 21 Official Areas + 8 Behavioral Criteria */}
      <form className="box" style={{ background: '#fff' }} onSubmit={submitGap}>
        <div className="h3" style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Wrench size={20} color="var(--magenta)" /> خطة معالجة الفجوات (معرفية · بيعية · تشغيلية · رقابية · سلوكية ومهنية)
        </div>

        {/* 5 Gap Categories Filter */}
        <div className="row" style={{ gap: 6, margin: '8px 0 10px' }}>
          {(Object.keys(GAP_CATEGORY_META) as GapCategory[]).map((cat) => {
            const on = selectedCategory === cat
            return (
              <button
                key={cat}
                type="button"
                className={`chip ${on ? GAP_CATEGORY_META[cat].chipClass : ''}`}
                style={{
                  cursor: 'pointer',
                  padding: '5px 11px',
                  border: on ? '2px solid var(--ink)' : '1px solid var(--line)',
                }}
                onClick={() => {
                  setSelectedCategory(cat)
                  if (cat === 'behavioral') {
                    setSelectedArea(BEHAVIORAL_CRITERIA_8[0].title.replace(/^\d+\.\s*/, ''))
                  } else {
                    setSelectedArea(GAP_AREAS_21[0])
                  }
                }}
              >
                {GAP_CATEGORY_META[cat].label}
              </button>
            )
          })}
        </div>

        <div className="row" style={{ gap: 6, margin: '8px 0 14px' }}>
          {(selectedCategory === 'behavioral'
            ? BEHAVIORAL_CRITERIA_8.map((c) => c.title.replace(/^\d+\.\s*/, ''))
            : GAP_AREAS_21
          ).map((area) => {
            const on = selectedArea === area
            return (
              <button
                key={area}
                type="button"
                className={`chip ${on ? (selectedCategory === 'behavioral' ? 'p' : 'm') : ''}`}
                style={{
                  cursor: 'pointer',
                  padding: '5px 10px',
                  border: on ? '2px solid var(--magenta)' : '1px solid var(--line)',
                }}
                onClick={() => setSelectedArea(area)}
              >
                {area}
              </button>
            )
          })}
        </div>

        <div className="grid g2" style={{ gap: 10 }}>
          <div>
            <label className="f" style={{ marginTop: 0 }}>المحور المختار</label>
            <input className="input sm" value={selectedArea} readOnly style={{ background: '#fdf9f4', fontWeight: 800 }} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>مستوى البائع قبل التدريب (1–4)</label>
            <select className="input sm" value={beforeLevel} onChange={(e) => setBeforeLevel(Number(e.target.value) as 1 | 2 | 3 | 4)}>
              {PRACTICAL_LEVEL_META.filter((m) => m.level !== 'not_applicable').map((m) => (
                <option key={String(m.level)} value={m.level as number}>{m.label}</option>
              ))}
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="f" style={{ marginTop: 0 }}>وصف نقطة الضعف *</label>
            <input
              className="input sm"
              required
              placeholder="مثال: يتردد في اقتراح بديل مناسب عند عدم توفر العطر المطلوب..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>النشاط التدريبي المطلوب</label>
            <input
              className="input sm"
              placeholder="مثال: مراجعة العائلات العطرية ومصادر المنتجات المعتمدة"
              value={requiredActivity}
              onChange={(e) => setRequiredActivity(e.target.value)}
            />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>التطبيق العملي المطلوب</label>
            <input
              className="input sm"
              placeholder="مثال: تنفيذ 3 سيناريوهات لعميل يبحث عن بديل عطر"
              value={practicalApp}
              onChange={(e) => setPracticalApp(e.target.value)}
            />
          </div>
        </div>

        <label className="f">ملاحظات بائع النخبة</label>
        <input className="input sm" placeholder="ملاحظة إضافية..." value={notes} onChange={(e) => setNotes(e.target.value)} />

        <div className="row between" style={{ marginTop: 12 }}>
          <span className="mini muted">تُحفظ الفجوة وتُتابع حالتها حتى إغلاقها قبل الاختبار النهائي.</span>
          <button type="submit" className="btn sm">
            <Plus size={15} /> إضافة فجوة تدريبية
          </button>
        </div>
      </form>

      {/* Tracked Gaps List with Before/After Level & Resolution Status */}
      <div className="box">
        <div className="h3" style={{ margin: '0 0 10px' }}>
          سجل الفجوات التدريبية ومتابعة معالجتها ({program.gaps.length})
        </div>
        {program.gaps.map((g) => (
          <div
            key={g.id}
            style={{
              background: g.status === 'resolved' ? '#ecfdf5' : '#fff',
              border: `2px solid ${g.status === 'resolved' ? '#34d399' : g.status === 'in_progress' ? '#fbbf24' : '#f87171'}`,
              borderRadius: 16,
              padding: 14,
              marginBottom: 10,
            }}
          >
            <div className="row between">
              <div className="row" style={{ gap: 8 }}>
                {g.category && (
                  <span className={`chip ${GAP_CATEGORY_META[g.category].chipClass}`}>
                    {GAP_CATEGORY_META[g.category].label}
                  </span>
                )}
                <span className="chip m">{g.area}</span>
                <span className={`chip ${g.status === 'resolved' ? 'g' : g.status === 'in_progress' ? 'y' : 'r'}`}>
                  {g.status === 'resolved' ? 'تمت المعالجة ✓' : g.status === 'in_progress' ? 'قيد المعالجة' : 'مفتوحة'}
                </span>
              </div>
              <button type="button" className="btn alt sm" onClick={() => onDeleteGap(g.id)} title="حذف الفجوة">
                <Trash2 size={14} />
              </button>
            </div>
            <div style={{ fontWeight: 900, marginTop: 6 }}>{g.description}</div>
            <div className="mini muted" style={{ marginTop: 4 }}>
              <b>النشاط:</b> {g.requiredActivity} · <b>التطبيق العملي:</b> {g.practicalApplication}
            </div>
            <div className="grid g3" style={{ gap: 8, marginTop: 10 }}>
              <div>
                <label className="f" style={{ marginTop: 0, fontSize: 12 }}>المستوى قبل التدريب</label>
                <div className="chip r">المستوى {g.beforeLevel} / 4</div>
              </div>
              <div>
                <label className="f" style={{ marginTop: 0, fontSize: 12 }}>المستوى بعد التدريب</label>
                <select
                  className="input sm"
                  value={g.afterLevel ?? ''}
                  onChange={(e) =>
                    onUpdateGap({
                      ...g,
                      afterLevel: e.target.value ? (Number(e.target.value) as 1 | 2 | 3 | 4) : null,
                    })
                  }
                >
                  <option value="">— لم يُقَس بعد —</option>
                  <option value={1}>1 · لا يستطيع التنفيذ</option>
                  <option value={2}>2 · بمساعدة مباشرة</option>
                  <option value={3}>3 · بتوجيه محدود</option>
                  <option value={4}>4 · مستقل وصحيح</option>
                </select>
              </div>
              <div>
                <label className="f" style={{ marginTop: 0, fontSize: 12 }}>حالة معالجة الفجوة</label>
                <select
                  className="input sm"
                  value={g.status}
                  onChange={(e) => onUpdateGap({ ...g, status: e.target.value as TrainingGap['status'] })}
                >
                  <option value="open">مفتوحة</option>
                  <option value="in_progress">قيد المعالجة</option>
                  <option value="resolved">تمت المعالجة ✓</option>
                </select>
              </div>
            </div>
            <input
              className="input sm"
              style={{ marginTop: 8 }}
              placeholder="ملاحظات بائع النخبة بعد التطبيق..."
              value={g.notes}
              onChange={(e) => onUpdateGap({ ...g, notes: e.target.value })}
            />
          </div>
        ))}
        {program.gaps.length === 0 && (
          <div className="muted mini" style={{ textAlign: 'center', padding: 16 }}>
            لا توجد فجوات تدريبية مسجلة بعد.
          </div>
        )}
      </div>

      {/* Trial Readiness Assessment before Day 15 */}
      <div className="box" style={{ background: '#f8fafc', borderColor: '#94a3b8' }}>
        <div className="row between">
          <div style={{ fontWeight: 900, fontSize: 15.5, display: 'flex', alignItems: 'center', gap: 7 }}>
            <CheckCircle2 size={18} color="#059669" /> التقييم التجريبي والاستعداد للاختبار النهائي (اليوم 15)
          </div>
          <label className="row" style={{ gap: 6, cursor: 'pointer', fontWeight: 900 }}>
            <input
              type="checkbox"
              checked={program.day14TrialReady}
              onChange={(e) => onUpdateTrial(e.target.checked, program.day14TrialNotes)}
            />
            البائع جاهز لدخول الاختبار النهائي في اليوم 15
          </label>
        </div>
        <textarea
          className="input sm"
          rows={2}
          style={{ marginTop: 8 }}
          placeholder="سجّل ملخص نتيجة التقييم النظري والعملي التجريبي ومستوى جاهزية البائع..."
          value={program.day14TrialNotes}
          onChange={(e) => onUpdateTrial(program.day14TrialReady, e.target.value)}
        />
      </div>
    </div>
  )
}
