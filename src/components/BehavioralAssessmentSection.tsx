import { AlertTriangle, HeartHandshake, PlusCircle } from 'lucide-react'
import { BEHAVIORAL_CRITERIA_8, BEHAVIORAL_SCALE_META } from '../data/curriculum15'
import { computeDailyBehavioralScore } from '../data/scoring'
import type { BehavioralAssessmentEntry, BehavioralCriterionId, BehavioralRating } from '../data/types'

interface Props {
  value: BehavioralAssessmentEntry
  onChange: (next: BehavioralAssessmentEntry) => void
  validationError?: string
  onLogBehavioralGap?: (criterionTitle: string, description: string, correctiveAction: string) => void
}

export function validateBehavioralEntry(entry: BehavioralAssessmentEntry): string | null {
  const calc = computeDailyBehavioralScore(entry.ratings)
  if (calc.lowCriteriaIds.length > 0) {
    if (!entry.observedSituation.trim() || !entry.correctiveAction.trim()) {
      const names = calc.lowCriteriaIds
        .map((id) => BEHAVIORAL_CRITERIA_8.find((c) => c.id === id)?.title.replace(/^\d+\.\s*/, ''))
        .filter(Boolean)
        .join('، ')
      return `عند تقييم أي معيار سلوكي بدرجة (1 أو 2) [${names}]، يجب إلزاميًا توثيق «وصف الموقف أو السلوك الذي تمت ملاحظته» و«التوجيه أو الإجراء التصحيحي الذي قدمه بائع النخبة».`
    }
  }
  return null
}

export function BehavioralAssessmentSection({
  value,
  onChange,
  validationError,
  onLogBehavioralGap,
}: Props) {
  const calc = computeDailyBehavioralScore(value.ratings)
  const needsMandatoryNote = calc.lowCriteriaIds.length > 0

  function setRating(id: BehavioralCriterionId, rating: BehavioralRating) {
    const nextRatings = { ...value.ratings, [id]: rating }
    const nextCalc = computeDailyBehavioralScore(nextRatings)
    onChange({
      ...value,
      ratings: nextRatings,
      dailyScorePct: nextCalc.scorePct,
      resolutionStatus:
        nextCalc.lowCriteriaIds.length > 0 && value.resolutionStatus === 'none'
          ? 'open'
          : value.resolutionStatus,
    })
  }

  function patch(partial: Partial<BehavioralAssessmentEntry>) {
    onChange({ ...value, ...partial })
  }

  const scoreColor =
    calc.scorePct == null
      ? '#64748b'
      : calc.scorePct >= 80
        ? '#059669'
        : calc.scorePct >= 65
          ? '#d97706'
          : '#dc2626'

  return (
    <div
      className="behavior-q"
      style={{
        borderWidth: 2,
        borderColor: needsMandatoryNote ? '#f59e0b' : '#7c3aed',
        background: '#faf8ff',
      }}
    >
      {/* Header */}
      <div className="row between" style={{ marginBottom: 10, alignItems: 'flex-start' }}>
        <div>
          <span className="chip p" style={{ marginBottom: 4 }}>
            <HeartHandshake size={13} /> Behavioral &amp; Professional Assessment
          </span>
          <div style={{ fontWeight: 900, fontSize: 16.5, color: 'var(--plum)' }}>
            التقييم السلوكي والمهني (محور مستقل)
          </div>
          <div className="mini muted" style={{ marginTop: 2 }}>
            يعتمد التقييم على <b>سلوكيات مهنية فعلية وقابلة للملاحظة</b> وليس الانطباعات الشخصية العامة. اختيار «لم تتح فرصة للملاحظة» يُستبعد من الحساب ولا يُحتسب صفرًا.
          </div>
        </div>
        <div
          style={{
            background: '#fff',
            border: `2px solid ${scoreColor}`,
            borderRadius: 14,
            padding: '7px 14px',
            textAlign: 'center',
            minWidth: 132,
          }}
        >
          <div className="mini muted" style={{ fontWeight: 800 }}>النتيجة السلوكية لليوم</div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 28, lineHeight: 1.1, color: scoreColor }}>
            {calc.scorePct !== null ? `${calc.scorePct}%` : 'لم يتم التقييم'}
          </div>
          <div className="mini muted" style={{ fontSize: 11 }}>
            {calc.ratedCount > 0 ? `${calc.achievedSum}/${calc.maxPossible} (${calc.ratedCount} من 8 معايير)` : 'اختر الدرجات الملاحَظة'}
          </div>
        </div>
      </div>

      {/* 8 Behavioral Criteria with 1–5 red-to-green scale + Not Observed */}
      <div style={{ display: 'grid', gap: 9 }}>
        {BEHAVIORAL_CRITERIA_8.map((c) => {
          const cur = value.ratings[c.id] ?? 'not_observed'
          const isLow = cur === 1 || cur === 2
          return (
            <div
              key={c.id}
              style={{
                background: '#fff',
                border: `1.5px solid ${isLow ? '#fca5a5' : 'var(--line)'}`,
                borderRadius: 14,
                padding: '10px 12px',
              }}
            >
              <div style={{ fontWeight: 900, fontSize: 14 }}>{c.title}</div>
              <div className="mini muted" style={{ marginBottom: 8 }}>{c.description}</div>
              <div className="row" style={{ gap: 5 }}>
                {BEHAVIORAL_SCALE_META.map((m) => {
                  const on = cur === m.value
                  return (
                    <button
                      key={String(m.value)}
                      type="button"
                      className="btn alt sm"
                      style={{
                        padding: '4px 9px',
                        fontSize: 12,
                        boxShadow: on ? '0 2px 0 var(--ink)' : 'none',
                        borderColor: on ? m.color : 'var(--line)',
                        background: on ? m.color : m.bg,
                        color: on ? '#fff' : m.color,
                      }}
                      onClick={() => setRating(c.id, m.value)}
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

      {/* Mandatory Warning when any criterion is 1 or 2 */}
      {needsMandatoryNote && (
        <div className="callout danger" style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertTriangle size={16} /> توثيق إلزامي بسبب وجود تقييم (1 أو 2):
          </div>
          <div className="mini" style={{ marginTop: 2 }}>
            يرجى توثيق السلوك الفعلي الذي تمت ملاحظته والإجراء التصحيحي المطلوب أدناه قبل حفظ النموذج.
          </div>
        </div>
      )}

      {validationError && (
        <div className="callout danger" style={{ marginTop: 10, fontWeight: 800 }}>
          ✗ {validationError}
        </div>
      )}

      {/* 6 Behavioral Documentation Fields (Section 4) */}
      <div style={{ marginTop: 12, background: '#fff', border: '1.5px solid var(--line)', borderRadius: 14, padding: 12 }}>
        <div className="row between" style={{ marginBottom: 8 }}>
          <b style={{ fontSize: 14.5 }}>توثيق الملاحظات السلوكية والمهنية</b>
          {(needsMandatoryNote || value.observedSituation.trim() || value.needsImprovementBehaviors.trim()) && (
            <label className="row mini" style={{ gap: 6, fontWeight: 800 }}>
              حالة الملاحظة السلوكية:
              <select
                className="input sm"
                style={{ width: 145, padding: '3px 8px' }}
                value={value.resolutionStatus === 'none' ? 'open' : value.resolutionStatus}
                onChange={(e) => patch({ resolutionStatus: e.target.value as 'open' | 'resolved' })}
              >
                <option value="open">مفتوحة – قيد المتابعة</option>
                <option value="resolved">تمت معالجتها ✓</option>
              </select>
            </label>
          )}
        </div>

        <div className="grid g2" style={{ gap: 10 }}>
          <div>
            <label className="f" style={{ marginTop: 0 }}>أبرز السلوكيات الإيجابية التي أظهرها البائع اليوم</label>
            <textarea
              className="input sm"
              rows={2}
              placeholder="مثال: استقبل العملاء بابتسامة وتعاون مع زميله في ترتيب القسم..."
              value={value.positiveBehaviors}
              onChange={(e) => patch({ positiveBehaviors: e.target.value })}
            />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>السلوكيات التي تحتاج إلى تحسين</label>
            <textarea
              className="input sm"
              rows={2}
              placeholder="سلوك محدد وقابل للملاحظة يحتاج إلى تطوير..."
              value={value.needsImprovementBehaviors}
              onChange={(e) => patch({ needsImprovementBehaviors: e.target.value })}
            />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0, color: needsMandatoryNote ? '#b91c1c' : undefined }}>
              وصف الموقف أو السلوك الذي تمت ملاحظته {needsMandatoryNote ? '*' : ''}
            </label>
            <textarea
              className="input sm"
              rows={2}
              style={needsMandatoryNote && !value.observedSituation.trim() ? { borderColor: '#dc2626' } : undefined}
              placeholder="وصف واقعي للموقف السلوكي دون أحكام شخصية عامة..."
              value={value.observedSituation}
              onChange={(e) => patch({ observedSituation: e.target.value })}
            />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0, color: needsMandatoryNote ? '#b91c1c' : undefined }}>
              التوجيه أو الإجراء التصحيحي الذي قدمه بائع النخبة {needsMandatoryNote ? '*' : ''}
            </label>
            <textarea
              className="input sm"
              rows={2}
              style={needsMandatoryNote && !value.correctiveAction.trim() ? { borderColor: '#dc2626' } : undefined}
              placeholder="ما التوجيه المباشر أو الخطوة التصحيحية المتفق عليها مع البائع؟"
              value={value.correctiveAction}
              onChange={(e) => patch({ correctiveAction: e.target.value })}
            />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>السلوك المتوقع من البائع خلال الأيام التالية</label>
            <textarea
              className="input sm"
              rows={2}
              placeholder="السلوك البديل المطلوب ملاحظته في الأيام القادمة..."
              value={value.expectedBehavior}
              onChange={(e) => patch({ expectedBehavior: e.target.value })}
            />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>ملاحظات إضافية</label>
            <textarea
              className="input sm"
              rows={2}
              placeholder="أي ملاحظات إضافية حول التفاعل المهني..."
              value={value.additionalNotes}
              onChange={(e) => patch({ additionalNotes: e.target.value })}
            />
          </div>
        </div>

        {onLogBehavioralGap && (needsMandatoryNote || value.needsImprovementBehaviors.trim()) && (
          <div style={{ marginTop: 10 }}>
            <button
              type="button"
              className="btn alt sm"
              onClick={() => {
                const firstLowId = calc.lowCriteriaIds[0]
                const title =
                  BEHAVIORAL_CRITERIA_8.find((c) => c.id === firstLowId)?.title.replace(/^\d+\.\s*/, '') ||
                  'السلوك المهني'
                onLogBehavioralGap(
                  title,
                  value.observedSituation.trim() || value.needsImprovementBehaviors.trim(),
                  value.correctiveAction.trim() || 'توجيه ومتابعة سلوكية يومية'
                )
              }}
            >
              <PlusCircle size={14} /> إدراج كفجوة سلوكية في خطة معالجة الفجوات (اليوم 14 / الأسبوع الإضافي)
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
