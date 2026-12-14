import { useEffect, useState } from 'react'
import { AlertOctagon, Check, CheckSquare, Flame, Save, Sparkles, X } from 'lucide-react'
import { computeDailyEvalResult } from '../data/scoring'
import { DAY_EVALUATIONS } from '../data/templates'
import type { OnboardingProgram, SavedDailyEvaluation } from '../data/types'

interface Props {
  program: OnboardingProgram
  day: number
  onSaveDayEval: (day: number, evaluation: SavedDailyEvaluation) => void
  onClose?: () => void
}

export function DailyBehavioralEval({ program, day, onSaveDayEval, onClose }: Props) {
  const def = DAY_EVALUATIONS[day]
  const existing = program.dailyEvaluations[day]

  const [checkedIds, setCheckedIds] = useState<string[]>(existing?.checkedOptionIds || [])
  const [note, setNote] = useState<string>(existing?.note || '')
  const [savedBanner, setSavedBanner] = useState('')

  useEffect(() => {
    const ex = program.dailyEvaluations[day]
    setCheckedIds(ex?.checkedOptionIds || [])
    setNote(ex?.note || '')
    setSavedBanner('')
  }, [day, program.id, program.dailyEvaluations])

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
      day,
      isExtension: def.isExtension,
      checkedOptionIds: checkedIds,
      score: live.score,
      note: note.trim(),
      weaknesses: live.weaknesses,
      strengths: live.strengths,
      author: program.eliteName,
      savedAt: now,
    }
    onSaveDayEval(day, evaluation)
    setSavedBanner(`تم حفظ تقييم نهاية اليوم ${day} بنجاح — النتيجة ${live.score}% (تم تحديث مؤشر الاجتياز وسجل المتابعة)`)
  }

  return (
    <div
      className="box"
      style={{
        marginTop: 14,
        borderWidth: 2.5,
        borderColor: def.isExtension ? '#d97706' : 'var(--magenta)',
        background: def.isExtension ? '#fffdf5' : '#fffafd',
      }}
    >
      {/* Active Day Header */}
      <div className="row between" style={{ marginBottom: 12, alignItems: 'flex-start' }}>
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 5 }}>
            <span className={`chip ${def.isExtension ? 'y' : 'm'}`}>
              {def.isExtension ? <Flame size={13} /> : <CheckSquare size={13} />} {def.focusBadge}
            </span>
            {existing && <span className="chip g">محفوظ سابقًا ({existing.savedAt}) — يمكنك التعديل</span>}
          </div>
          <div className="h3" style={{ margin: 0 }}>{def.title}</div>
          <div className="mini muted" style={{ marginTop: 2 }}>{def.description}</div>
        </div>

        <div className="row" style={{ gap: 10 }}>
          <div
            style={{
              textAlign: 'center',
              background: '#fff',
              padding: '8px 14px',
              borderRadius: 15,
              border: '2px solid var(--ink)',
              minWidth: 106,
            }}
          >
            <div className="mini muted" style={{ fontWeight: 800 }}>درجة اليوم {day}</div>
            <div
              style={{
                fontFamily: 'var(--display)',
                fontSize: 34,
                lineHeight: 1,
                color: live.score >= 80 ? '#059669' : live.score >= 65 ? '#b45309' : '#c81e1e',
              }}
            >
              {live.score}%
            </div>
            <div className="mini muted">
              {live.checkedPos}/{live.totalPos} سلوك متحقق
            </div>
          </div>
          {onClose && (
            <button type="button" className="btn alt sm" onClick={onClose} title="طي نموذج التقييم">
              <X size={16} /> إخفاء
            </button>
          )}
        </div>
      </div>

      {/* Behavioral Questions with Checkboxes (No 1-5 scales!) */}
      {def.questions.map((q) => {
        const isRedFlagQ = q.mode === 'red_flags'
        return (
          <div key={q.id} className={`behavior-q ${isRedFlagQ ? 'red-flag-box' : ''}`}>
            <div className="row between">
              <div>
                <div
                  style={{
                    fontWeight: 900,
                    fontSize: 15.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 7,
                    color: isRedFlagQ ? '#991b1b' : 'var(--ink)',
                  }}
                >
                  {isRedFlagQ ? (
                    <AlertOctagon size={18} color="#d63a2f" />
                  ) : (
                    <Sparkles size={17} color="var(--magenta)" />
                  )}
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
            الملاحظات التي ستظهر تلقائيًا على كارت البائع وتقريره لهذا اليوم ({live.weaknesses.length}):
          </div>
          <div className="issue-pills">
            {live.weaknesses.map((w, i) => (
              <span key={i} className="issue-pill">{w}</span>
            ))}
          </div>
        </div>
      )}

      <label className="f">ملاحظة النخبة في نهاية اليوم {day} ونقطة التركيز لليوم التالي</label>
      <textarea
        className="input"
        rows={2}
        placeholder="مثال: حضر متأخرًا 15 دقيقة، يحتاج مراجعة الهرم العطري غدًا قبل فتح الوردية..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      <div className="row between" style={{ marginTop: 14 }}>
        <div className="mini muted">
          المقيّم: <b>{program.eliteName}</b> (بائع النخبة) · اليوم {day} من {program.totalDays}
        </div>
        <button type="button" className="btn" onClick={handleSave}>
          <Save size={16} /> حفظ تقييم نهاية اليوم {day} ({live.score}%)
        </button>
      </div>

      {savedBanner && (
        <div className="callout success" style={{ marginTop: 12, fontWeight: 800 }}>
          ✓ {savedBanner}
        </div>
      )}
    </div>
  )
}
