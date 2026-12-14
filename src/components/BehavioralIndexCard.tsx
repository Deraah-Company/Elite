import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  HeartHandshake,
  Sliders,
  TrendingUp,
} from 'lucide-react'
import { DEFAULT_BEHAVIORAL_ALERT_CONFIG } from '../data/curriculum15'
import type {
  BehavioralAlertConfig,
  BehavioralMetrics,
  OnboardingProgram15,
  UserRoleView,
} from '../data/types'

interface Props {
  program: OnboardingProgram15
  behavioral: BehavioralMetrics
  roleView: UserRoleView
  onUpdateAlertConfig: (cfg: BehavioralAlertConfig) => void
  onResolveBehavioralDayNote: (day: number, isAdditional: boolean, followUpNote: string) => void
}

export function BehavioralIndexCard({
  program,
  behavioral,
  roleView,
  onUpdateAlertConfig,
  onResolveBehavioralDayNote,
}: Props) {
  const [showConfig, setShowConfig] = useState(false)
  const [resolvingKey, setResolvingKey] = useState<string | null>(null)
  const [resolveNote, setResolveNote] = useState('')

  const cfg = program.behavioralAlertConfig || DEFAULT_BEHAVIORAL_ALERT_CONFIG
  const canEditConfig = roleView === 'all' || roleView === 'supervisor' || roleView === 'training'

  const avgColor =
    behavioral.periodAveragePct == null
      ? '#64748b'
      : behavioral.periodAveragePct >= 80
        ? '#059669'
        : behavioral.periodAveragePct >= 65
          ? '#d97706'
          : '#dc2626'

  // Simple SVG Trend Chart geometry
  const pts = behavioral.trendPoints
  const svgW = 540
  const svgH = 120
  const padX = 28
  const padY = 18
  const innerW = svgW - padX * 2
  const innerH = svgH - padY * 2

  const polyPoints = pts
    .map((pt, i) => {
      const x = pts.length === 1 ? svgW / 2 : padX + (i / (pts.length - 1)) * innerW
      const y = padY + innerH - (pt.scorePct / 100) * innerH
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div
      className="box"
      style={{
        marginTop: 12,
        borderWidth: 2,
        borderColor: behavioral.alerts.length > 0 ? '#f59e0b' : '#c4b5fd',
        background: '#fff',
      }}
    >
      {/* Header */}
      <div className="row between" style={{ marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 16.5, color: '#5b21b6', display: 'flex', alignItems: 'center', gap: 7 }}>
            <HeartHandshake size={20} color="#7c3aed" /> مؤشر السلوك المهني (محور مستقل عن المهام والاختبارات)
          </div>
          <div className="mini muted">
            يُحتسب متوسط الفترة من الأيام التي تم تقييمها فعليًا فقط ({behavioral.evaluatedDaysCount} يومًا) دون احتساب «لم تتح فرصة للملاحظة» كصفر، ولا يُعد شرط تخرج آلي.
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          {canEditConfig && (
            <button type="button" className="btn alt sm" style={{ fontSize: 12 }} onClick={() => setShowConfig((s) => !s)}>
              <Sliders size={14} /> ضوابط التنبيه المبكر
            </button>
          )}
          <span className="chip p">
            اليوم الحالي: <b>{behavioral.currentDayScorePct != null ? `${behavioral.currentDayScorePct}%` : 'لم يتم التقييم'}</b>
          </span>
          <span
            className={`chip ${behavioral.periodAveragePct == null ? '' : behavioral.periodAveragePct >= 80 ? 'g' : behavioral.periodAveragePct >= 65 ? 'y' : 'r'}`}
            style={{ fontSize: 13 }}
          >
            متوسط الفترة: <b>{behavioral.periodAveragePct != null ? `${behavioral.periodAveragePct}%` : 'لم يتم التقييم'}</b>
          </span>
        </div>
      </div>

      {/* Admin-Configurable Alert Thresholds Panel (Section 6) */}
      {showConfig && (
        <div className="callout" style={{ marginBottom: 12 }}>
          <div style={{ fontWeight: 900, marginBottom: 6 }}>ضوابط التنبيه المبكر للمشكلات السلوكية (قابلة للتعديل إداريًا):</div>
          <div className="row" style={{ gap: 14, flexWrap: 'wrap' }}>
            <label className="row mini" style={{ gap: 5, cursor: 'pointer', fontWeight: 800 }}>
              <input
                type="checkbox"
                checked={cfg.alertOnScore1}
                onChange={(e) => onUpdateAlertConfig({ ...cfg, alertOnScore1: e.target.checked })}
              />
              تنبيه عند درجة (1) في أي معيار
            </label>
            <label className="row mini" style={{ gap: 5, fontWeight: 800 }}>
              تكرار درجة ≤
              <input
                type="number"
                min={1}
                max={3}
                className="input sm"
                style={{ width: 52, padding: '2px 6px' }}
                value={cfg.consecutiveLowMaxScore}
                onChange={(e) =>
                  onUpdateAlertConfig({ ...cfg, consecutiveLowMaxScore: Math.max(1, Math.min(3, Number(e.target.value) || 2)) })
                }
              />
              خلال
              <input
                type="number"
                min={2}
                max={5}
                className="input sm"
                style={{ width: 52, padding: '2px 6px' }}
                value={cfg.consecutiveDaysThreshold}
                onChange={(e) =>
                  onUpdateAlertConfig({ ...cfg, consecutiveDaysThreshold: Math.max(2, Math.min(5, Number(e.target.value) || 2)) })
                }
              />
              أيام متتالية
            </label>
            <label className="row mini" style={{ gap: 5, cursor: 'pointer', fontWeight: 800 }}>
              <input
                type="checkbox"
                checked={cfg.alertOnUnresolvedNote}
                onChange={(e) => onUpdateAlertConfig({ ...cfg, alertOnUnresolvedNote: e.target.checked })}
              />
              تنبيه عند استمرار ملاحظة سلوكية دون معالجة
            </label>
          </div>
          <div className="mini muted" style={{ marginTop: 6 }}>
            * التنبيهات للتدخل التوجيهي المبكر فقط، ولا يترتب عليها أي إجراء عقابي أو قرار وظيفي تلقائي.
          </div>
        </div>
      )}

      {/* Main 2-Column Layout: SVG Trend Chart + Strengths / Improvement / Notes Counters */}
      <div className="grid g2" style={{ gap: 14, alignItems: 'center' }}>
        {/* SVG Trend Chart across 15 Days + Additional Week */}
        <div style={{ background: '#faf8ff', border: '1.5px solid #e9d5ff', borderRadius: 16, padding: '10px 12px' }}>
          <div className="row between mini" style={{ marginBottom: 4 }}>
            <b style={{ color: '#5b21b6', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <TrendingUp size={14} /> تطور السلوك المهني عبر الأيام
            </b>
            <span style={{ fontWeight: 900, color: avgColor }}>
              {behavioral.periodAveragePct != null ? `المتوسط: ${behavioral.periodAveragePct}%` : 'لم يتم التقييم بعد'}
            </span>
          </div>

          {pts.length > 0 ? (
            <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: 120, display: 'block', direction: 'ltr' }}>
              {[25, 50, 75, 100].map((v) => {
                const y = padY + innerH - (v / 100) * innerH
                return (
                  <g key={v}>
                    <line x1={padX} y1={y} x2={svgW - padX} y2={y} stroke="#e9d5ff" strokeDasharray="3 3" />
                    <text x={4} y={y + 3} fontSize="9" fill="#7c3aed">{v}%</text>
                  </g>
                )
              })}
              {pts.length > 1 && (
                <polyline fill="none" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polyPoints} />
              )}
              {pts.map((pt, i) => {
                const x = pts.length === 1 ? svgW / 2 : padX + (i / (pts.length - 1)) * innerW
                const y = padY + innerH - (pt.scorePct / 100) * innerH
                const dotColor = pt.scorePct >= 80 ? '#059669' : pt.scorePct >= 65 ? '#d97706' : '#dc2626'
                return (
                  <g key={`${pt.label}-${i}`}>
                    <circle cx={x} cy={y} r={5} fill={dotColor} stroke="#fff" strokeWidth="2">
                      <title>{`${pt.label}: ${pt.scorePct}%`}</title>
                    </circle>
                    <text x={x} y={svgH - 2} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">
                      {pt.label}
                    </text>
                  </g>
                )
              })}
            </svg>
          ) : (
            <div className="mini muted" style={{ textAlign: 'center', padding: '26px 8px' }}>
              لم يتم تسجيل تقييمات سلوكية بعد — سيظهر الرسم البياني تلقائيًا عند تقييم أول يوم.
            </div>
          )}
        </div>

        {/* Summary Counters + Highest & Improvement Criteria */}
        <div style={{ display: 'grid', gap: 8 }}>
          <div className="grid g2" style={{ gap: 8 }}>
            <div className="cert-cell">
              <span>ملاحظات سلوكية مفتوحة</span>
              <b style={{ color: behavioral.openNotesCount > 0 ? '#dc2626' : '#059669' }}>
                {behavioral.openNotesCount} ملاحظة
              </b>
            </div>
            <div className="cert-cell">
              <span>ملاحظات تمت معالجتها</span>
              <b style={{ color: '#059669' }}>{behavioral.resolvedNotesCount} ملاحظة ✓</b>
            </div>
          </div>

          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '8px 10px' }}>
            <div className="mini" style={{ fontWeight: 900, color: '#065f46', marginBottom: 4 }}>
              أعلى المعايير السلوكية تقييمًا:
            </div>
            {behavioral.highestCriteria.length > 0 ? (
              <div className="row" style={{ gap: 5 }}>
                {behavioral.highestCriteria.map((c) => (
                  <span key={c.id} className="chip g" style={{ fontSize: 11.5 }}>
                    {c.title} ({c.avg}/5)
                  </span>
                ))}
              </div>
            ) : (
              <span className="mini muted">تظهر بعد تقييم المعايير السلوكية.</span>
            )}
          </div>

          <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 12, padding: '8px 10px' }}>
            <div className="mini" style={{ fontWeight: 900, color: '#9a3412', marginBottom: 4 }}>
              المعايير التي تحتاج إلى تحسين:
            </div>
            {behavioral.improvementCriteria.length > 0 ? (
              <div className="row" style={{ gap: 5 }}>
                {behavioral.improvementCriteria.map((c) => (
                  <span key={c.id} className="chip y" style={{ fontSize: 11.5 }}>
                    {c.title} ({c.avg}/5)
                  </span>
                ))}
              </div>
            ) : (
              <span className="mini" style={{ color: '#065f46', fontWeight: 700 }}>
                <CheckCircle2 size={13} style={{ verticalAlign: 'middle' }} /> جميع المعايير المقيّمة بمستوى جيد أو متميز.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Early Warning Alerts Section (Section 6) */}
      {behavioral.alerts.length > 0 && (
        <div className="callout danger" style={{ marginTop: 12, background: '#fff7ed', borderColor: '#f59e0b', color: '#7c2d12' }}>
          <div style={{ fontWeight: 900, fontSize: 14.5, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <AlertTriangle size={17} color="#d97706" /> ملاحظة سلوكية تحتاج إلى متابعة ({behavioral.alerts.length})
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            {behavioral.alerts.map((al) => (
              <div
                key={al.id}
                style={{
                  background: '#fff',
                  border: '1px solid #fdba74',
                  borderRadius: 11,
                  padding: '8px 10px',
                }}
              >
                <div className="row between" style={{ gap: 8 }}>
                  <span className="mini" style={{ fontWeight: 800 }}>• {al.message}</span>
                  {al.kind === 'unresolved_note' && al.dayRef != null && (
                    <button
                      type="button"
                      className="btn alt sm"
                      style={{ fontSize: 11.5, padding: '3px 9px' }}
                      onClick={() => {
                        setResolvingKey(al.id)
                        setResolveNote('')
                      }}
                    >
                      توثيق التحسن وإغلاق الملاحظة ✓
                    </button>
                  )}
                </div>
                {resolvingKey === al.id && al.dayRef != null && (
                  <div className="row" style={{ gap: 6, marginTop: 8 }}>
                    <input
                      className="input sm"
                      style={{ flex: 1 }}
                      placeholder="وثّق مدى تحسن السلوك بعد الإجراء التصحيحي..."
                      value={resolveNote}
                      onChange={(e) => setResolveNote(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn mint sm"
                      onClick={() => {
                        onResolveBehavioralDayNote(
                          al.dayRef!,
                          !!al.isAdditional,
                          resolveNote.trim() || 'تم التحقق من تحسن السلوك وإغلاق الملاحظة مع حفظ السجل السابق.'
                        )
                        setResolvingKey(null)
                      }}
                    >
                      حفظ وإغلاق ✓
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
