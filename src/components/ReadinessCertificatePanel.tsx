import { Award, BadgeCheck, Building2, CheckCircle2, Printer, ShieldCheck, Sparkles } from 'lucide-react'
import { MENTOR_INCENTIVE_SAR } from '../data/curriculum15'
import { INCENTIVE_STATUS_META } from '../data/scoring'
import type { OnboardingProgram15, SeparatedMetrics, UserRoleView } from '../data/types'

interface Props {
  program: OnboardingProgram15
  metrics: SeparatedMetrics
  roleView: UserRoleView
  onUpdateRecommendations: (text: string) => void
  onToggleIncentiveApproval: (approved: boolean) => void
  onOpenReport: () => void
}

export function ReadinessCertificatePanel({
  program,
  metrics,
  roleView,
  onUpdateRecommendations,
  onToggleIncentiveApproval,
  onOpenReport,
}: Props) {
  if (!metrics.isReadyForSales) return null

  const actualDurationDays = program.additionalWeek
    ? 15 + program.additionalWeek.totalDays
    : 15

  const resolvedGaps = program.gaps.filter((g) => g.status === 'resolved')
  const incMeta = INCENTIVE_STATUS_META[metrics.incentiveStatus]
  const canApproveIncentive = roleView === 'all' || roleView === 'training' || roleView === 'supervisor'

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Hero Readiness Banner */}
      <div
        className="box"
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #047857 60%, #0f766e 100%)',
          color: '#fff',
          borderColor: '#34d399',
          borderWidth: 3,
        }}
      >
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div>
            <span className="chip" style={{ background: '#ffd66b', color: '#1d1420', fontSize: 13 }}>
              <BadgeCheck size={15} /> اعتماد الجاهزية والتخرّج — أكاديمية درعه 2027
            </span>
            <div style={{ fontFamily: 'var(--display)', fontSize: 44, lineHeight: 1.1, marginTop: 8 }}>
              جاهز للبيع ✓
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, marginTop: 4 }}>
              {program.newName} · الرقم الوظيفي: {program.newEmpNo}
            </div>
            <div className="mini" style={{ opacity: .9, marginTop: 4 }}>
              اجتاز الاختبار النظري (قسم التدريب والتطوير) والاختبار العملي (مشرف المبيعات) بنسبة 80% فأكثر لكل منهما بصورة مستقلة.
            </div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,.14)', borderRadius: 16, padding: '12px 18px' }}>
            <div className="mini">تاريخ اعتماد الجاهزية</div>
            <b style={{ fontSize: 17 }}>{program.certifiedAt || new Date().toISOString().slice(0, 10)}</b>
            <div className="mini" style={{ marginTop: 4 }}>مدة التأهيل الفعلية: <b>{actualDurationDays} يومًا</b></div>
          </div>
        </div>
      </div>

      {/* All 12 Required Certification Fields */}
      <div className="box" style={{ background: '#fff' }}>
        <div className="row between" style={{ marginBottom: 12 }}>
          <div className="h3" style={{ margin: 0 }}>بطاقة اعتماد جاهزية البائع</div>
          <button type="button" className="btn gold sm" onClick={onOpenReport}>
            <Printer size={15} /> طباعة التقرير النهائي الشامل
          </button>
        </div>

        <div className="grid g3" style={{ gap: 10 }}>
          <div className="cert-cell"><span>اسم البائع</span><b>{program.newName}</b></div>
          <div className="cert-cell"><span>الرقم الوظيفي</span><b>{program.newEmpNo}</b></div>
          <div className="cert-cell"><span>اسم بائع النخبة المدرب</span><b>{program.eliteName}</b></div>
          <div className="cert-cell"><span>معرض التدريب</span><b>{program.showroomName}</b></div>
          <div className="cert-cell"><span>مدة التأهيل الفعلية</span><b>{actualDurationDays} يومًا {program.additionalWeek ? '(شامل الأسبوع الإضافي)' : '(البرنامج الأساسي)'}</b></div>
          <div className="cert-cell"><span>نسبة إنجاز المهام التدريبية</span><b>{metrics.taskCompletionPct}% ({metrics.completedTasksCount}/{metrics.totalTasksCount})</b></div>
          <div className="cert-cell">
            <span>نتيجة الاختبار النظري</span>
            <b style={{ color: '#059669' }}>
              {metrics.effectiveTheory?.score}% ✓ {program.theoryExamAttempt2 ? `(المحاولة 1: ${program.theoryExamAttempt1?.score}%)` : ''}
            </b>
          </div>
          <div className="cert-cell">
            <span>نتيجة الاختبار العملي</span>
            <b style={{ color: '#059669' }}>
              {metrics.effectivePractical?.score}% ✓ {program.practicalExamAttempt2 ? `(المحاولة 1: ${program.practicalExamAttempt1?.score}%)` : ''}
            </b>
          </div>
          <div className="cert-cell"><span>تاريخ اعتماد الجاهزية</span><b>{program.certifiedAt || new Date().toISOString().slice(0, 10)}</b></div>
        </div>

        <div className="grid g2" style={{ gap: 12, marginTop: 14 }}>
          <div className="outside-issues clean">
            <div className="outside-issues-title">
              <Sparkles size={15} /> ملخص نقاط القوة
            </div>
            {metrics.strengths.length > 0 ? (
              <ul style={{ margin: '4px 0 0', paddingInlineStart: 18, fontSize: 13.5, fontWeight: 700 }}>
                {metrics.strengths.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            ) : (
              <div className="mini muted">أداء متوازن عبر محاور التدريب الخمسة.</div>
            )}
          </div>

          <div className="box" style={{ background: '#f8fafc', padding: 12 }}>
            <div style={{ fontWeight: 900, fontSize: 13.5, marginBottom: 6 }}>
              الفجوات التي تمت معالجتها ({resolvedGaps.length})
            </div>
            {resolvedGaps.length > 0 ? (
              <ul style={{ margin: '4px 0 0', paddingInlineStart: 18, fontSize: 13 }}>
                {resolvedGaps.map((g) => (
                  <li key={g.id}><b>{g.area}:</b> {g.description} (من {g.beforeLevel}/4 إلى {g.afterLevel ?? 3}/4)</li>
                ))}
              </ul>
            ) : (
              <div className="mini muted">لم تكن هناك فجوات مفتوحة مؤثرة أو أُغلقت جميعها قبل الاعتماد.</div>
            )}
          </div>
        </div>

        <label className="f">توصيات المتابعة بعد التأهيل (مع مدير المعرض ومشرف المبيعات)</label>
        <textarea
          className="input sm"
          rows={2}
          placeholder="مثال: المتابعة الميدانية خلال أول 30 يومًا في المعرض المحدد والتركيز على البيع التكميلي..."
          value={program.postTrainingRecommendations}
          onChange={(e) => onUpdateRecommendations(e.target.value)}
        />
      </div>

      {/* Post-Graduation Initiatives (Honest Eligibility Display — No Fake External System Claims!) */}
      <div className="grid g3" style={{ gap: 12 }}>
        <div className="box" style={{ background: '#fff' }}>
          <span className="chip g"><CheckCircle2 size={13} /> مؤهل للاستحقاق</span>
          <div style={{ fontWeight: 900, fontSize: 15.5, marginTop: 6 }}>بطاقة دوري درعه</div>
          <div className="mini muted" style={{ marginTop: 3 }}>
            البائع مستحق لإصدار بطاقة دوري درعه بعد اعتماد جاهزيته. (يُستكمل الإصدار الفعلي عبر نظام دوري درعه لعدم وجود ربط مباشر حاليًا).
          </div>
        </div>

        <div className="box" style={{ background: '#fff' }}>
          <span className="chip g"><ShieldCheck size={13} /> مؤهل للاستحقاق</span>
          <div style={{ fontWeight: 900, fontSize: 15.5, marginTop: 6 }}>ختم «جاهز للبيع» – جواز السفر المهاري</div>
          <div className="mini muted" style={{ marginTop: 3 }}>
            مستحق لمنح أول ختم «جاهز للبيع» في جواز السفر المهاري. (يُوثّق الاستحقاق هنا لحين تفعيل التكامل مع منظومة الأكاديمية).
          </div>
        </div>

        <div className="box" style={{ background: '#fff' }}>
          <span className="chip b"><Building2 size={13} /> انتقال للمعرض</span>
          <div style={{ fontWeight: 900, fontSize: 15.5, marginTop: 6 }}>الانتقال إلى المعرض المحدد</div>
          <div className="mini muted" style={{ marginTop: 3 }}>
            مباشرة العمل باستقلالية في: <b>{program.homeShowroom}</b> ({program.regionName}).
          </div>
        </div>
      </div>

      {/* Mentor Incentive Section (400 SAR — NO Auto Financial Payout!) */}
      <div className="box" style={{ background: '#fffbeb', borderColor: '#f59e0b' }}>
        <div className="row between">
          <div>
            <div style={{ fontWeight: 900, fontSize: 16, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Award size={20} color="#b45309" /> حافز بائع النخبة المدرب: {MENTOR_INCENTIVE_SAR} ريال
            </div>
            <div className="mini muted" style={{ marginTop: 3 }}>
              بائع النخبة: <b>{program.eliteName}</b> · يرتبط استحقاق الحافز باجتياز البائع الجديد للاختبارين النظري والعملي (≥80% لكل منهما). لا توجد عملية صرف مالية تلقائية ولا يُضاف حافز إضافي نتيجة التمديد.
            </div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <span className={`chip ${incMeta.chipClass}`} style={{ fontSize: 13 }}>{incMeta.label}</span>
            {canApproveIncentive && (
              <button
                type="button"
                className={program.incentiveApproved ? 'btn alt sm' : 'btn gold sm'}
                onClick={() => onToggleIncentiveApproval(!program.incentiveApproved)}
              >
                {program.incentiveApproved ? 'إلغاء الاعتماد الإداري' : 'اعتماد الاستحقاق إداريًا ✓'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
