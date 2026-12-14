import { useState } from 'react'
import { Download, FileText, Printer, X } from 'lucide-react'
import {
  BEHAVIORAL_CRITERIA_8,
  CURRICULUM_15,
  MENTOR_INCENTIVE_SAR,
  SKILL_CATEGORY_LABELS,
  TASK_STATUS_META,
} from '../data/curriculum15'
import {
  ADDITIONAL_TRACK_LABELS,
  DAY_STATUS_META,
  INCENTIVE_STATUS_META,
  JOURNEY_STATUS_META,
} from '../data/scoring'
import type { OnboardingProgram15, SeparatedMetrics, SkillCategoryKey } from '../data/types'

type ReportTab = 'daily_mentor' | 'supervisor_followup' | 'final_comprehensive'

interface Props {
  program: OnboardingProgram15
  metrics: SeparatedMetrics
  initialTab?: ReportTab
  onClose: () => void
}

export function ReportsModal15({ program, metrics, initialTab = 'final_comprehensive', onClose }: Props) {
  const [tab, setTab] = useState<ReportTab>(initialTab)
  const [reportDay, setReportDay] = useState<number>(Math.min(program.currentDay, 15))

  const dayDef = CURRICULUM_15.find((d) => d.day === reportDay) || CURRICULUM_15[0]
  const dayEval = program.dailyEvals[reportDay]
  const skillKeys: SkillCategoryKey[] = ['products', 'sales', 'customer_service', 'operations', 'compliance']

  function exportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      reportType: tab,
      program,
      metricsSummary: {
        journeyStatus: JOURNEY_STATUS_META[metrics.journeyStatus].label,
        completedDays: `${metrics.completedDaysCount}/15`,
        taskCompletionPct: metrics.taskCompletionPct,
        academyCompletionPct: metrics.academyCompletionPct,
        theoryAttempt1: program.theoryExamAttempt1?.score ?? null,
        practicalAttempt1: program.practicalExamAttempt1?.score ?? null,
        theoryAttempt2: program.theoryExamAttempt2?.score ?? null,
        practicalAttempt2: program.practicalExamAttempt2?.score ?? null,
        behavioralAveragePct: metrics.behavioral.periodAveragePct,
        behavioralOpenNotes: metrics.behavioral.openNotesCount,
        incentiveStatus: INCENTIVE_STATUS_META[metrics.incentiveStatus].label,
      },
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `deraah-report-${program.newEmpNo}-${tab}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box wide" onClick={(e) => e.stopPropagation()}>
        {/* Top Modal Controls */}
        <div className="row between noprint" style={{ marginBottom: 12 }}>
          <div className="row" style={{ gap: 8 }}>
            <FileText size={22} color="var(--magenta)" />
            <span className="h3" style={{ margin: 0 }}>منظومة تقارير تأهيل البائع الجديد (15 يومًا)</span>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="btn alt sm" onClick={exportJson}>
              <Download size={15} /> تصدير JSON
            </button>
            <button type="button" className="btn gold sm" onClick={() => window.print()}>
              <Printer size={15} /> طباعة / حفظ PDF
            </button>
            <button type="button" className="btn alt sm" onClick={onClose}>
              <X size={15} /> إغلاق
            </button>
          </div>
        </div>

        {/* 3 Official Report Tabs (Section 16) */}
        <div className="tabs noprint" style={{ marginTop: 4 }}>
          <button type="button" className={tab === 'daily_mentor' ? 'on' : ''} onClick={() => setTab('daily_mentor')}>
            1. تقرير بائع النخبة اليومي
          </button>
          <button type="button" className={tab === 'supervisor_followup' ? 'on sup-tab' : ''} onClick={() => setTab('supervisor_followup')}>
            2. تقرير متابعة مشرف المبيعات
          </button>
          <button type="button" className={tab === 'final_comprehensive' ? 'on' : ''} onClick={() => setTab('final_comprehensive')}>
            3. تقرير التأهيل النهائي الشامل
          </button>
        </div>

        {/* Shared Print Header */}
        <div style={{ background: 'linear-gradient(135deg, #3b0d2a, #641345)', color: '#fff', borderRadius: 16, padding: '16px 18px', marginBottom: 14 }}>
          <div className="row between">
            <div>
              <span className="chip y" style={{ marginBottom: 4 }}>أكاديمية درعه 2027 · برنامج تأهيل الـ 15 يومًا</span>
              <div style={{ fontFamily: 'var(--display)', fontSize: 30, lineHeight: 1.15 }}>
                {tab === 'daily_mentor'
                  ? `تقرير بائع النخبة اليومي — اليوم ${reportDay}`
                  : tab === 'supervisor_followup'
                    ? 'تقرير متابعة مشرف المبيعات'
                    : 'تقرير التأهيل النهائي واعتماد الجاهزية'}
              </div>
              <div className="mini" style={{ opacity: .92, marginTop: 4 }}>
                البائع: <b>{program.newName}</b> ({program.newEmpNo}) · الإقليم: <b>{program.regionName}</b> · معرض التدريب: <b>{program.showroomName}</b>
                <br />
                بائع النخبة: <b>{program.eliteName}</b> · مدير المعرض: <b>{program.storeManagerName}</b> · مشرف المبيعات: <b>{program.supervisorName}</b>
              </div>
            </div>
            <div style={{ textAlign: 'center', background: 'rgba(255,255,255,.14)', borderRadius: 14, padding: '8px 14px' }}>
              <div className="mini">حالة التأهيل</div>
              <b style={{ fontSize: 14 }}>{JOURNEY_STATUS_META[metrics.journeyStatus].label}</b>
              <div className="mini" style={{ marginTop: 2 }}>الأيام المكتملة: {metrics.completedDaysCount}/15</div>
            </div>
          </div>
        </div>

        {/* REPORT 1: Daily Mentor Report */}
        {tab === 'daily_mentor' && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div className="row between noprint">
              <label className="row mini" style={{ gap: 8, fontWeight: 900 }}>
                اختر اليوم التدريبي للتقرير:
                <select className="input sm" style={{ width: 260 }} value={reportDay} onChange={(e) => setReportDay(Number(e.target.value))}>
                  {CURRICULUM_15.map((d) => (
                    <option key={d.day} value={d.day}>اليوم {d.day}: {d.title}</option>
                  ))}
                </select>
              </label>
              <span className={`chip ${DAY_STATUS_META[metrics.dayStatuses[reportDay].status].chipClass}`}>
                {DAY_STATUS_META[metrics.dayStatuses[reportDay].status].label}
              </span>
            </div>

            <div className="box" style={{ background: '#fff' }}>
              <div style={{ fontWeight: 900, marginBottom: 6 }}>المهام التدريبية والتطبيقات العملية لليوم {reportDay}: {dayDef.title}</div>
              {[...dayDef.trainingTasks, ...dayDef.practicalTasks].map((t) => {
                const st = program.taskProgress[t.id]?.status || 'not_done'
                return (
                  <div key={t.id} className="row between" style={{ padding: '6px 0', borderBottom: '1px dashed var(--line)', fontSize: 13.5 }}>
                    <span>{t.kind === 'practical' ? '🛠️ ' : '📘 '}{t.title}</span>
                    <span className="chip" style={{ color: TASK_STATUS_META[st].color, background: TASK_STATUS_META[st].bg }}>
                      {TASK_STATUS_META[st].label}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="box" style={{ background: '#fff' }}>
              <div style={{ fontWeight: 900, marginBottom: 8 }}>نتائج التقييم اليومي والتغذية الراجعة</div>
              {dayEval ? (
                <div className="mini" style={{ display: 'grid', gap: 6 }}>
                  <div><b>الأسئلة الشفهية:</b> {dayEval.knowledge.oralAnswered} / {dayDef.oralQuestions.length || 3}</div>
                  <div><b>نقاط القوة اليوم:</b> {dayEval.feedback.strengths || '—'}</div>
                  <div><b>أهم نقطة تطوير:</b> {dayEval.feedback.mainDevPoint || '—'}</div>
                  <div><b>الأخطاء المكتشفة:</b> {dayEval.feedback.errorsFound || 'لا يوجد'}</div>
                  <div><b>الإجراءات التصحيحية:</b> {dayEval.feedback.correctiveActions || '—'}</div>
                  <div><b>المطلوب لليوم التالي:</b> {dayEval.feedback.nextDayFocus || '—'}</div>
                  <div>
                    <b>مؤشرات الممارسة اليوم:</b> عملاء مخدومون ({dayEval.practiceMetrics.customersServed}) · بيع مشترك ({dayEval.practiceMetrics.coSales}) · بيع مستقل ({dayEval.practiceMetrics.soloSales}) · فواتير ({dayEval.practiceMetrics.invoicesIssued})
                  </div>
                  {dayEval.behavioral && (
                    <div style={{ marginTop: 8, padding: 10, borderRadius: 12, background: '#faf8ff', border: '1px solid #e9d5ff' }}>
                      <b style={{ color: '#5b21b6' }}>
                        التقييم السلوكي والمهني لليوم {reportDay}:{' '}
                        {dayEval.behavioral.dailyScorePct != null ? `${dayEval.behavioral.dailyScorePct}%` : 'لم يتم التقييم'}
                      </b>
                      {dayEval.behavioral.positiveBehaviors && <div>سلوكيات إيجابية: {dayEval.behavioral.positiveBehaviors}</div>}
                      {dayEval.behavioral.observedSituation && <div>موقف مرصود: {dayEval.behavioral.observedSituation}</div>}
                      {dayEval.behavioral.correctiveAction && <div>الإجراء التصحيحي: {dayEval.behavioral.correctiveAction}</div>}
                    </div>
                  )}
                </div>
              ) : (
                <div className="muted mini">لم يُسجّل تقييم نهاية اليوم {reportDay} بعد.</div>
              )}
            </div>
          </div>
        )}

        {/* REPORT 2: Supervisor Follow-up Report */}
        {tab === 'supervisor_followup' && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div className="grid g3" style={{ gap: 10 }}>
              <div className="cert-cell"><span>نسبة إنجاز المهام</span><b>{metrics.taskCompletionPct}% ({metrics.completedDaysCount}/15 يوم)</b></div>
              <div className="cert-cell"><span>الفجوات المفتوحة / المعالجة</span><b>{metrics.openGapsCount} مفتوحة · {metrics.resolvedGapsCount} معالجة</b></div>
              <div className="cert-cell"><span>محتوى الأكاديمية</span><b>{metrics.completedCoursesCount}/{metrics.totalCoursesCount} ({metrics.academyCompletionPct}%)</b></div>
            </div>

            <div className="box" style={{ background: '#fff' }}>
              <div style={{ fontWeight: 900, marginBottom: 8 }}>مستوى إتقان المهارات (مقياس 1–4، دون احتساب «لم تتح فرصة»)</div>
              <div className="grid g3" style={{ gap: 8 }}>
                {skillKeys.map((k) => (
                  <div key={k} className="cert-cell">
                    <span>{SKILL_CATEGORY_LABELS[k]}</span>
                    <b>{metrics.skillLevels[k].avgLevel != null ? `${metrics.skillLevels[k].avgLevel} / 4 (${metrics.skillLevels[k].pct}%)` : 'بانتظار التقييم'}</b>
                  </div>
                ))}
              </div>
            </div>

            <div className="box" style={{ background: '#fff' }}>
              <div style={{ fontWeight: 900, marginBottom: 8 }}>الفجوات التدريبية المفتوحة ({metrics.openGapsCount})</div>
              {program.gaps.filter((g) => g.status !== 'resolved').map((g) => (
                <div key={g.id} style={{ padding: '7px 0', borderBottom: '1px dashed var(--line)', fontSize: 13.5 }}>
                  <b>{g.area}:</b> {g.description} — <span className="muted">النشاط: {g.requiredActivity}</span>
                </div>
              ))}
              {metrics.openGapsCount === 0 && <div className="mini muted">لا توجد فجوات مفتوحة حاليًا.</div>}
            </div>

            <div className="box" style={{ background: '#faf8ff', borderColor: '#c4b5fd' }}>
              <div style={{ fontWeight: 900, marginBottom: 6, color: '#5b21b6' }}>
                ملخص التقييم السلوكي والمهني ({metrics.behavioral.periodAveragePct != null ? `المتوسط: ${metrics.behavioral.periodAveragePct}%` : 'لم يتم التقييم'})
              </div>
              <div className="mini">
                <b>نقاط القوة السلوكية:</b> {metrics.behavioral.highestCriteria.map((c) => `${c.title} (${c.avg}/5)`).join(' · ') || '—'}
                <br />
                <b>معايير تحتاج تحسين:</b> {metrics.behavioral.improvementCriteria.map((c) => `${c.title} (${c.avg}/5)`).join(' · ') || 'لا يوجد'}
                <br />
                <b>الملاحظات السلوكية:</b> {metrics.behavioral.openNotesCount} مفتوحة · {metrics.behavioral.resolvedNotesCount} معالجة
              </div>
            </div>

            <div className="box" style={{ background: '#fff' }}>
              <div style={{ fontWeight: 900, marginBottom: 8 }}>ملاحظات وتوصيات زيارات مشرف المبيعات ({program.supervisorVisits.length})</div>
              {program.supervisorVisits.map((v) => (
                <div key={v.id} style={{ padding: '8px 0', borderBottom: '1px dashed var(--line)', fontSize: 13.5 }}>
                  <b>{v.date} (اليوم {v.day}) — {v.supervisorName}:</b> {v.supervisorNotes}
                  <div className="mini muted">توجيه للنخبة: {v.mentorDirectives} · إجراءات المتابعة: {v.followUpActions}</div>
                </div>
              ))}
              {program.supervisorVisits.length === 0 && <div className="mini muted">لم تُسجّل زيارات مشرف بعد.</div>}
            </div>
          </div>
        )}

        {/* REPORT 3: Final Comprehensive Report (Includes Escalation for Sales Mgmt if failed 2nd attempt!) */}
        {tab === 'final_comprehensive' && (
          <div style={{ display: 'grid', gap: 12 }}>
            {metrics.journeyStatus === 'failed_admin_decision' && (
              <div className="callout danger">
                <b>تقرير مرفوع لإدارة المبيعات (لم يجتز التأهيل بعد إعادة التقييم):</b> لم يحقق البائع حد الاجتياز (80% فأكثر في كل اختبار بشكل مستقل) في المحاولة الثانية. يُرفع هذا التقرير الشامل لاتخاذ القرار الإداري المناسب ولا يتم اتخاذ أي قرار آلي عبر النظام.
              </div>
            )}

            {/* Independent Exam Results Ledger (Preserving Attempt 1 & Attempt 2 separately) */}
            <div className="box" style={{ background: '#fff' }}>
              <div style={{ fontWeight: 900, marginBottom: 8 }}>نتائج الاختبارات النهائية (حد النجاح 80% مستقلًا لكل اختبار)</div>
              <div className="grid g2" style={{ gap: 10 }}>
                <div className="cert-cell">
                  <span>الاختبار النظري (قسم التدريب والتطوير)</span>
                  <b>
                    المحاولة 1: {program.theoryExamAttempt1 ? `${program.theoryExamAttempt1.score}% (${program.theoryExamAttempt1.passed ? 'اجتاز' : 'لم يجتز'})` : 'لم يُسجّل'}
                  </b>
                  {program.theoryExamAttempt2 && (
                    <div className="mini" style={{ fontWeight: 900, marginTop: 2 }}>
                      إعادة الاختبار (المحاولة 2): {program.theoryExamAttempt2.score}% ({program.theoryExamAttempt2.passed ? 'اجتاز ✓' : 'لم يجتز ✗'})
                    </div>
                  )}
                </div>
                <div className="cert-cell">
                  <span>الاختبار العملي (مشرف المبيعات)</span>
                  <b>
                    المحاولة 1: {program.practicalExamAttempt1 ? `${program.practicalExamAttempt1.score}% (${program.practicalExamAttempt1.passed ? 'اجتاز' : 'لم يجتز'})` : 'لم يُسجّل'}
                  </b>
                  {program.practicalExamAttempt2 && (
                    <div className="mini" style={{ fontWeight: 900, marginTop: 2 }}>
                      إعادة الاختبار (المحاولة 2): {program.practicalExamAttempt2.score}% ({program.practicalExamAttempt2.passed ? 'اجتاز ✓' : 'لم يجتز ✗'})
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Additional Week Summary if applicable */}
            {program.additionalWeek && (
              <div className="box" style={{ background: '#fffbeb', borderColor: '#f59e0b' }}>
                <div style={{ fontWeight: 900 }}>ملخص أسبوع التأهيل الإضافي</div>
                <div className="mini" style={{ marginTop: 4 }}>
                  <b>المسار:</b> {ADDITIONAL_TRACK_LABELS[program.additionalWeek.track]} · <b>أيام التدريب:</b> {program.additionalWeek.totalDays} · <b>تاريخ الإعادة:</b> {program.additionalWeek.reEvalDate}
                </div>
              </div>
            )}

            {/* All 15 Days Status Grid */}
            <div className="box" style={{ background: '#fff' }}>
              <div style={{ fontWeight: 900, marginBottom: 8 }}>ملخص إنجاز الأيام الخمسة عشر</div>
              <div className="grid g3" style={{ gap: 6 }}>
                {CURRICULUM_15.map((d) => {
                  const dm = metrics.dayStatuses[d.day]
                  return (
                    <div key={d.day} className="row between" style={{ padding: '6px 9px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)', fontSize: 12 }}>
                      <span><b>ي{d.day}:</b> {d.title}</span>
                      <span className={`chip ${DAY_STATUS_META[dm.status].chipClass}`} style={{ fontSize: 10.5 }}>
                        {dm.pct}%
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Section 10: Independent Behavioral & Professional Assessment Axis in Final Report */}
            <div className="box" style={{ background: '#faf8ff', borderColor: '#7c3aed', borderWidth: 2 }}>
              <div className="row between" style={{ marginBottom: 8 }}>
                <div style={{ fontWeight: 900, fontSize: 15.5, color: '#5b21b6' }}>
                  محور التقييم السلوكي والمهني (محور مستقل داعم للمتابعة خلال فترة التجربة)
                </div>
                <span className="chip p" style={{ fontSize: 13 }}>
                  المتوسط السلوكي: <b>{metrics.behavioral.periodAveragePct != null ? `${metrics.behavioral.periodAveragePct}%` : 'لم يتم التقييم'}</b> ({metrics.behavioral.evaluatedDaysCount} يومًا مقيّمًا)
                </span>
              </div>

              {/* Per-Criterion Individual Scores (all 8 criteria) */}
              <div className="grid g4" style={{ gap: 7, marginBottom: 10 }}>
                {BEHAVIORAL_CRITERIA_8.map((c) => {
                  const st = metrics.behavioral.perCriterion[c.id]
                  return (
                    <div key={c.id} className="cert-cell" style={{ background: '#fff' }}>
                      <span>{c.title.replace(/^\d+\.\s*/, '')}</span>
                      <b style={{ color: st.avg == null ? '#64748b' : st.avg >= 4 ? '#059669' : st.avg >= 3 ? '#d97706' : '#dc2626' }}>
                        {st.avg != null ? `${st.avg}/5 (${st.pct}%)` : 'لم يُلاحظ'}
                      </b>
                    </div>
                  )
                })}
              </div>

              {/* Evolution & Trend Summary */}
              <div className="mini" style={{ marginBottom: 8 }}>
                <b>مستوى تطور السلوك المهني عبر الأيام:</b>{' '}
                {metrics.behavioral.trendPoints.length >= 2
                  ? `بدأ من ${metrics.behavioral.trendPoints[0].scorePct}% (${metrics.behavioral.trendPoints[0].label}) ووصل إلى ${metrics.behavioral.trendPoints[metrics.behavioral.trendPoints.length - 1].scorePct}% (${metrics.behavioral.trendPoints[metrics.behavioral.trendPoints.length - 1].label}).`
                  : metrics.behavioral.trendPoints.length === 1
                    ? `تم تقييم يوم واحد بنسبة ${metrics.behavioral.trendPoints[0].scorePct}%.`
                    : 'لم يتم التقييم السلوكي بعد.'}
              </div>

              {/* Recorded Notes & Corrective Actions */}
              {metrics.behavioral.historyEntries.some((h) => h.entry.observedSituation.trim() || h.entry.correctiveAction.trim()) && (
                <div style={{ background: '#fff', borderRadius: 12, padding: 10, border: '1px solid #e9d5ff', marginBottom: 8 }}>
                  <b className="mini" style={{ color: '#5b21b6' }}>الملاحظات السلوكية والإجراءات التصحيحية ومدى التحسن:</b>
                  {metrics.behavioral.historyEntries
                    .filter((h) => h.entry.observedSituation.trim() || h.entry.correctiveAction.trim())
                    .map((h) => (
                      <div key={h.key} className="mini" style={{ padding: '5px 0', borderBottom: '1px dashed var(--line)' }}>
                        <b>{h.isAdditional ? `يوم إضافي ${h.day}` : `اليوم ${h.day}`}:</b> {h.entry.observedSituation} — <b>التصحيح:</b> {h.entry.correctiveAction}{' '}
                        {h.entry.followUpNote && <span style={{ color: '#065f46' }}>({h.entry.followUpNote})</span>}
                      </div>
                    ))}
                </div>
              )}

              {/* Supervisor Probation Recommendations */}
              <div className="mini">
                <b>مدى التحسن والاستجابة وتوصيات مشرف المبيعات للمتابعة خلال فترة التجربة:</b>{' '}
                {metrics.effectivePractical?.behavioralSupervisorNotes ||
                  program.supervisorVisits[0]?.behavioralSupervisorNotes ||
                  'الاستمرار في متابعة المؤشرات السلوكية الإيجابية وتعزيز المبادرة والالتزام خلال فترة التجربة.'}
              </div>
            </div>

            {/* Readiness, Incentive & Post-Training Recommendations */}
            <div className="box" style={{ background: '#fff' }}>
              <div className="grid g2" style={{ gap: 10 }}>
                <div className="cert-cell">
                  <span>حالة اعتماد الجاهزية</span>
                  <b>{JOURNEY_STATUS_META[metrics.journeyStatus].label}</b>
                </div>
                <div className="cert-cell">
                  <span>حافز بائع النخبة ({MENTOR_INCENTIVE_SAR} ريال)</span>
                  <b>{INCENTIVE_STATUS_META[metrics.incentiveStatus].label}</b>
                </div>
              </div>
              <div className="mini" style={{ marginTop: 10 }}>
                <b>توصيات ما بعد التأهيل:</b> {program.postTrainingRecommendations || 'متابعة الأداء الميداني وتطوير متوسط القطع والقيمة مع مدير المعرض ومشرف المبيعات.'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
