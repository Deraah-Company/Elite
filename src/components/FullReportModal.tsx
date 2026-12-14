import { AlertTriangle, CheckCircle2, FileText, Printer, X } from 'lucide-react'
import { computeProgramScore, computeSupervisorVisitScore } from '../data/scoring'
import { DAY_TITLES } from '../data/templates'
import type { OnboardingProgram } from '../data/types'
import { ReadinessGauge } from './ReadinessGauge'

export function FullReportModal({
  program,
  onClose,
}: {
  program: OnboardingProgram
  onClose: () => void
}) {
  const score = computeProgramScore(program)
  const days = Array.from({ length: program.totalDays }, (_, i) => i + 1)
  const sortedLogs = [...program.followUpLog].sort((a, b) => a.date.localeCompare(b.date))
  const incidents = sortedLogs.filter((l) => l.severity === 'critical' || l.scoreImpact < 0)

  const statusText: Record<OnboardingProgram['status'], string> = {
    active: 'جارٍ',
    extended: 'تمديد 3 أيام علاجية',
    passed: 'تخرّج بنجاح',
    failed: 'لم يجتز',
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box wide" onClick={(e) => e.stopPropagation()}>
        <div className="row between noprint" style={{ marginBottom: 12 }}>
          <div className="row" style={{ gap: 8 }}>
            <FileText size={22} color="var(--magenta)" />
            <span className="h3" style={{ margin: 0 }}>التقرير الشامل لأداء البائع الجديد</span>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn gold sm" onClick={() => window.print()}>
              <Printer size={15} /> طباعة / حفظ PDF
            </button>
            <button className="btn alt sm" onClick={onClose}>
              <X size={15} /> إغلاق
            </button>
          </div>
        </div>

        {/* Report Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #3b0d2a, #641345)',
            color: '#fff',
            borderRadius: 18,
            padding: '18px 20px',
            marginBottom: 14,
          }}
        >
          <div className="row between" style={{ alignItems: 'flex-start' }}>
            <div>
              <div className="chip y" style={{ marginBottom: 6 }}>أكاديمية درعه · تقرير برنامج التعيين الجديد</div>
              <div style={{ fontFamily: 'var(--display)', fontSize: 34, lineHeight: 1.1 }}>{program.newName}</div>
              <div className="mini" style={{ opacity: .9, marginTop: 4 }}>
                الرقم الوظيفي: <b>{program.newEmpNo}</b> · الإقليم: <b>{program.regionName}</b> · فرعه الأصلي: <b>{program.homeShowroom}</b>
              </div>
              <div className="mini" style={{ opacity: .9 }}>
                بائع النخبة المدرب: <b>{program.eliteName}</b> ({program.showroomName}) · المشرف: <b>{program.supervisorName}</b>
              </div>
            </div>
            <div style={{ textAlign: 'center', background: 'rgba(255,255,255,.12)', padding: '10px 16px', borderRadius: 14 }}>
              <div className="mini">الحالة: <b>{statusText[program.status]}</b></div>
              <div style={{ fontFamily: 'var(--display)', fontSize: 40, color: score.finalScore >= 80 ? '#6ee7b7' : '#fde047' }}>
                {score.finalScore}%
              </div>
              <div className="mini">اليوم {program.currentDay} من {program.totalDays}</div>
            </div>
          </div>
        </div>

        <ReadinessGauge score={score} />

        {/* Weaknesses & Incidents Summary */}
        <div className="grid g2" style={{ marginTop: 14 }}>
          <div className="outside-issues">
            <div className="outside-issues-title" style={{ fontSize: 14 }}>
              <AlertTriangle size={16} /> الملاحظات ونقاط الضعف المرصودة ({score.outsideWarnings.length})
            </div>
            {score.outsideWarnings.length > 0 ? (
              <ul style={{ margin: '6px 0 0', paddingInlineStart: 18, fontSize: 13.5, fontWeight: 700, color: '#7f1d1d' }}>
                {score.outsideWarnings.map((w, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>{w.label}</li>
                ))}
              </ul>
            ) : (
              <div className="mini" style={{ color: '#065f46', fontWeight: 800 }}>لا توجد ملاحظات سلبية مرصودة حتى الآن.</div>
            )}
          </div>

          <div className="outside-issues clean">
            <div className="outside-issues-title" style={{ fontSize: 14 }}>
              <CheckCircle2 size={16} /> نقاط القوة والإيجابيات ({score.strengths.length})
            </div>
            {score.strengths.length > 0 ? (
              <ul style={{ margin: '6px 0 0', paddingInlineStart: 18, fontSize: 13.5, fontWeight: 700, color: '#065f46' }}>
                {score.strengths.map((s, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>{s}</li>
                ))}
              </ul>
            ) : (
              <div className="mini muted">تُبنى تلقائيًا من التقييمات اليومية وزيارة المشرف والإشادات.</div>
            )}
          </div>
        </div>

        {/* Specific Discipline / Incident Highlights (e.g., came late, phone, etc.) */}
        {incidents.length > 0 && (
          <div className="box" style={{ background: '#fff', marginTop: 14, borderColor: '#f5b8b1' }}>
            <div style={{ fontWeight: 900, fontSize: 15.5, color: '#991b1b', marginBottom: 8 }}>
              وقائع الانضباط والمخالفات المؤثرة على النتيجة ({incidents.length})
            </div>
            {incidents.map((inc) => (
              <div key={inc.id} style={{ padding: '8px 0', borderBottom: '1px dashed var(--line)' }}>
                <div className="row between">
                  <b>{inc.title} (اليوم {inc.day} · {inc.date})</b>
                  <span className="impact-badge neg">{inc.scoreImpact}%</span>
                </div>
                <div className="mini muted">{inc.details}</div>
              </div>
            ))}
          </div>
        )}

        {/* Day-by-Day Score Breakdown */}
        <div className="box" style={{ background: '#fff', marginTop: 14 }}>
          <div style={{ fontWeight: 900, fontSize: 15.5, marginBottom: 8 }}>
            ملخص التقييم اليومي المنفرد (أيام 1–{program.totalDays})
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            {days.map((d) => {
              const ev = program.dailyEvaluations[d]
              return (
                <div
                  key={d}
                  className="row between"
                  style={{
                    padding: '8px 12px',
                    borderRadius: 12,
                    background: d > 6 ? '#fffbeb' : '#fdf9f4',
                    border: '1px solid var(--line)',
                  }}
                >
                  <div>
                    <b>{d > 6 ? `تمديد · اليوم ${d}` : `اليوم ${d}`}:</b> {DAY_TITLES[d]}
                    {ev?.note && <div className="mini muted">{ev.note}</div>}
                  </div>
                  <span className={`chip ${!ev ? '' : ev.score >= 80 ? 'g' : ev.score >= 65 ? 'y' : 'r'}`}>
                    {ev ? `${ev.score}%` : 'لم يُقيّم بعد'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Scientific Supervisor Visits */}
        {program.supervisorVisits.length > 0 && (
          <div className="box" style={{ background: '#f8fafc', marginTop: 14, borderColor: '#94a3b8' }}>
            <div style={{ fontWeight: 900, fontSize: 15.5, color: 'var(--teal)', marginBottom: 8 }}>
              نتائج زيارة المشرف العلمية ({program.supervisorVisits.length})
            </div>
            {program.supervisorVisits.map((v) => {
              const doms = computeSupervisorVisitScore(v.domains).domainScores
              return (
                <div key={v.id} style={{ marginBottom: 10 }}>
                  <div className="row between">
                    <b>المشرف: {v.supervisorName} · {v.date} (اليوم {v.day})</b>
                    <span className={`chip ${v.totalScore >= 80 ? 'g' : v.totalScore >= 65 ? 'y' : 'r'}`}>
                      {v.totalScore}%
                    </span>
                  </div>
                  <div className="row" style={{ gap: 6, marginTop: 6 }}>
                    {doms.map((dm, idx) => (
                      <span key={idx} className="chip b" style={{ fontSize: 11.5 }}>
                        {dm.title.replace(/^\d+\.\s*/, '')}: {dm.pct}%
                      </span>
                    ))}
                  </div>
                  <div className="mini" style={{ marginTop: 4 }}>{v.summary}</div>
                </div>
              )
            })}
          </div>
        )}

        {/* Full Chronological Follow-up Timeline */}
        <div className="box" style={{ background: '#fff', marginTop: 14 }}>
          <div style={{ fontWeight: 900, fontSize: 15.5, marginBottom: 8 }}>
            التسلسل الزمني الكامل لسجل المتابعة ({sortedLogs.length} قيد)
          </div>
          {sortedLogs.map((l) => (
            <div key={l.id} className="row between" style={{ padding: '7px 0', borderBottom: '1px dashed var(--line)', fontSize: 13.5 }}>
              <div>
                <span className="muted mini">{l.date} (يوم {l.day})</span> — <b>{l.title}</b>: {l.summary}
              </div>
              {l.scoreImpact !== 0 && (
                <span className={`impact-badge ${l.scoreImpact < 0 ? 'neg' : 'pos'}`} style={{ fontSize: 12 }}>
                  {l.scoreImpact > 0 ? `+${l.scoreImpact}%` : `${l.scoreImpact}%`}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
