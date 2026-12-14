import { useEffect, useState } from 'react'
import { AlertOctagon, Check, CheckSquare, Flame, Save, Sparkles } from 'lucide-react'
import { computeDailyEvalResult } from '../data/scoring'
import { DAY_EVALUATIONS, DAY_TITLES } from '../data/templates'
import type { OnboardingProgram, SavedDailyEvaluation } from '../data/types'

interface Props {
  program: OnboardingProgram
  onSaveDayEval: (day: number, evaluation: SavedDailyEvaluation) => void
}

export function DailyBehavioralEval({ program, onSaveDayEval }: Props) {
  const days = Array.from({ length: program.totalDays }, (_, i) => i + 1)
  const [selectedDay, setSelectedDay] = useState<number>(Math.min(program.currentDay, program.totalDays))

  const def = DAY_EVALUATIONS[selectedDay]
  const existing = program.dailyEvaluations[selectedDay]

  const [checkedIds, setCheckedIds] = useState<string[]>(existing?.checkedOptionIds || [])
  const [note, setNote] = useState<string>(existing?.note || '')
  const [savedBanner, setSavedBanner] = useState('')

  useEffect(() => {
    const ex = program.dailyEvaluations[selectedDay]
    setCheckedIds(ex?.checkedOptionIds || [])
    setNote(ex?.note || '')
    setSavedBanner('')
  }, [selectedDay, program.id, program.dailyEvaluations])

  const live = computeDailyEvalResult(def, checkedIds)

  function toggleOpt(optId: string) {
    setCheckedIds((prev) =>
      prev.includes(optId) ? prev.filter((x) => x !== optId) : [...prev, optId]
    )
    setSavedBanner('')
  }

  function handleSave() {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const evaluation: SavedDailyEvaluation = {
      day: selectedDay,
      isExtension: def.isExtension,
      checkedOptionIds: checkedIds,
      score: live.score,
      note: note.trim(),
      weaknesses: live.weaknesses,
      strengths: live.strengths,
      author: program.eliteName,
      savedAt: now,
    }
    onSaveDayEval(selectedDay, evaluation)
    setSavedBanner(`تم حفظ تقييم اليوم ${selectedDay} بنجاح — النتيجة ${live.score}% (تم تحديث مؤشر الاجتياز وسجل المتابعة)`)
  }

  return (
    <div>
      {/* Per-day selector strip (1..6 and 7..9 if extended) */}
      <div className="box" style={{ marginBottom: 16 }}>
        <div className="row between" style={{ marginBottom: 10 }}>
          <div>
            <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckSquare size={22} color="var(--magenta)" /> التقييم اليومي المنفرد لبائع النخبة (بعبارات سلوكية واضحة)
            </div>
            <div className="muted mini">
              بدلًا من التقييم الرقمي (1–5): اختر اليوم ثم علّم مباشرة على العبارات السلوكية التي تحققت فعليًا من البائع. كل يوم له تقييم منفرد محفوظ، وأيام التمديد (7–9) لها نموذج علاجي مختلف.
            </div>
          </div>
          {program.wasExtended && (
            <span className="chip y" style={{ fontSize: 13 }}>
              <Flame size={14} /> مفعّل: 3 أيام تمديد بنموذج علاجي مختلف
            </span>
          )}
        </div>

        <div className="day-strip">
          {days.map((d) => {
            const ev = program.dailyEvaluations[d]
            const isExt = d > 6
            const isSel = selectedDay === d
            return (
              <button
                key={d}
                type="button"
                className={`day-pill ${isSel ? 'sel' : ''} ${isExt ? 'ext' : ''} ${ev ? 'scored' : ''}`}
                onClick={() => setSelectedDay(d)}
              >
                <span className="mini" style={{ fontWeight: 900, color: isExt ? '#b45309' : 'var(--magenta)' }}>
                  {isExt ? `تمديد · يوم ${d}` : `اليوم ${d}`}
                </span>
                <b style={{ marginTop: 2 }}>{ev ? `${ev.score}%` : 'لم يُقيّم'}</b>
                <small style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {DAY_TITLES[d]?.replace(/^تمديد \d · /, '')}
                </small>
              </button>
            )
          })}
        </div>

        {/* Active Day Header */}
        <div
          className="callout"
          style={{
            background: def.isExtension ? '#fffbeb' : '#fff5fa',
            borderColor: def.isExtension ? '#f59e0b' : 'var(--magenta)',
            marginBottom: 16,
          }}
        >
          <div className="row between">
            <div>
              <div className="row" style={{ gap: 8 }}>
                <span className={`chip ${def.isExtension ? 'y' : 'm'}`}>{def.focusBadge}</span>
                {existing && <span className="chip g">محفوظ سابقًا ({existing.savedAt}) — يمكنك التعديل</span>}
              </div>
              <div style={{ fontWeight: 900, fontSize: 17, marginTop: 5 }}>{def.title}</div>
              <div className="mini muted">{def.description}</div>
            </div>
            <div style={{ textAlign: 'center', background: '#fff', padding: '10px 16px', borderRadius: 16, border: '2px solid var(--ink)', minWidth: 112 }}>
              <div className="mini muted" style={{ fontWeight: 800 }}>درجة اليوم {selectedDay}</div>
              <div
                style={{
                  fontFamily: 'var(--display)',
                  fontSize: 36,
                  lineHeight: 1,
                  color: live.score >= 80 ? '#059669' : live.score >= 65 ? '#b45309' : '#c81e1e',
                }}
              >
                {live.score}%
              </div>
              <div className="mini muted">
                {live.checkedPos}/{live.totalPos} سلوك إيجابي
              </div>
            </div>
          </div>
        </div>

        {/* Behavioral Questions with Checkboxes */}
        {def.questions.map((q) => {
          const isRedFlagQ = q.mode === 'red_flags'
          return (
            <div key={q.id} className={`behavior-q ${isRedFlagQ ? 'red-flag-box' : ''}`}>
              <div className="row between">
                <div>
                  <div style={{ fontWeight: 900, fontSize: 16, display: 'flex', alignItems: 'center', gap: 7, color: isRedFlagQ ? '#991b1b' : 'var(--ink)' }}>
                    {isRedFlagQ ? <AlertOctagon size={18} color="#d63a2f" /> : <Sparkles size={17} color="var(--magenta)" />}
                    {q.title}
                  </div>
                  {q.subtitle && <div className="mini muted" style={{ marginTop: 2 }}>{q.subtitle}</div>}
                </div>
                {!isRedFlagQ && (
                  <span className="chip b">
                    {q.options.filter((o) => checkedIds.includes(o.id)).length} / {q.options.length} متحقق
                  </span>
                )}
              </div>

              <div style={{ marginTop: 8 }}>
                {q.options.map((opt) => {
                  const isChecked = checkedIds.includes(opt.id)
                  const cls = isChecked
                    ? isRedFlagQ
                      ? 'behavior-opt checked-flag'
                      : 'behavior-opt checked'
                    : 'behavior-opt'
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={cls}
                      onClick={() => toggleOpt(opt.id)}
                    >
                      <span className="behavior-box">
                        {isChecked ? (isRedFlagQ ? '!' : <Check size={15} strokeWidth={3} />) : ''}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div>{opt.text}</div>
                        {!isRedFlagQ && !isChecked && opt.shortIssueLabel && (
                          <div className="mini muted" style={{ fontWeight: 600, marginTop: 2 }}>
                            إن لم يُعلَّم عليه سيظهر كملاحظة ضعف: «{opt.shortIssueLabel}»
                          </div>
                        )}
                        {isRedFlagQ && isChecked && (
                          <div className="mini" style={{ color: '#991b1b', fontWeight: 800, marginTop: 2 }}>
                            ⚠️ خصم 8 درجات من تقييم اليوم + تنبيه مباشر على كارت البائع من الخارج
                          </div>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}

        {/* Auto-detected weaknesses preview */}
        {live.weaknesses.length > 0 && (
          <div className="outside-issues" style={{ marginBottom: 14 }}>
            <div className="outside-issues-title">
              الملاحظات التي ستظهر تلقائيًا في كارت البائع وتقريره لهذا اليوم ({live.weaknesses.length}):
            </div>
            <div className="issue-pills">
              {live.weaknesses.map((w, i) => (
                <span key={i} className="issue-pill">{w}</span>
              ))}
            </div>
          </div>
        )}

        <label className="f">ملاحظة النخبة التفصيلية ونقطة التركيز لليوم التالي</label>
        <textarea
          className="input"
          rows={3}
          placeholder="مثال: حضر متأخرًا 15 دقيقة، يحتاج مراجعة الهرم العطري غدًا قبل فتح الوردية..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="row between" style={{ marginTop: 14 }}>
          <div className="mini muted">
            المقيّم: <b>{program.eliteName}</b> (بائع النخبة) · اليوم {selectedDay} من {program.totalDays}
          </div>
          <button type="button" className="btn" onClick={handleSave}>
            <Save size={16} /> حفظ تقييم اليوم {selectedDay} ({live.score}%)
          </button>
        </div>

        {savedBanner && (
          <div className="callout success" style={{ marginTop: 12, fontWeight: 800 }}>
            ✓ {savedBanner}
          </div>
        )}
      </div>
    </div>
  )
}
