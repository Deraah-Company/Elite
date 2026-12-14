import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
  ShieldCheck,
  Target,
} from 'lucide-react'
import { MENTOR_INCENTIVE_SAR, PASS_MARK, SKILL_CATEGORY_LABELS } from '../data/curriculum15'
import { INCENTIVE_STATUS_META, JOURNEY_STATUS_META } from '../data/scoring'
import type {
  BehavioralAlertConfig,
  OnboardingProgram15,
  SeparatedMetrics,
  SkillCategoryKey,
  UserRoleView,
} from '../data/types'
import { BehavioralIndexCard } from './BehavioralIndexCard'

interface Props {
  program: OnboardingProgram15
  metrics: SeparatedMetrics
  roleView: UserRoleView
  onJumpToExams?: () => void
  onJumpToCert?: () => void
  onJumpToAdditional?: () => void
  onUpdateAlertConfig: (cfg: BehavioralAlertConfig) => void
  onResolveBehavioralDayNote: (day: number, isAdditional: boolean, followUpNote: string) => void
}

export function ProgressDashboardPanel({
  program,
  metrics,
  roleView,
  onJumpToExams,
  onJumpToCert,
  onJumpToAdditional,
  onUpdateAlertConfig,
  onResolveBehavioralDayNote,
}: Props) {
  const stMeta = JOURNEY_STATUS_META[metrics.journeyStatus]
  const incMeta = INCENTIVE_STATUS_META[metrics.incentiveStatus]
  const skillKeys: SkillCategoryKey[] = ['products', 'sales', 'customer_service', 'operations', 'compliance']

  return (
    <div style={{ marginTop: 16 }}>
      {/* Notice reinforcing strict separation of the 4 indicators */}
      <div className="grid g4" style={{ gap: 12 }}>
        {/* 1. Task & Academy Completion */}
        <div className="box" style={{ padding: 15 }}>
          <div className="row between" style={{ marginBottom: 6 }}>
            <span className="mini" style={{ fontWeight: 900, color: '#1d4ed8', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <BookOpen size={15} /> 1. إنجاز المهام والأكاديمية
            </span>
            <span className="chip b">{metrics.completedDaysCount}/15 يوم</span>
          </div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 34, lineHeight: 1.05, color: '#1d4ed8' }}>
            {metrics.taskCompletionPct}%
          </div>
          <div className="mini muted">
            المهام المطبّقة: <b>{metrics.completedTasksCount}</b> من {metrics.totalTasksCount}
          </div>
          <div className="gauge-track" style={{ height: 9, marginTop: 8 }}>
            <div className="gauge-fill" style={{ width: `${metrics.taskCompletionPct}%`, background: '#2563eb' }} />
          </div>
          <div className="row between mini" style={{ marginTop: 8 }}>
            <span className="muted">محتوى الأكاديمية:</span>
            <b>{metrics.completedCoursesCount}/{metrics.totalCoursesCount} ({metrics.academyCompletionPct}%)</b>
          </div>
          <div className="mini muted" style={{ marginTop: 4, fontSize: 11 }}>
            * إنجاز المهام وحده لا يعني التخرج تلقائيًا.
          </div>
        </div>

        {/* 2. Skill Mastery & Gaps */}
        <div className="box" style={{ padding: 15 }}>
          <div className="row between" style={{ marginBottom: 6 }}>
            <span className="mini" style={{ fontWeight: 900, color: '#7c3aed', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Target size={15} /> 2. إتقان المهارات والفجوات
            </span>
            <span className={`chip ${metrics.openGapsCount > 0 ? 'r' : 'g'}`}>
              {metrics.openGapsCount} فجوة مفتوحة
            </span>
          </div>
          <div style={{ display: 'grid', gap: 6, marginTop: 6 }}>
            {skillKeys.map((k) => {
              const sk = metrics.skillLevels[k]
              const pct = sk.pct ?? 0
              const color =
                sk.avgLevel == null
                  ? '#94a3b8'
                  : sk.avgLevel >= 3.2
                    ? '#059669'
                    : sk.avgLevel >= 2.4
                      ? '#2563eb'
                      : sk.avgLevel >= 1.8
                        ? '#d97706'
                        : '#dc2626'
              return (
                <div key={k}>
                  <div className="row between" style={{ fontSize: 11.5, fontWeight: 800 }}>
                    <span>{SKILL_CATEGORY_LABELS[k]}</span>
                    <span style={{ color }}>
                      {sk.avgLevel != null ? `${sk.avgLevel}/4 (${pct}%)` : 'بانتظار التقييم'}
                    </span>
                  </div>
                  <div style={{ height: 6, background: '#efe3d3', borderRadius: 6, overflow: 'hidden', marginTop: 2 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 6 }} />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="row between mini muted" style={{ marginTop: 7, fontSize: 11 }}>
            <span>فجوات معالجة: <b>{metrics.resolvedGapsCount}</b></span>
            {metrics.pendingEvaluationSkillsCount > 0 && (
              <span>بانتظار فرصة تقييم: <b>{metrics.pendingEvaluationSkillsCount}</b></span>
            )}
          </div>
        </div>

        {/* 3. Independent Final Exams (NEVER Averaged!) */}
        <div className="box" style={{ padding: 15, borderColor: metrics.isReadyForSales ? '#34d399' : '#e7d9c6' }}>
          <div className="row between" style={{ marginBottom: 8 }}>
            <span className="mini" style={{ fontWeight: 900, color: 'var(--magenta-d)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <ClipboardCheck size={15} /> 3. الاختبارات النهائية (حد {PASS_MARK}%)
            </span>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            {/* Theoretical */}
            <div style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 12, padding: '8px 10px' }}>
              <div className="row between">
                <span className="mini" style={{ fontWeight: 800 }}>النظري (قسم التدريب)</span>
                <span className={`chip ${metrics.theoryStatus === 'passed' ? 'g' : metrics.theoryStatus === 'failed' ? 'r' : ''}`}>
                  {metrics.effectiveTheory
                    ? `${metrics.effectiveTheory.score}% ${metrics.effectiveTheory.passed ? '✓ اجتاز' : '✗ لم يجتز'}`
                    : 'لم يُسجّل'}
                </span>
              </div>
              {program.theoryExamAttempt1 && program.theoryExamAttempt2 && (
                <div className="mini muted" style={{ fontSize: 11, marginTop: 2 }}>
                  المحاولة 1: {program.theoryExamAttempt1.score}% · إعادة: {program.theoryExamAttempt2.score}%
                </div>
              )}
            </div>

            {/* Practical */}
            <div style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 12, padding: '8px 10px' }}>
              <div className="row between">
                <span className="mini" style={{ fontWeight: 800 }}>العملي (مشرف المبيعات)</span>
                <span className={`chip ${metrics.practicalStatus === 'passed' ? 'g' : metrics.practicalStatus === 'failed' ? 'r' : ''}`}>
                  {metrics.effectivePractical
                    ? `${metrics.effectivePractical.score}% ${metrics.effectivePractical.passed ? '✓ اجتاز' : '✗ لم يجتز'}`
                    : 'لم يُسجّل'}
                </span>
              </div>
              {program.practicalExamAttempt1 && program.practicalExamAttempt2 && (
                <div className="mini muted" style={{ fontSize: 11, marginTop: 2 }}>
                  المحاولة 1: {program.practicalExamAttempt1.score}% · إعادة: {program.practicalExamAttempt2.score}%
                </div>
              )}
            </div>
          </div>

          <div className="mini muted" style={{ marginTop: 6, fontSize: 11 }}>
            * يُشترط اجتياز الاختبارين بنسبة 80% فأكثر <b>بصورة مستقلة</b> دون احتساب متوسط.
          </div>
          {onJumpToExams && (
            <button type="button" className="btn alt sm" style={{ width: '100%', marginTop: 7, fontSize: 12 }} onClick={onJumpToExams}>
              فتح نموذج التقييم النهائي (اليوم 15)
            </button>
          )}
        </div>

        {/* 4. Readiness Certification & Mentor Incentive (400 SAR) */}
        <div
          className="box"
          style={{
            padding: 15,
            background: metrics.isReadyForSales ? '#ecfdf5' : metrics.journeyStatus === 'failed_admin_decision' ? '#fef2f2' : 'var(--paper)',
            borderColor: metrics.isReadyForSales ? '#10b981' : metrics.journeyStatus === 'failed_admin_decision' ? '#ef4444' : 'var(--line)',
          }}
        >
          <div className="mini" style={{ fontWeight: 900, color: 'var(--plum)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
            <ShieldCheck size={15} /> 4. حالة الاعتماد وحافز النخبة
          </div>

          <div style={{ margin: '6px 0' }}>
            <span className={`chip ${stMeta.chipClass}`} style={{ fontSize: 12.5, padding: '4px 10px' }}>
              {metrics.isReadyForSales ? <CheckCircle2 size={14} /> : metrics.journeyStatus === 'failed_admin_decision' ? <AlertTriangle size={14} /> : <Clock size={14} />}
              {stMeta.label}
            </span>
          </div>
          <div className="mini muted" style={{ fontSize: 11.5 }}>{stMeta.desc}</div>

          <div style={{ borderTop: '1.5px dashed var(--line)', margin: '10px 0 8px', paddingTop: 8 }}>
            <div className="mini" style={{ fontWeight: 900, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Award size={14} color="#b45309" /> حافز بائع النخبة ({MENTOR_INCENTIVE_SAR} ريال):
            </div>
            <div style={{ marginTop: 4 }}>
              <span className={`chip ${incMeta.chipClass}`} style={{ fontSize: 11.5 }}>{incMeta.label}</span>
            </div>
          </div>

          {metrics.isReadyForSales && onJumpToCert && (
            <button type="button" className="btn mint sm" style={{ width: '100%', marginTop: 6, fontSize: 12 }} onClick={onJumpToCert}>
              <GraduationCap size={14} /> عرض شهادة اعتماد الجاهزية
            </button>
          )}
          {metrics.needsAdditionalWeek && !metrics.isReadyForSales && onJumpToAdditional && (
            <button type="button" className="btn gold sm" style={{ width: '100%', marginTop: 6, fontSize: 12 }} onClick={onJumpToAdditional}>
              فتح أسبوع التأهيل الإضافي
            </button>
          )}
        </div>
      </div>

      {/* Practice Volume Counters Strip (explicitly NOT pass/fail gates!) */}
      <div
        className="row between"
        style={{
          marginTop: 12,
          padding: '10px 14px',
          borderRadius: 14,
          background: '#fff',
          border: '1.5px solid var(--line)',
          gap: 10,
        }}
      >
        <span className="mini" style={{ fontWeight: 900, color: 'var(--plum)' }}>
          مؤشرات الممارسة الميدانية التراكمية (لقياس الممارسة فقط وليست شرط رسوب/تخرج):
        </span>
        <div className="row mini" style={{ gap: 8 }}>
          <span className="chip">عملاء مخدومون: <b>{metrics.practiceTotals.customersServed}</b></span>
          <span className="chip">بيع مشترك: <b>{metrics.practiceTotals.coSales}</b></span>
          <span className="chip">بيع مستقل: <b>{metrics.practiceTotals.soloSales}</b></span>
          <span className="chip">فواتير وفق الصلاحيات: <b>{metrics.practiceTotals.invoicesIssued}</b></span>
          <span className="chip">تمثيلات أدوار: <b>{metrics.practiceTotals.roleplaysDone}</b></span>
          <span className="chip">تطبيقات تشغيلية: <b>{metrics.practiceTotals.opsExercisesDone}</b></span>
        </div>
      </div>

      {/* Section 5 & 6: Independent Professional Behavior Index Card + Trend Chart + Early Warning Alerts */}
      <BehavioralIndexCard
        program={program}
        behavioral={metrics.behavioral}
        roleView={roleView}
        onUpdateAlertConfig={onUpdateAlertConfig}
        onResolveBehavioralDayNote={onResolveBehavioralDayNote}
      />
    </div>
  )
}
