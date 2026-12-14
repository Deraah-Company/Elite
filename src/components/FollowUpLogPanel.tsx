import { useState } from 'react'
import {
  ChevronLeft,
  Clock,
  FileText,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { QUICK_FOLLOWUP_PRESETS } from '../data/templates'
import type { FollowUpCategory, FollowUpEntry, OnboardingProgram } from '../data/types'

const CATEGORY_LABELS: Record<FollowUpCategory, string> = {
  daily_eval: 'تقييم يومي (النخبة)',
  extension_eval: 'تقييم علاجي (تمديد)',
  supervisor_visit: 'زيارة المشرف العلمية',
  attendance_late: 'تأخر / انضباط وبصمة',
  policy_violation: 'مخالفة سياسات المعرض',
  customer_praise: 'إشادة عميل / تميز',
  sales_milestone: 'إنجاز بيعي / فاتورة',
  coaching_note: 'ملاحظة متابعة وتوجيه',
  mentor_change: 'تعديل بائع النخبة',
  program_extension: 'تمديد التدريب (+3 أيام)',
  program_assigned: 'إسناد وبدء البرنامج',
}

interface Props {
  program: OnboardingProgram
  onAddEntry: (entry: FollowUpEntry) => void
  onDeleteEntry?: (entryId: string) => void
}

export function FollowUpLogPanel({ program, onAddEntry, onDeleteEntry }: Props) {
  const [selectedEntry, setSelectedEntry] = useState<FollowUpEntry | null>(null)
  const [showAdd, setShowAdd] = useState(false)

  const [presetIdx, setPresetIdx] = useState(0)
  const [title, setTitle] = useState(QUICK_FOLLOWUP_PRESETS[0].label)
  const [details, setDetails] = useState('')
  const [day, setDay] = useState(program.currentDay)
  const [scoreImpact, setScoreImpact] = useState<number>(QUICK_FOLLOWUP_PRESETS[0].defaultImpact)
  const [author, setAuthor] = useState(program.supervisorName)

  const sorted = [...program.followUpLog].sort((a, b) => b.date.localeCompare(a.date))
  const totalImpact = program.followUpLog.reduce((s, e) => s + (e.scoreImpact || 0), 0)

  function choosePreset(idx: number) {
    const p = QUICK_FOLLOWUP_PRESETS[idx]
    setPresetIdx(idx)
    setTitle(p.label)
    setScoreImpact(p.defaultImpact)
  }

  function submitNew(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !details.trim()) return
    const preset = QUICK_FOLLOWUP_PRESETS[presetIdx]
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const entry: FollowUpEntry = {
      id: `FL-${Date.now().toString().slice(-6)}`,
      date: now,
      day: Number(day) || program.currentDay,
      category: preset.category,
      title: title.trim(),
      summary: details.trim().slice(0, 110) + (details.trim().length > 110 ? '...' : ''),
      details: details.trim(),
      author: author.trim() || program.supervisorName,
      authorRole: 'supervisor',
      scoreImpact: Number(scoreImpact) || 0,
      severity:
        Number(scoreImpact) <= -3
          ? 'critical'
          : Number(scoreImpact) < 0
            ? 'warning'
            : Number(scoreImpact) > 0
              ? 'positive'
              : 'info',
    }
    onAddEntry(entry)
    setDetails('')
    setShowAdd(false)
  }

  return (
    <div className="box">
      <div className="row between" style={{ marginBottom: 14 }}>
        <div>
          <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={22} color="var(--magenta)" /> سجل المتابعة التفاعلي (مؤثر مباشر على النتيجة النهائية)
          </div>
          <div className="muted mini">
            انقر على أي قيد للدخول إليه واستعراض كافة التفاصيل التي حدثت. كل واقعة إيجابية أو سلبية تؤثر مباشرة على <b>نسبة الاجتياز النهائية</b> للبائع الجديد.
          </div>
        </div>
        <div className="row">
          <span
            className={`impact-badge ${totalImpact < 0 ? 'neg' : totalImpact > 0 ? 'pos' : 'neu'}`}
          >
            صافي أثر السجل: {totalImpact > 0 ? `+${totalImpact}%` : `${totalImpact}%`}
          </span>
          <button className="btn sm" onClick={() => setShowAdd((s) => !s)}>
            <Plus size={15} /> إضافة قيد متابعة
          </button>
        </div>
      </div>

      {/* Add new follow-up incident/recognition form */}
      {showAdd && (
        <form
          onSubmit={submitNew}
          style={{
            background: '#fff',
            border: '2px solid var(--magenta)',
            borderRadius: 18,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <div className="row between" style={{ marginBottom: 8 }}>
            <b style={{ fontSize: 15.5, color: 'var(--magenta-d)' }}>+ تسجيل واقعة / ملاحظة متابعة جديدة</b>
            <button type="button" className="btn alt sm" onClick={() => setShowAdd(false)}>إغلاق</button>
          </div>

          <div className="row" style={{ gap: 6, marginBottom: 10 }}>
            {QUICK_FOLLOWUP_PRESETS.map((pr, idx) => (
              <button
                key={pr.category}
                type="button"
                className={`chip ${presetIdx === idx ? 'm' : ''}`}
                style={{
                  cursor: 'pointer',
                  padding: '5px 11px',
                  border: presetIdx === idx ? '2px solid var(--magenta)' : '1px solid var(--line)',
                }}
                onClick={() => choosePreset(idx)}
              >
                {pr.label} ({pr.defaultImpact > 0 ? `+${pr.defaultImpact}%` : `${pr.defaultImpact}%`})
              </button>
            ))}
          </div>

          <div className="grid g3">
            <div>
              <label className="f">عنوان الواقعة / القيد *</label>
              <input className="input sm" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="f">التأثير المباشر على النتيجة النهائية (%)</label>
              <select
                className="input sm"
                value={scoreImpact}
                onChange={(e) => setScoreImpact(Number(e.target.value))}
              >
                <option value={-5}>خصم -5% (مخالفة جسيمة)</option>
                <option value={-4}>خصم -4% (مخالفة سياسة / جوال)</option>
                <option value={-3}>خصم -3% (تأخر عن البصمة/الدوام)</option>
                <option value={-2}>خصم -2% (تقصير متوسط)</option>
                <option value={-1}>خصم -1% (ملاحظة تنبيهية)</option>
                <option value={0}>0% (توثيق معلوماتي فقط)</option>
                <option value={2}>مكافأة +2% (إنجاز بيعي / راكد)</option>
                <option value={3}>مكافأة +3% (إشادة عميل / تميز)</option>
                <option value={5}>مكافأة +5% (أداء استثنائي)</option>
              </select>
            </div>
            <div>
              <label className="f">اليوم والمسؤول عن التسجيل</label>
              <div className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
                <input
                  className="input sm"
                  type="number"
                  min={1}
                  max={program.totalDays}
                  style={{ width: 70 }}
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                />
                <input
                  className="input sm"
                  placeholder="الاسم"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                />
              </div>
            </div>
          </div>

          <label className="f">التفاصيل الكاملة لما حدث (تظهر في التقرير الكامل وعند فتح القيد) *</label>
          <textarea
            className="input"
            rows={2}
            required
            placeholder={QUICK_FOLLOWUP_PRESETS[presetIdx].placeholder}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />

          <div className="row between" style={{ marginTop: 12 }}>
            <span className="mini muted">سيُحدَّث مؤشر الاجتياز (80%) وكارت البائع من الخارج فور الحفظ!</span>
            <button type="submit" className="btn sm">حفظ القيد وتطبيق الأثر ✓</button>
          </div>
        </form>
      )}

      {/* Clickable Follow-up Log Rows */}
      {sorted.map((entry) => (
        <div
          key={entry.id}
          className={`log-row sev-${entry.severity}`}
          onClick={() => setSelectedEntry(entry)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setSelectedEntry(entry)}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="row" style={{ gap: 6, marginBottom: 3 }}>
              <span className="chip b" style={{ fontSize: 11 }}>{CATEGORY_LABELS[entry.category]}</span>
              <span className="mini muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Clock size={12} /> {entry.date} · اليوم {entry.day}
              </span>
              <span className="mini muted">· بواسطة: <b>{entry.author}</b></span>
            </div>
            <div style={{ fontWeight: 900, fontSize: 15 }}>{entry.title}</div>
            <div className="mini muted" style={{ marginTop: 2 }}>{entry.summary}</div>
          </div>

          <div className="row" style={{ gap: 8, flexShrink: 0 }}>
            {entry.snapshot?.score != null && (
              <span className={`chip ${entry.snapshot.score >= 80 ? 'g' : entry.snapshot.score >= 65 ? 'y' : 'r'}`}>
                الدرجة: {entry.snapshot.score}%
              </span>
            )}
            <span
              className={`impact-badge ${
                entry.scoreImpact < 0 ? 'neg' : entry.scoreImpact > 0 ? 'pos' : 'neu'
              }`}
            >
              {entry.scoreImpact > 0
                ? `+${entry.scoreImpact}% للنتيجة`
                : entry.scoreImpact < 0
                  ? `${entry.scoreImpact}% خصم`
                  : 'توثيق'}
            </span>
            <span className="mini" style={{ fontWeight: 900, color: 'var(--magenta)', display: 'inline-flex', alignItems: 'center' }}>
              التفاصيل <ChevronLeft size={16} />
            </span>
          </div>
        </div>
      ))}

      {sorted.length === 0 && (
        <div style={{ textAlign: 'center', padding: 28, color: 'var(--muted)' }}>
          لا توجد قيود في سجل المتابعة بعد.
        </div>
      )}

      {/* Drill-down Detail Modal when clicking any Follow-up Log Entry */}
      {selectedEntry && (
        <div className="modal-backdrop" onClick={() => setSelectedEntry(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="row between" style={{ marginBottom: 10 }}>
              <div className="row" style={{ gap: 8 }}>
                <span className="chip m">{CATEGORY_LABELS[selectedEntry.category]}</span>
                <span className="chip">اليوم {selectedEntry.day}</span>
                <span
                  className={`impact-badge ${
                    selectedEntry.scoreImpact < 0 ? 'neg' : selectedEntry.scoreImpact > 0 ? 'pos' : 'neu'
                  }`}
                >
                  الأثر على النتيجة النهائية:{' '}
                  {selectedEntry.scoreImpact > 0
                    ? `+${selectedEntry.scoreImpact}%`
                    : `${selectedEntry.scoreImpact}%`}
                </span>
              </div>
              <button className="btn alt sm" onClick={() => setSelectedEntry(null)}>
                <X size={15} />
              </button>
            </div>

            <div className="h3" style={{ marginBottom: 4 }}>{selectedEntry.title}</div>
            <div className="mini muted" style={{ marginBottom: 12 }}>
              التاريخ والوقت: <b>{selectedEntry.date}</b> · مسجَّل بواسطة: <b>{selectedEntry.author}</b>
            </div>

            <div className="box" style={{ background: '#fff', padding: 14, marginBottom: 12 }}>
              <div className="mini muted" style={{ fontWeight: 900, marginBottom: 4 }}>التفاصيل الكاملة لما حدث:</div>
              <div style={{ whiteSpace: 'pre-line', fontWeight: 700 }}>{selectedEntry.details}</div>
            </div>

            {/* Rich Snapshot details for evaluations / supervisor visits / mentor changes */}
            {selectedEntry.snapshot?.domainScores && (
              <div className="box" style={{ background: '#f8fafc', padding: 14, marginBottom: 12 }}>
                <div style={{ fontWeight: 900, marginBottom: 8, color: 'var(--teal)' }}>
                  تفصيل محاور التقييم العلمي للمشرف (النتيجة {selectedEntry.snapshot.score}%):
                </div>
                {selectedEntry.snapshot.domainScores.map((ds, i) => (
                  <div key={i} className="row between" style={{ padding: '6px 0', borderBottom: '1px dashed #cbd5e1' }}>
                    <span style={{ fontWeight: 700, fontSize: 13.5 }}>{ds.title}</span>
                    <div className="row" style={{ gap: 6 }}>
                      <span className="mini muted">{ds.levelLabel}</span>
                      <span className={`chip ${ds.pct >= 75 ? 'g' : ds.pct >= 50 ? 'y' : 'r'}`}>{ds.pct}%</span>
                    </div>
                  </div>
                ))}
                {selectedEntry.snapshot.recommendation && (
                  <div className="mini" style={{ marginTop: 8, fontWeight: 800 }}>
                    التوصية العلمية: {selectedEntry.snapshot.recommendation}
                  </div>
                )}
              </div>
            )}

            {selectedEntry.snapshot?.missedLabels && selectedEntry.snapshot.missedLabels.length > 0 && (
              <div className="outside-issues" style={{ marginBottom: 12 }}>
                <div className="outside-issues-title">
                  <ShieldAlert size={15} /> نقاط التقصير / الملاحظات المرصودة في هذا القيد:
                </div>
                <div className="issue-pills">
                  {selectedEntry.snapshot.missedLabels.map((m, i) => (
                    <span key={i} className="issue-pill">{m}</span>
                  ))}
                </div>
              </div>
            )}

            {selectedEntry.snapshot?.checkedLabels && selectedEntry.snapshot.checkedLabels.length > 0 && (
              <div className="outside-issues clean" style={{ marginBottom: 12 }}>
                <div className="outside-issues-title">
                  <Sparkles size={15} /> السلوكيات الإيجابية المتحققة ({selectedEntry.snapshot.checkedLabels.length}):
                </div>
                <ul style={{ margin: '4px 0 0', paddingInlineStart: 18, fontSize: 13 }}>
                  {selectedEntry.snapshot.checkedLabels.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}

            {selectedEntry.snapshot?.oldMentorName && (
              <div className="callout" style={{ marginBottom: 12 }}>
                تم النقل من بائع النخبة: <b>{selectedEntry.snapshot.oldMentorName}</b> ← إلى: <b>{selectedEntry.snapshot.newMentorName}</b>
                {selectedEntry.snapshot.reason && <div>السبب: {selectedEntry.snapshot.reason}</div>}
              </div>
            )}

            <div className="row between" style={{ marginTop: 14 }}>
              {onDeleteEntry &&
              ['attendance_late', 'policy_violation', 'coaching_note', 'customer_praise', 'sales_milestone'].includes(
                selectedEntry.category
              ) ? (
                <button
                  className="btn danger sm"
                  onClick={() => {
                    onDeleteEntry(selectedEntry.id)
                    setSelectedEntry(null)
                  }}
                >
                  <Trash2 size={14} /> حذف هذا القيد وإلغاء أثره
                </button>
              ) : (
                <span />
              )}
              <button className="btn alt" onClick={() => setSelectedEntry(null)}>إغلاق</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
