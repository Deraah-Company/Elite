import { AlertTriangle, CheckCircle2, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react'
import type { ScoreBreakdown } from '../data/types'

export function ReadinessGauge({
  score,
  compact = false,
}: {
  score: ScoreBreakdown
  compact?: boolean
}) {
  const tone = score.finalScore >= 80 ? 'pass' : score.finalScore >= 65 ? 'warn' : 'fail'
  const statusLabel =
    tone === 'pass'
      ? 'مؤهل للتخرّج (≥ 80%)'
      : tone === 'warn'
        ? `ينقصه ${score.gapToPass}% للوصول لحد النجاح`
        : `خطر عدم الاجتياز (ينقصه ${score.gapToPass}%)`

  if (compact) {
    return (
      <div style={{ marginTop: 4 }}>
        <div className="row between" style={{ marginBottom: 4 }}>
          <span style={{ fontSize: 12.5, fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            {tone === 'pass' ? (
              <CheckCircle2 size={15} color="#059669" />
            ) : tone === 'warn' ? (
              <AlertTriangle size={15} color="#d97706" />
            ) : (
              <ShieldAlert size={15} color="#d63a2f" />
            )}
            نسبة الاجتياز الحالية
          </span>
          <div className="row" style={{ gap: 6 }}>
            {score.followUpImpact !== 0 && (
              <span
                className={`chip ${score.followUpImpact > 0 ? 'g' : 'r'}`}
                style={{ fontSize: 11, padding: '1px 7px' }}
                title="تأثير سجل المتابعة على النتيجة النهائية"
              >
                المتابعة: <span className="num-ltr">{score.followUpImpact > 0 ? `+${score.followUpImpact}%` : `${score.followUpImpact}%`}</span>
              </span>
            )}
            <b
              style={{
                fontSize: 19,
                fontFamily: 'var(--display)',
                color: tone === 'pass' ? '#059669' : tone === 'warn' ? '#b45309' : '#c81e1e',
              }}
            >
              {score.finalScore}%
            </b>
          </div>
        </div>
        <div className="gauge-wrap" style={{ marginTop: 14 }}>
          <div className="gauge-track">
            <div className={`gauge-fill ${tone}`} style={{ width: `${score.finalScore}%` }} />
            <div className="gauge-threshold" title="حد النجاح المطلوب للتخرّج: 80%" />
          </div>
        </div>
        <div
          className="mini"
          style={{
            marginTop: 5,
            fontWeight: 800,
            color: tone === 'pass' ? '#065f46' : tone === 'warn' ? '#92400e' : '#991b1b',
          }}
        >
          {statusLabel}
        </div>
      </div>
    )
  }

  return (
    <div className="box" style={{ marginTop: 16, borderWidth: 2, borderColor: tone === 'pass' ? '#34d399' : tone === 'warn' ? '#fbbf24' : '#f87171' }}>
      <div className="row between" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="row" style={{ gap: 8 }}>
            <span className="h3" style={{ margin: 0 }}>مؤشر الاجتياز الحي (قبل إنهاء البرنامج)</span>
            <span className={`chip ${tone === 'pass' ? 'g' : tone === 'warn' ? 'y' : 'r'}`}>
              {statusLabel}
            </span>
          </div>
          <div className="muted mini" style={{ marginTop: 2 }}>
            يُحتسب لحظيًا من تقييمات النخبة اليومية + زيارة المشرف العلمية + إنجاز الخطة والفواتير + الاختبارات ± أثر سجل المتابعة
          </div>
        </div>
        <div style={{ textAlign: 'center', minWidth: 94 }}>
          <div
            style={{
              fontFamily: 'var(--display)',
              fontSize: 48,
              lineHeight: 1,
              color: tone === 'pass' ? '#059669' : tone === 'warn' ? '#b45309' : '#c81e1e',
            }}
          >
            {score.finalScore}%
          </div>
          <div className="mini muted" style={{ fontWeight: 800 }}>حد التخرّج 80%</div>
        </div>
      </div>

      <div className="gauge-wrap" style={{ marginTop: 22, marginBottom: 14 }}>
        <div className="gauge-track" style={{ height: 18 }}>
          <div className={`gauge-fill ${tone}`} style={{ width: `${score.finalScore}%` }} />
          <div className="gauge-threshold" />
        </div>
      </div>

      <div className="grid g4" style={{ gap: 10, marginTop: 14 }}>
        <div style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 14, padding: '10px 12px' }}>
          <div className="mini muted" style={{ fontWeight: 800 }}>تقييمات النخبة اليومية (35%)</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--magenta-d)' }}>
            {score.dailyAvg != null ? `${score.dailyAvg}%` : 'لم يُقيّم'}
          </div>
        </div>
        <div style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 14, padding: '10px 12px' }}>
          <div className="mini muted" style={{ fontWeight: 800 }}>زيارة المشرف العلمية (25%)</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--teal)' }}>
            {score.supervisorAvg != null ? `${score.supervisorAvg}%` : 'بانتظار الزيارة'}
          </div>
        </div>
        <div style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 14, padding: '10px 12px' }}>
          <div className="mini muted" style={{ fontWeight: 800 }}>الخطة والفواتير (20%)</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#1d4ed8' }}>{score.planAndInvoicesPct}%</div>
        </div>
        <div style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 14, padding: '10px 12px' }}>
          <div className="mini muted" style={{ fontWeight: 800 }}>أثر سجل المتابعة المباشر</div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 900,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              color: score.followUpImpact > 0 ? '#059669' : score.followUpImpact < 0 ? '#c81e1e' : '#475569',
            }}
          >
            {score.followUpImpact > 0 ? (
              <>
                <TrendingUp size={19} /> <span className="num-ltr">+{score.followUpImpact}%</span>
              </>
            ) : score.followUpImpact < 0 ? (
              <>
                <TrendingDown size={19} /> <span className="num-ltr">{score.followUpImpact}%</span>
              </>
            ) : (
              '0% (محايد)'
            )}
          </div>
        </div>
      </div>

      {score.missingReasons.length > 0 && (
        <div className={`callout ${tone === 'fail' ? 'danger' : ''}`} style={{ marginTop: 14 }}>
          <div style={{ fontWeight: 900, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertTriangle size={16} /> تنبيه شفاف قبل إنهاء البرنامج — أسباب مؤثرة على التخرّج:
          </div>
          <ul style={{ margin: '4px 0 0', paddingInlineStart: 20 }}>
            {score.missingReasons.map((r, i) => (
              <li key={i} style={{ fontSize: 13.5, fontWeight: 700 }}>{r}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
