import { useState } from 'react'
import { CheckCircle2, ClipboardCheck, Microscope, Save } from 'lucide-react'
import { GAP_AREAS_21, SKILL_CATEGORY_LABELS } from '../data/curriculum15'
import type {
  OnboardingProgram15,
  SeparatedMetrics,
  SkillCategoryKey,
  SupervisorFollowUpVisit,
  UserRoleView,
} from '../data/types'

interface Props {
  program: OnboardingProgram15
  metrics: SeparatedMetrics
  roleView: UserRoleView
  onSaveVisit: (visit: SupervisorFollowUpVisit) => void
}

export function SupervisorFollowUpPanel({ program, metrics, roleView, onSaveVisit }: Props) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [supervisorName, setSupervisorName] = useState(program.supervisorName)
  const [observedSkills, setObservedSkills] = useState<string[]>([])
  const [mentorRegularity, setMentorRegularity] = useState<SupervisorFollowUpVisit['mentorRegularity']>('regular')
  const [traineeCommitment, setTraineeCommitment] = useState<SupervisorFollowUpVisit['traineeCommitment']>('high')
  const [customerParticipationLevel, setCustomerParticipationLevel] =
    useState<SupervisorFollowUpVisit['customerParticipationLevel']>('moderate')
  const [readinessAssessment, setReadinessAssessment] =
    useState<SupervisorFollowUpVisit['readinessAssessment']>('on_track')
  const [supervisorNotes, setSupervisorNotes] = useState('')
  const [mentorDirectives, setMentorDirectives] = useState('')
  const [traineeDirectives, setTraineeDirectives] = useState('')
  const [followUpActions, setFollowUpActions] = useState('')
  const [savedBanner, setSavedBanner] = useState('')

  const canEdit = roleView === 'all' || roleView === 'supervisor' || roleView === 'training'

  function toggleObserved(skill: string) {
    setObservedSkills((prev) => (prev.includes(skill) ? prev.filter((x) => x !== skill) : [...prev, skill]))
  }

  function submitVisit(e: React.FormEvent) {
    e.preventDefault()
    const visit: SupervisorFollowUpVisit = {
      id: `SV15-${Date.now().toString().slice(-5)}`,
      date,
      day: program.currentDay,
      supervisorName: supervisorName.trim() || program.supervisorName,
      observedSkills,
      mentorRegularity,
      traineeCommitment,
      customerParticipationLevel,
      readinessAssessment,
      supervisorNotes: supervisorNotes.trim() || 'تمت مراجعة سير التدريب ومستوى التقدم داخل المعرض.',
      mentorDirectives: mentorDirectives.trim() || 'الاستمرار وفق خطة الأيام وتكثيف التطبيق الميداني.',
      traineeDirectives: traineeDirectives.trim() || 'المبادرة بالتطبيق العملي ومراجعة الملاحظات اليومية.',
      followUpActions: followUpActions.trim() || 'متابعة إغلاق الفجوات المفتوحة قبل اليوم الخامس عشر.',
    }
    onSaveVisit(visit)
    setSupervisorNotes('')
    setMentorDirectives('')
    setTraineeDirectives('')
    setFollowUpActions('')
    setObservedSkills([])
    setSavedBanner(`تم حفظ زيارة متابعة مشرف المبيعات (${date}) بنجاح!`)
  }

  const skillKeys: SkillCategoryKey[] = ['products', 'sales', 'customer_service', 'operations', 'compliance']

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Supervisor Banner */}
      <div className="sup-banner">
        <div className="row between">
          <div>
            <span className="chip" style={{ background: '#14b8a6', color: '#042f2e' }}>
              <Microscope size={14} /> متابعة مشرف المبيعات — تصحيح المسار وجودة التدريب
            </span>
            <div className="h3" style={{ color: '#fff', margin: '6px 0 4px' }}>
              لوحة زيارة متابعة المشرف للبائع: {program.newName}
            </div>
            <div className="mini" style={{ opacity: .9 }}>
              الهدف من الزيارات هو متابعة جودة التدريب وانتظام بائع النخبة وتصحيح المسار مبكرًا، وليس انتظار اليوم الخامس عشر لاكتشاف وجود مشكلة.
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,.12)', borderRadius: 14, padding: '10px 14px', minWidth: 190 }}>
            <div className="mini">المشرف: <b>{program.supervisorName}</b></div>
            <div className="mini">مدير المعرض: <b>{program.storeManagerName}</b></div>
            <div className="mini">بائع النخبة: <b>{program.eliteName}</b></div>
          </div>
        </div>
      </div>

      {/* Live Supervisor Review Snapshot (All 8 items from Section 8!) */}
      <div className="box">
        <div className="h3" style={{ margin: '0 0 10px' }}>ملخص المراجعة الفورية للمشرف قبل توثيق الزيارة</div>
        <div className="grid g4" style={{ gap: 10 }}>
          <div className="cert-cell"><span>نسبة إنجاز البرنامج</span><b>{metrics.taskCompletionPct}% ({metrics.completedDaysCount}/15 يوم)</b></div>
          <div className="cert-cell"><span>التقييمات اليومية المسجلة</span><b>{Object.keys(program.dailyEvals).length} تقييم يومي</b></div>
          <div className="cert-cell"><span>الفجوات التدريبية المفتوحة</span><b style={{ color: metrics.openGapsCount > 0 ? '#dc2626' : '#059669' }}>{metrics.openGapsCount} فجوة مفتوحة</b></div>
          <div className="cert-cell"><span>المشاركة الفعلية مع العملاء</span><b>{metrics.practiceTotals.customersServed} عميل · {metrics.practiceTotals.soloSales} بيع مستقل</b></div>
        </div>
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          {skillKeys.map((k) => {
            const sk = metrics.skillLevels[k]
            return (
              <span key={k} className="chip b" style={{ fontSize: 12 }}>
                {SKILL_CATEGORY_LABELS[k]}: <b>{sk.avgLevel != null ? `${sk.avgLevel}/4` : 'بانتظار التقييم'}</b>
              </span>
            )
          })}
        </div>
      </div>

      {/* Visit Form */}
      <form className="box" style={{ background: '#fff' }} onSubmit={submitVisit}>
        <div className="h3" style={{ margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 7 }}>
          <ClipboardCheck size={20} color="var(--teal)" /> تسجيل زيارة متابعة جديدة لمشرف المبيعات
        </div>

        <div className="grid g3" style={{ gap: 10 }}>
          <div>
            <label className="f" style={{ marginTop: 0 }}>تاريخ الزيارة *</label>
            <input type="date" className="input sm" required disabled={!canEdit} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>اسم مشرف المبيعات</label>
            <input className="input sm" disabled={!canEdit} value={supervisorName} onChange={(e) => setSupervisorName(e.target.value)} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>انتظام بائع النخبة في تنفيذ التدريب</label>
            <select className="input sm" disabled={!canEdit} value={mentorRegularity} onChange={(e) => setMentorRegularity(e.target.value as SupervisorFollowUpVisit['mentorRegularity'])}>
              <option value="regular">منتظم ومطابق لخطة الـ 15 يومًا</option>
              <option value="needs_support">يحتاج دعمًا ومتابعة إضافية</option>
              <option value="irregular">غير منتظم – يتطلب تصحيحًا فوريًا</option>
            </select>
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>التزام البائع الجديد</label>
            <select className="input sm" disabled={!canEdit} value={traineeCommitment} onChange={(e) => setTraineeCommitment(e.target.value as SupervisorFollowUpVisit['traineeCommitment'])}>
              <option value="high">التزام عالٍ وانضباط ممتاز</option>
              <option value="moderate">التزام متوسط يحتاج متابعة</option>
              <option value="needs_attention">يحتاج تنبيهًا وتصحيح مسار</option>
            </select>
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>مستوى المشاركة الفعلية مع العملاء</label>
            <select className="input sm" disabled={!canEdit} value={customerParticipationLevel} onChange={(e) => setCustomerParticipationLevel(e.target.value as SupervisorFollowUpVisit['customerParticipationLevel'])}>
              <option value="high">مشاركة فاعلة ومستمرة</option>
              <option value="moderate">مشاركة تدريجية تحت الإشراف</option>
              <option value="low">مشاركة محدودة – يجب رفع التطبيق الميداني</option>
            </select>
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>تقييم مدى الجاهزية الحالي</label>
            <select className="input sm" disabled={!canEdit} value={readinessAssessment} onChange={(e) => setReadinessAssessment(e.target.value as SupervisorFollowUpVisit['readinessAssessment'])}>
              <option value="on_track">يسير وفق المسار المتوقع</option>
              <option value="needs_gap_plan">يحتاج خطة معالجة فجوات مركزة</option>
              <option value="ready_for_final">جاهز للتقييم النهائي في اليوم 15</option>
            </select>
          </div>
        </div>

        <label className="f">المهارات التي قام المشرف بملاحظتها فعليًا أثناء الزيارة:</label>
        <div className="row" style={{ gap: 6, marginBottom: 10 }}>
          {GAP_AREAS_21.slice(0, 16).map((sk) => {
            const on = observedSkills.includes(sk)
            return (
              <button
                key={sk}
                type="button"
                disabled={!canEdit}
                className={`chip ${on ? 'g' : ''}`}
                style={{
                  cursor: canEdit ? 'pointer' : 'default',
                  padding: '4px 9px',
                  border: on ? '2px solid #059669' : '1px solid var(--line)',
                }}
                onClick={() => toggleObserved(sk)}
              >
                {on ? '✓ ' : ''}{sk}
              </button>
            )
          })}
        </div>

        <div className="grid g2" style={{ gap: 10 }}>
          <div>
            <label className="f" style={{ marginTop: 0 }}>ملاحظات المشرف *</label>
            <textarea className="input sm" rows={2} required disabled={!canEdit} placeholder="ما الذي لاحظته على أداء البائع وجودة التدريب داخل المعرض؟" value={supervisorNotes} onChange={(e) => setSupervisorNotes(e.target.value)} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>توجيهات لبائع النخبة المدرب</label>
            <textarea className="input sm" rows={2} disabled={!canEdit} placeholder="توجيهات محددة لبائع النخبة لتحسين التدريب..." value={mentorDirectives} onChange={(e) => setMentorDirectives(e.target.value)} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>توجيهات للبائع الجديد</label>
            <textarea className="input sm" rows={2} disabled={!canEdit} placeholder="نقاط التركيز المطلوبة من البائع الجديد..." value={traineeDirectives} onChange={(e) => setTraineeDirectives(e.target.value)} />
          </div>
          <div>
            <label className="f" style={{ marginTop: 0 }}>إجراءات المتابعة المطلوبة</label>
            <textarea className="input sm" rows={2} disabled={!canEdit} placeholder="ما الإجراء القادم وموعد التحقق منه؟" value={followUpActions} onChange={(e) => setFollowUpActions(e.target.value)} />
          </div>
        </div>

        <div className="row between" style={{ marginTop: 12 }}>
          <span className="mini muted">تُضاف الزيارة تلقائيًا إلى تقرير متابعة مشرف المبيعات وسجل المتابعة.</span>
          <button type="submit" className="btn teal sm" disabled={!canEdit}>
            <Save size={15} /> حفظ زيارة متابعة المشرف
          </button>
        </div>

        {savedBanner && (
          <div className="callout success" style={{ marginTop: 10, fontWeight: 800 }}>
            <CheckCircle2 size={15} style={{ verticalAlign: 'middle' }} /> {savedBanner}
          </div>
        )}
      </form>

      {/* Previous Visits */}
      {program.supervisorVisits.length > 0 && (
        <div className="box">
          <div className="h3" style={{ margin: '0 0 10px' }}>
            سجل زيارات متابعة مشرف المبيعات ({program.supervisorVisits.length})
          </div>
          {program.supervisorVisits.map((v) => (
            <div key={v.id} style={{ background: '#fff', border: '1.5px solid #cbd5e1', borderRadius: 14, padding: 14, marginBottom: 10 }}>
              <div className="row between">
                <b>زيارة اليوم {v.day} · {v.date} · المشرف: {v.supervisorName}</b>
                <span className="chip b">
                  {v.readinessAssessment === 'ready_for_final'
                    ? 'جاهز للتقييم النهائي'
                    : v.readinessAssessment === 'needs_gap_plan'
                      ? 'يحتاج معالجة فجوات'
                      : 'على المسار الصحيح'}
                </span>
              </div>
              {v.observedSkills.length > 0 && (
                <div className="row" style={{ gap: 5, marginTop: 6 }}>
                  {v.observedSkills.map((sk) => <span key={sk} className="chip g" style={{ fontSize: 11 }}>{sk}</span>)}
                </div>
              )}
              <div className="mini" style={{ marginTop: 8, display: 'grid', gap: 4 }}>
                <div><b>ملاحظات المشرف:</b> {v.supervisorNotes}</div>
                <div><b>توجيهات لبائع النخبة:</b> {v.mentorDirectives}</div>
                <div><b>توجيهات للبائع الجديد:</b> {v.traineeDirectives}</div>
                <div><b>إجراءات المتابعة:</b> {v.followUpActions}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
