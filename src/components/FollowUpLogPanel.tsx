import { useState } from 'react'
import { ChevronLeft, Clock, FileText, Plus, X } from 'lucide-react'
import type { FollowUpCategory, FollowUpEntry, OnboardingProgram15 } from '../data/types'

const CATEGORY_LABELS: Record<FollowUpCategory, string> = {
  program_assigned: 'إسناد وبدء الرحلة',
  daily_eval: 'متابعة يومية (النخبة)',
  supervisor_visit: 'زيارة مشرف المبيعات',
  gap_logged: 'توثيق فجوة تدريبية',
  final_exam_theory: 'الاختبار النظري النهائي',
  final_exam_practical: 'الاختبار العملي النهائي',
  additional_week_opened: 'أسبوع التأهيل الإضافي',
  re_eval_result: 'نتيجة إعادة التقييم',
  mentor_change: 'تعديل بائع النخبة',
  readiness_certified: 'اعتماد الجاهزية – جاهز للبيع',
  admin_escalation: 'رفع تقرير لإدارة المبيعات',
  general_note: 'ملاحظة متابعة ميدانية',
}

interface Props {
  program: OnboardingProgram15
  onAddEntry: (entry: FollowUpEntry) => void
}

export function FollowUpLogPanel({ program, onAddEntry }: Props) {
  const [selectedEntry, setSelectedEntry] = useState<FollowUpEntry | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [day, setDay] = useState(program.currentDay)
  const [author, setAuthor] = useState(program.supervisorName)
  const [severity, setSeverity] = useState<FollowUpEntry['severity']>('info')

  const sorted = [...program.followUpLog].sort((a, b) => b.date.localeCompare(a.date))

  function submitNew(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !details.trim()) return
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    onAddEntry({
      id: `FL15-${Date.now().toString().slice(-6)}`,
      date: now,
      day: Math.max(1, Math.min(15, Number(day) || program.currentDay)),
      category: 'general_note',
      title: title.trim(),
      summary: details.trim().slice(0, 120),
      details: details.trim(),
      author: author.trim() || program.supervisorName,
      authorRole: 'supervisor',
      severity,
    })
    setTitle('')
    setDetails('')
    setShowAdd(false)
  }

  return (
    <div className="box">
      <div className="row between" style={{ marginBottom: 14 }}>
        <div>
          <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={22} color="var(--magenta)" /> سجل المتابعة والتوثيق الميداني ({sorted.length})
          </div>
          <div className="muted mini">
            انقر على أي قيد لاستعراض تفاصيله الكاملة. تُحفظ جميع التقييمات وزيارات المشرف والاختبارات بصورة تاريخية دون حذف أو تعديل لنتائج المحاولات السابقة.
          </div>
        </div>
        <button type="button" className="btn sm" onClick={() => setShowAdd((s) => !s)}>
          <Plus size={15} /> إضافة ملاحظة متابعة
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={submitNew}
          style={{ background: '#fff', border: '2px solid var(--magenta)', borderRadius: 16, padding: 14, marginBottom: 14 }}
        >
          <div className="grid g3" style={{ gap: 10 }}>
            <div>
              <label className="f" style={{ marginTop: 0 }}>عنوان الملاحظة *</label>
              <input className="input sm" required placeholder="مثال: متابعة تطبيق العرض المرئي" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>التصنيف</label>
              <select className="input sm" value={severity} onChange={(e) => setSeverity(e.target.value as FollowUpEntry['severity'])}>
                <option value="info">توثيق متابعة</option>
                <option value="positive">نقطة قوة / تميز</option>
                <option value="warning">ملاحظة تحتاج متابعة</option>
                <option value="critical">تنبيه يتطلب تصحيحًا</option>
              </select>
            </div>
            <div>
              <label className="f" style={{ marginTop: 0 }}>اليوم والمسؤول</label>
              <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                <input type="number" min={1} max={15} className="input sm" style={{ width: 65 }} value={day} onChange={(e) => setDay(Number(e.target.value))} />
                <input className="input sm" value={author} onChange={(e) => setAuthor(e.target.value)} />
              </div>
            </div>
          </div>
          <label className="f">التفاصيل الكاملة *</label>
          <textarea className="input sm" rows={2} required placeholder="تفاصيل الواقعة أو الملاحظة الميدانية..." value={details} onChange={(e) => setDetails(e.target.value)} />
          <div className="row between" style={{ marginTop: 10 }}>
            <button type="button" className="btn alt sm" onClick={() => setShowAdd(false)}>إلغاء</button>
            <button type="submit" className="btn sm">حفظ في سجل المتابعة ✓</button>
          </div>
        </form>
      )}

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
          <span className="mini" style={{ fontWeight: 900, color: 'var(--magenta)', display: 'inline-flex', alignItems: 'center' }}>
            التفاصيل <ChevronLeft size={16} />
          </span>
        </div>
      ))}

      {selectedEntry && (
        <div className="modal-backdrop" onClick={() => setSelectedEntry(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="row between" style={{ marginBottom: 10 }}>
              <span className="chip m">{CATEGORY_LABELS[selectedEntry.category]} · اليوم {selectedEntry.day}</span>
              <button type="button" className="btn alt sm" onClick={() => setSelectedEntry(null)}><X size={15} /></button>
            </div>
            <div className="h3" style={{ marginBottom: 4 }}>{selectedEntry.title}</div>
            <div className="mini muted" style={{ marginBottom: 12 }}>
              التاريخ: <b>{selectedEntry.date}</b> · بواسطة: <b>{selectedEntry.author}</b>
            </div>
            <div className="box" style={{ background: '#fff', padding: 14 }}>
              <div style={{ whiteSpace: 'pre-line', fontWeight: 700 }}>{selectedEntry.details}</div>
            </div>
            <div className="row between" style={{ marginTop: 14 }}>
              <span />
              <button type="button" className="btn alt sm" onClick={() => setSelectedEntry(null)}>إغلاق</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
