import { useState } from 'react'
import { Check, ClipboardCheck, GraduationCap, Microscope, Save } from 'lucide-react'
import { computeSupervisorVisitScore } from '../data/scoring'
import { COMPETENCY_LEVELS, SUPERVISOR_SCIENTIFIC_DOMAINS } from '../data/templates'
import type { CompetencyLevel, OnboardingProgram, SavedSupervisorVisit } from '../data/types'

interface Props {
  program: OnboardingProgram
  onSaveVisit: (visit: SavedSupervisorVisit) => void
}

function emptyDomainsState() {
  const obj: SavedSupervisorVisit['domains'] = {}
  for (const d of SUPERVISOR_SCIENTIFIC_DOMAINS) {
    obj[d.id] = { level: 2, checkedEvidenceIds: [], finding: '' }
  }
  return obj
}

export function SupervisorScientificVisit({ program, onSaveVisit }: Props) {
  const [visitType, setVisitType] = useState<SavedSupervisorVisit['visitType']>(
    program.wasExtended ? 'extension_audit' : program.currentDay >= 5 ? 'final_audit' : 'mid_audit'
  )
  const [supervisorName, setSupervisorName] = useState(program.supervisorName)
  const [domains, setDomains] = useState<SavedSupervisorVisit['domains']>(emptyDomainsState)
  const [recommendation, setRecommendation] = useState<SavedSupervisorVisit['recommendation']>('needs_coaching')
  const [summary, setSummary] = useState('')
  const [actionPlan, setActionPlan] = useState('')
  const [savedMsg, setSavedMsg] = useState('')

  const live = computeSupervisorVisitScore(domains)

  function setLevel(domId: string, level: CompetencyLevel) {
    setDomains((prev) => ({
      ...prev,
      [domId]: { ...prev[domId], level },
    }))
    setSavedMsg('')
  }

  function toggleEvidence(domId: string, evId: string) {
    setDomains((prev) => {
      const cur = prev[domId].checkedEvidenceIds
      const next = cur.includes(evId) ? cur.filter((x) => x !== evId) : [...cur, evId]
      return {
        ...prev,
        [domId]: { ...prev[domId], checkedEvidenceIds: next },
      }
    })
    setSavedMsg('')
  }

  function setFinding(domId: string, finding: string) {
    setDomains((prev) => ({
      ...prev,
      [domId]: { ...prev[domId], finding },
    }))
  }

  function handleSave() {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const visit: SavedSupervisorVisit = {
      id: `SV-${Date.now().toString().slice(-5)}`,
      date: now,
      day: program.currentDay,
      supervisorName: supervisorName.trim() || program.supervisorName,
      visitType,
      domains,
      totalScore: live.totalScore,
      recommendation,
      summary: summary.trim() || `تقييم علمي ميداني للبائع الجديد بنتيجة ${live.totalScore}%.`,
      actionPlan: actionPlan.trim() || 'متابعة تنفيذ خطة التطوير المتفق عليها.',
      weaknesses: live.weaknesses,
      strengths: live.strengths,
    }
    onSaveVisit(visit)
    setSavedMsg(`تم اعتماد زيارة المشرف العلمية بدرجة ${live.totalScore}% وتحديث نسبة الاجتياز وسجل المتابعة!`)
  }

  const visitTypeLabels: Record<SavedSupervisorVisit['visitType'], string> = {
    mid_audit: 'زيارة تدقيق منتصف البرنامج (الأيام 2–4)',
    final_audit: 'زيارة الجاهزية والتخرّج الختامية (اليوم 5–6)',
    extension_audit: 'زيارة الاعتماد الحاسمة بعد التمديد (الأيام 7–9)',
  }

  return (
    <div>
      {/* Scientific Banner distinguishing Supervisor Rubric from Elite Mentor Daily Form */}
      <div className="sup-banner">
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div style={{ maxWidth: 740 }}>
            <div className="row" style={{ gap: 8, marginBottom: 6 }}>
              <span className="chip" style={{ background: '#14b8a6', color: '#042f2e' }}>
                <Microscope size={14} /> تقييم علمي مستقل — للمشرف فقط
              </span>
              <span className="chip" style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>
                منهجية Kirkpatrick L3 + معايير الإتقان BARS
              </span>
            </div>
            <div className="h3" style={{ color: '#fff', margin: '4px 0' }}>
              بطاقة زيارة المشرف العلمية لتقييم البائع الجديد: {program.newName}
            </div>
            <div className="mini" style={{ opacity: .88 }}>
              هذا النموذج <b>مختلف كليًا عن نموذج بائع النخبة اليومي</b>: يقيّم البائع الجديد موضوعيًا وعلميًا عبر 5 محاور موزونة (المعرفة المنتجة، نقل مهارة البيع مع عميل حي، الدقة التشغيلية، الامتثال السلوكي، ومؤشر الاستقلالية) مع أدلة مشاهدة ميدانية.
            </div>
          </div>
          <div
            style={{
              background: 'rgba(255,255,255,.1)',
              border: '2px solid #2dd4bf',
              borderRadius: 18,
              padding: '12px 18px',
              textAlign: 'center',
              minWidth: 132,
            }}
          >
            <div className="mini" style={{ opacity: .85 }}>الدرجة العلمية الموزونة</div>
            <div style={{ fontFamily: 'var(--display)', fontSize: 42, lineHeight: 1, color: '#5eead4' }}>
              {live.totalScore}%
            </div>
            <div className="mini" style={{ opacity: .85 }}>وزنها 25% من التخرّج</div>
          </div>
        </div>
      </div>

      {/* Visit Metadata */}
      <div className="box" style={{ marginBottom: 16 }}>
        <div className="grid g2">
          <div>
            <label className="f">اسم المشرف الزائر</label>
            <input className="input" value={supervisorName} onChange={(e) => setSupervisorName(e.target.value)} />
          </div>
          <div>
            <label className="f">نوع الزيارة العلمية</label>
            <select
              className="input"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value as SavedSupervisorVisit['visitType'])}
            >
              <option value="mid_audit">{visitTypeLabels.mid_audit}</option>
              <option value="final_audit">{visitTypeLabels.final_audit}</option>
              <option value="extension_audit">{visitTypeLabels.extension_audit}</option>
            </select>
          </div>
        </div>
      </div>

      {/* 5 Weighted Scientific Competency Domains */}
      {SUPERVISOR_SCIENTIFIC_DOMAINS.map((dom) => {
        const st = domains[dom.id]
        const domScore = live.domainScores.find((x) => x.title === dom.title)?.pct ?? 0
        return (
          <div key={dom.id} className="sup-domain">
            <div className="row between">
              <div>
                <div className="chip b" style={{ marginBottom: 4 }}>{dom.frameworkRef}</div>
                <div style={{ fontWeight: 900, fontSize: 16.5 }}>{dom.title}</div>
                <div className="mini muted">{dom.description}</div>
              </div>
              <div style={{ textAlign: 'center', minWidth: 74 }}>
                <b
                  style={{
                    fontSize: 24,
                    fontFamily: 'var(--display)',
                    color: domScore >= 75 ? '#059669' : domScore >= 50 ? '#b45309' : '#c81e1e',
                  }}
                >
                  {domScore}%
                </b>
              </div>
            </div>

            <div className="mini" style={{ fontWeight: 900, marginTop: 10 }}>
              أولًا — مستوى الإتقان العلمي المرصود (70% من وزن المحور):
            </div>
            <div className="level-grid">
              {COMPETENCY_LEVELS.map((lvl) => {
                const on = st.level === lvl.level
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    className={`level-btn ${on ? 'on' : ''}`}
                    style={on ? { background: lvl.color } : undefined}
                    onClick={() => setLevel(dom.id, lvl.level)}
                  >
                    <b>{lvl.label} ({lvl.pct}%)</b>
                    <small>{lvl.desc}</small>
                  </button>
                )
              })}
            </div>

            <div className="mini" style={{ fontWeight: 900, marginTop: 6 }}>
              ثانيًا — أدلة التحقق الميدانية المشاهَدة (30% من وزن المحور):
            </div>
            <div>
              {dom.evidenceChecks.map((ev) => {
                const checked = st.checkedEvidenceIds.includes(ev.id)
                return (
                  <button
                    key={ev.id}
                    type="button"
                    className={`behavior-opt ${checked ? 'checked' : ''}`}
                    style={{ padding: '8px 12px', marginTop: 6, fontSize: 13.5 }}
                    onClick={() => toggleEvidence(dom.id, ev.id)}
                  >
                    <span className="behavior-box" style={{ width: 21, height: 21 }}>
                      {checked ? <Check size={13} strokeWidth={3} /> : ''}
                    </span>
                    <span>{ev.text}</span>
                  </button>
                )
              })}
            </div>

            <input
              className="input sm"
              style={{ marginTop: 10 }}
              placeholder="ملاحظة المشرف الميدانية على هذا المحور (اختياري)..."
              value={st.finding}
              onChange={(e) => setFinding(dom.id, e.target.value)}
            />
          </div>
        )
      })}

      {/* Final Scientific Recommendation */}
      <div className="box" style={{ marginBottom: 18 }}>
        <div className="h3" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <GraduationCap size={22} color="var(--teal)" /> قرار المشرف العلمي وخطة التطوير
        </div>
        <div className="grid g3" style={{ gap: 10, marginTop: 10 }}>
          {[
            { id: 'ready', label: 'جاهز للاستقلال والتخرّج ✓', desc: 'الأداء الميداني مطابق للمعايير' },
            { id: 'needs_coaching', label: 'يحتاج متابعة مكثفة ⚠️', desc: 'يوجد فجوات يمكن إغلاقها قبل اليوم 6' },
            { id: 'recommend_extension', label: 'يوصى بالتمديد 3 أيام 🚨', desc: 'فجوة مهارية تتطلب خطة علاجية إضافية' },
          ].map((rec) => (
            <button
              key={rec.id}
              type="button"
              className={`behavior-opt ${recommendation === rec.id ? 'checked' : ''}`}
              style={{ marginTop: 0, flexDirection: 'column', gap: 3 }}
              onClick={() => setRecommendation(rec.id as SavedSupervisorVisit['recommendation'])}
            >
              <div style={{ fontWeight: 900 }}>{rec.label}</div>
              <div className="mini muted">{rec.desc}</div>
            </button>
          ))}
        </div>

        <div className="grid g2" style={{ marginTop: 10 }}>
          <div>
            <label className="f">الخلاصة العلمية للزيارة</label>
            <textarea
              className="input"
              rows={2}
              placeholder="تلخيص موضوعي لمستوى البائع الجديد أثناء الزيارة..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>
          <div>
            <label className="f">خطة العمل الإجرائية (نقطتا تطوير محددتان)</label>
            <textarea
              className="input"
              rows={2}
              placeholder="إجراء محدد + مسؤول التنفيذ + موعد المراجعة..."
              value={actionPlan}
              onChange={(e) => setActionPlan(e.target.value)}
            />
          </div>
        </div>

        <div className="row between" style={{ marginTop: 14 }}>
          <div className="mini muted">
            سيُضاف سجل الزيارة تلقائيًا إلى <b>سجل المتابعة</b> ويُحدَّث <b>مؤشر الاجتياز الحي</b>.
          </div>
          <button type="button" className="btn teal" onClick={handleSave}>
            <Save size={16} /> اعتماد وحفظ الزيارة العلمية ({live.totalScore}%)
          </button>
        </div>

        {savedMsg && (
          <div className="callout success" style={{ marginTop: 12, fontWeight: 800 }}>
            ✓ {savedMsg}
          </div>
        )}
      </div>

      {/* Previous Scientific Visits History */}
      {program.supervisorVisits.length > 0 && (
        <div className="box">
          <div className="h3" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ClipboardCheck size={20} color="var(--teal)" /> سجل زيارات المشرف العلمية السابقة ({program.supervisorVisits.length})
          </div>
          {program.supervisorVisits.map((v) => {
            const scores = computeSupervisorVisitScore(v.domains).domainScores
            return (
              <div
                key={v.id}
                style={{
                  background: '#fff',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: 16,
                  padding: 14,
                  marginTop: 10,
                }}
              >
                <div className="row between">
                  <div>
                    <span className="chip b">{visitTypeLabels[v.visitType]}</span>
                    <span className="mini muted" style={{ marginInlineStart: 8 }}>
                      {v.date} · اليوم {v.day} · المشرف: <b>{v.supervisorName}</b>
                    </span>
                  </div>
                  <span className={`chip ${v.totalScore >= 80 ? 'g' : v.totalScore >= 65 ? 'y' : 'r'}`} style={{ fontSize: 14 }}>
                    النتيجة العلمية: {v.totalScore}%
                  </span>
                </div>
                <div className="grid g3" style={{ gap: 8, marginTop: 10 }}>
                  {scores.map((ds, idx) => (
                    <div key={idx} style={{ background: '#f8fafc', borderRadius: 10, padding: '7px 10px', border: '1px solid #e2e8f0' }}>
                      <div className="mini muted" style={{ fontWeight: 800 }}>{ds.title.replace(/^\d+\.\s*/, '')}</div>
                      <div className="row between" style={{ marginTop: 2 }}>
                        <b>{ds.pct}%</b>
                        <span className="mini muted">{ds.levelLabel}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mini" style={{ marginTop: 8 }}>
                  <b>الخلاصة:</b> {v.summary}
                  <br />
                  <b>خطة العمل:</b> {v.actionPlan}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
