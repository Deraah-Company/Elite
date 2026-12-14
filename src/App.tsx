import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  Award,
  CheckCircle2,
  FileText,
  FolderOpen,
  LayoutGrid,
  RotateCcw,
  Shield,
  Sparkles,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { EliteDndBoard } from './components/EliteDndBoard'
import { ProgramDetail } from './components/ProgramDetail'
import { AddEliteModal, AddSellerModal } from './components/RegisterModals'
import { ReportsModal15 } from './components/ReportsModal15'
import { MAX_TRAINEES_PER_MENTOR, MENTOR_INCENTIVE_SAR, VOICE_GUIDE_SCRIPT_15 } from './data/curriculum15'
import { computeProgramMetrics, INCENTIVE_STATUS_META, JOURNEY_STATUS_META } from './data/scoring'
import {
  buildInitialPrograms15,
  INITIAL_ELITES,
  INITIAL_LEGACY_6DAY,
  INITIAL_NEW_SELLERS,
  REGIONS,
} from './data/seed'
import type {
  EliteMentor,
  JourneyStatus,
  LegacySixDayRecord,
  NewSeller,
  OnboardingProgram15,
  RegionId,
  UserRoleView,
} from './data/types'

const STORAGE_KEY_15 = 'deraah_onboarding_15day_2027_v1'
const OLD_STORAGE_KEY_6 = 'deraah_onboarding_standalone_v2'

interface PersistedState15 {
  elites: EliteMentor[]
  unassignedSellers: NewSeller[]
  programs: OnboardingProgram15[]
  legacySixDayRecords: LegacySixDayRecord[]
}

function migrateOldSixDayIfAny(): LegacySixDayRecord[] {
  const migrated: LegacySixDayRecord[] = []
  try {
    const oldRaw = localStorage.getItem(OLD_STORAGE_KEY_6)
    if (oldRaw) {
      const parsed = JSON.parse(oldRaw) as { programs?: Array<Record<string, unknown>> }
      if (Array.isArray(parsed.programs)) {
        for (const p of parsed.programs) {
          migrated.push({
            id: `MIG6-${String(p.id || Math.random())}`,
            programVersion: '6-day-legacy',
            newEmpNo: String(p.newEmpNo || '—'),
            newName: `${String(p.newName || 'متدرب سابق')} (سجل محفوظ من 6 أيام)`,
            regionName: String(p.regionName || '—'),
            showroomName: String(p.showroomName || '—'),
            eliteName: String(p.eliteName || '—'),
            supervisorName: String(p.supervisorName || '—'),
            startDate: String(p.startDate || '—'),
            endDate: String(p.startDate || '—'),
            status: p.status === 'passed' ? 'passed' : p.status === 'extended' ? 'extended_passed' : 'not_passed',
            finalScore: Number(p.finalExamScore || 0),
            dailyAvg: 0,
            supervisorScore: null,
            completedItems: Object.keys((p.taskProgress as Record<string, unknown>) || {}).length,
            totalItems: 34,
            notes: 'تم ترحيله تلقائيًا كسجل تاريخي منفصل عند التحديث إلى برنامج الـ 15 يومًا.',
          })
        }
      }
    }
  } catch {
    // ignore malformed legacy data
  }
  return migrated
}

function loadState(): PersistedState15 {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_15)
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState15
      if (Array.isArray(parsed.elites) && Array.isArray(parsed.programs)) {
        return {
          ...parsed,
          legacySixDayRecords: Array.isArray(parsed.legacySixDayRecords)
            ? parsed.legacySixDayRecords
            : INITIAL_LEGACY_6DAY,
        }
      }
    }
  } catch {
    // fallback to seed
  }
  const migrated = migrateOldSixDayIfAny()
  return {
    elites: INITIAL_ELITES,
    unassignedSellers: INITIAL_NEW_SELLERS,
    programs: buildInitialPrograms15(),
    legacySixDayRecords: [...INITIAL_LEGACY_6DAY, ...migrated],
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState15>(loadState)
  const [activeProgramId, setActiveProgramId] = useState<string | null>(null)
  const [mainSection, setMainSection] = useState<'all' | 'programs' | 'assign' | 'legacy'>('all')
  const [roleView, setRoleView] = useState<UserRoleView>('all')
  const [progRegionFilter, setProgRegionFilter] = useState<RegionId | 'all'>('all')
  const [progStatusFilter, setProgStatusFilter] = useState<JourneyStatus | 'all'>('all')
  const [reportProgramId, setReportProgramId] = useState<string | null>(null)
  const [showAddSeller, setShowAddSeller] = useState(false)
  const [showAddElite, setShowAddElite] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [toast, setToast] = useState<{ msg: string; actionLabel?: string; action?: () => void } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_15, JSON.stringify(state))
    } catch {
      // ignore storage quota errors
    }
  }, [state])

  function notify(msg: string, actionLabel?: string, action?: () => void) {
    setToast({ msg, actionLabel, action })
    window.clearTimeout((window as unknown as { __t?: number }).__t)
    ;(window as unknown as { __t?: number }).__t = window.setTimeout(() => setToast(null), 5000)
  }

  function toggleVoiceGuide() {
    if (!('speechSynthesis' in window)) {
      notify('المتصفح لا يدعم القراءة الصوتية المباشرة — يمكنك استعراض دليل المراحل من الصفحة.')
      return
    }
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(VOICE_GUIDE_SCRIPT_15)
    utter.lang = 'ar-SA'
    utter.rate = 0.96
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  function handleResetDemo() {
    setState({
      elites: INITIAL_ELITES,
      unassignedSellers: INITIAL_NEW_SELLERS,
      programs: buildInitialPrograms15(),
      legacySixDayRecords: INITIAL_LEGACY_6DAY,
    })
    setActiveProgramId(null)
    notify('تمت إعادة ضبط البيانات التجريبية لبرنامج الـ 15 يومًا')
  }

  function handleAddSeller(seller: NewSeller) {
    setState((prev) => ({
      ...prev,
      unassignedSellers: [seller, ...prev.unassignedSellers],
    }))
    notify(`تمت إضافة البائع الجديد «${seller.name}» لقائمة السحب والإفلات ✓`)
  }

  function handleAddElite(elite: EliteMentor) {
    setState((prev) => ({
      ...prev,
      elites: [elite, ...prev.elites],
    }))
    notify(`تم تسجيل بائع النخبة المدرب «${elite.name}» (${elite.showroomName}) ✓`)
  }

  function handleAssign(sellerEmpNo: string, eliteEmpNo: string) {
    const seller = state.unassignedSellers.find((s) => s.empNo === sellerEmpNo)
    const elite = state.elites.find((e) => e.empNo === eliteEmpNo)
    if (!seller || !elite) return

    const now = new Date()
    const todayStr = now.toISOString().slice(0, 10)
    const dateTimeStr = now.toISOString().slice(0, 16).replace('T', ' ')
    const newId = `OB15-${Date.now().toString().slice(-5)}`

    const newProgram: OnboardingProgram15 = {
      id: newId,
      programVersion: '15-day-2027',
      newEmpNo: seller.empNo,
      newName: seller.name,
      homeShowroom: seller.homeShowroom,
      regionId: elite.regionId,
      regionName: elite.regionName,
      hireDate: seller.hireDate,
      eliteEmpNo: elite.empNo,
      eliteName: elite.name,
      showroomCode: elite.showroomCode,
      showroomName: elite.showroomName,
      storeManagerName: elite.storeManagerName,
      supervisorName: elite.supervisorName,
      startDate: todayStr,
      currentDay: 1,
      started: false, // Starts strictly in "لم يبدأ التأهيل" until Day 1 activity begins!
      taskProgress: {},
      academyProgress: {},
      dailyEvals: {},
      day14TrialReady: false,
      day14TrialNotes: '',
      gaps: [],
      theoryExamAttempt1: null,
      practicalExamAttempt1: null,
      additionalWeek: null,
      theoryExamAttempt2: null,
      practicalExamAttempt2: null,
      certifiedAt: null,
      postTrainingRecommendations: '',
      incentiveApproved: false,
      supervisorVisits: [],
      followUpLog: [
        {
          id: `FL15-START-${Date.now().toString().slice(-5)}`,
          date: dateTimeStr,
          day: 1,
          category: 'program_assigned',
          title: 'إسناد البائع الجديد وفتح رحلة الـ 15 يومًا',
          summary: `إسناد ${seller.name} للنخبة ${elite.name} في ${elite.showroomName}.`,
          details: `البائع الجديد: ${seller.name} (${seller.empNo})\nالمعرض المحدد بعد التأهيل: ${seller.homeShowroom}\nبائع النخبة المدرب: ${elite.name}\nمدير المعرض: ${elite.storeManagerName}\nمشرف المبيعات: ${elite.supervisorName}`,
          author: 'قسم التدريب والتطوير',
          authorRole: 'training',
          severity: 'info',
        },
      ],
    }

    setState((prev) => ({
      ...prev,
      unassignedSellers: prev.unassignedSellers.filter((s) => s.empNo !== sellerEmpNo),
      programs: [newProgram, ...prev.programs],
    }))

    notify(
      `تم إسناد «${seller.name}» للنخبة «${elite.name}» — جاهز لبدء رحلة الـ 15 يومًا`,
      'فتح الرحلة ←',
      () => setActiveProgramId(newId)
    )
  }

  function handleUpdateProgram(updated: OnboardingProgram15, toastMsg?: string) {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.map((p) => (p.id === updated.id ? updated : p)),
    }))
    if (toastMsg) notify(toastMsg)
  }

  const activeProgram = useMemo(
    () => state.programs.find((p) => p.id === activeProgramId) || null,
    [state.programs, activeProgramId]
  )

  const reportProgram = useMemo(
    () => state.programs.find((p) => p.id === reportProgramId) || null,
    [state.programs, reportProgramId]
  )

  const stats = useMemo(() => {
    const evaluated = state.programs.map((p) => ({ p, m: computeProgramMetrics(p) }))
    return {
      total: state.programs.length,
      ready: evaluated.filter((x) => x.m.journeyStatus === 'passed_ready').length,
      inProgress: evaluated.filter((x) =>
        ['not_started', 'in_progress', 'awaiting_final_eval'].includes(x.m.journeyStatus)
      ).length,
      additional: evaluated.filter((x) =>
        ['in_additional_training', 'awaiting_re_eval'].includes(x.m.journeyStatus)
      ).length,
      adminDecision: evaluated.filter((x) => x.m.journeyStatus === 'failed_admin_decision').length,
      waiting: state.unassignedSellers.length,
      legacy: state.legacySixDayRecords.length,
    }
  }, [state.programs, state.unassignedSellers, state.legacySixDayRecords])

  const filteredPrograms = useMemo(() => {
    return state.programs.filter((p) => {
      if (progRegionFilter !== 'all' && p.regionId !== progRegionFilter) return false
      if (progStatusFilter !== 'all') {
        const m = computeProgramMetrics(p)
        if (m.journeyStatus !== progStatusFilter) return false
      }
      return true
    })
  }, [state.programs, progRegionFilter, progStatusFilter])

  return (
    <div>
      {/* Sticky Branded Topbar */}
      <header className="topnav">
        <div className="topnav-inner">
          <div className="brand-inline" onClick={() => setActiveProgramId(null)}>
            <div className="brand-badge">د</div>
            <div>
              <b>منصة تأهيل البائع الجديد · 15 يومًا</b>
              <small>أكاديمية درعه 2027 · التأهيل الميداني مع بائعي النخبة</small>
            </div>
          </div>

          <div className="nav-pills">
            {activeProgram ? (
              <button className="nav-pill on" onClick={() => setActiveProgramId(null)}>
                <LayoutGrid size={15} /> الرئيسية
              </button>
            ) : (
              <>
                <button className={`nav-pill ${mainSection === 'all' ? 'on' : ''}`} onClick={() => setMainSection('all')}>
                  <LayoutGrid size={15} /> الكل
                </button>
                <button className={`nav-pill ${mainSection === 'programs' ? 'on' : ''}`} onClick={() => setMainSection('programs')}>
                  <Users size={15} /> رحلات الـ 15 يومًا ({stats.total})
                </button>
                <button className={`nav-pill ${mainSection === 'assign' ? 'on' : ''}`} onClick={() => setMainSection('assign')}>
                  <Sparkles size={15} /> كروت النخبة ({stats.waiting})
                </button>
                <button className={`nav-pill ${mainSection === 'legacy' ? 'on' : ''}`} onClick={() => setMainSection('legacy')}>
                  <Archive size={15} /> أرشيف 6 أيام ({stats.legacy})
                </button>
              </>
            )}

            {/* UI Role Separation Selector (Section 17 — honest frontend view switcher) */}
            <select
              className="nav-role-select"
              value={roleView}
              onChange={(e) => setRoleView(e.target.value as UserRoleView)}
              title="تبديل منظور الدور على مستوى الواجهة"
            >
              <option value="all">الدور: عرض شامل</option>
              <option value="elite">الدور: بائع النخبة المدرب</option>
              <option value="supervisor">الدور: مشرف المبيعات</option>
              <option value="training">الدور: قسم التدريب والتطوير</option>
            </select>

            <button className="nav-pill gold" onClick={() => setShowAddSeller(true)}>
              <UserPlus size={15} /> + بائع جديد
            </button>
            <button className="nav-pill magenta" onClick={() => setShowAddElite(true)}>
              <Award size={15} /> + مدرب نخبة
            </button>
            <button className="nav-pill" onClick={handleResetDemo} title="إعادة ضبط البيانات التجريبية" style={{ padding: '7px 10px' }}>
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </header>

      {activeProgram ? (
        <ProgramDetail
          program={activeProgram}
          elites={state.elites}
          roleView={roleView}
          onBack={() => setActiveProgramId(null)}
          onUpdateProgram={handleUpdateProgram}
        />
      ) : (
        <>
          {/* Hero Section */}
          <section className="band plum">
            <div className="wrap">
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <span className="kicker">★ أكاديمية درعه 2027 · رحلة التأهيل الميداني المطوّرة</span>
                  <h1 className="mega">15 يومًا مع النخبة</h1>
                  <p className="lead">
                    رحلة تأهيل ميداني متكاملة من 15 يومًا (5 مراحل تدريبية) مع إمكانية أسبوع تأهيل إضافي لمعالجة الفجوات. لا يُعتمد البائع «جاهزًا للبيع» إلا بعد اجتياز الاختبار النظري (قسم التدريب ≥ 80%) والاختبار العملي (مشرف المبيعات ≥ 80%) بشكل مستقل.
                  </p>
                </div>
                <div className="row" style={{ gap: 8, marginTop: 10 }}>
                  <button className="btn gold" onClick={() => setShowAddSeller(true)}>
                    <UserPlus size={17} /> إضافة بائع جديد
                  </button>
                  <button className="btn" onClick={() => setShowAddElite(true)}>
                    <Award size={17} /> تسجيل مدرب نخبة
                  </button>
                </div>
              </div>

              <div className="row" style={{ marginTop: 18, gap: 10 }}>
                <span className="sticker">{stats.total} رحلة (15 يومًا)</span>
                <span className="sticker mint">✓ {stats.ready} جاهز للبيع</span>
                <span className="sticker gold">⏳ {stats.additional} في التأهيل الإضافي</span>
                <span className="sticker">بانتظار الإسناد: {stats.waiting}</span>
                {stats.adminDecision > 0 && (
                  <span className="sticker red">قرار إداري: {stats.adminDecision}</span>
                )}
              </div>
            </div>
            <svg className="wave" viewBox="0 0 1440 46" preserveAspectRatio="none" aria-hidden>
              <path d="M0 22 C 120 4, 240 40, 360 22 S 600 4, 720 22 960 40, 1080 22 1320 4, 1440 22 V46 H0Z" fill="var(--cream)" />
            </svg>
          </section>

          <main className="wrap main-pad">
            {/* Honest Data Privacy & Static Permissions Notice (Section 17) */}
            <div
              className="row between"
              style={{
                marginTop: 14,
                padding: '9px 14px',
                borderRadius: 14,
                background: '#fff',
                border: '1.5px solid var(--line)',
                fontSize: 12.5,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted)', fontWeight: 700 }}>
                <Shield size={15} color="var(--teal)" />
                <b>تنويه حماية البيانات:</b> جميع الأسماء والأرقام المعروضة بيانات تجريبية غير حقيقية محفوظة محليًا في متصفحك. فصل الأدوار متاح على مستوى الواجهة فقط، ولا يتوفر نظام مصادقة خلفي أو ربط مباشر مع ERM على GitHub Pages.
              </span>
              <span className="chip b" style={{ fontSize: 11 }}>حد النخبة: {MAX_TRAINEES_PER_MENTOR} متدربين · الحافز: {MENTOR_INCENTIVE_SAR} ريال</span>
            </div>

            {/* Section 1: Active 15-Day Journeys Cards */}
            {(mainSection === 'all' || mainSection === 'programs') && (
              <section style={{ marginTop: 22 }}>
                <div className="row between" style={{ marginBottom: 12 }}>
                  <div>
                    <h2 className="h2" style={{ margin: '0 0 4px' }}>
                      <Users size={26} color="var(--magenta)" /> رحلات تأهيل البائعين الجدد – برنامج الـ 15 يومًا ({filteredPrograms.length})
                    </h2>
                    <div className="muted mini">
                      يعرض كل كارت بوضوح وفصل تام: الأيام المكتملة من 15، نسبة إنجاز المهام، الفجوات المفتوحة، وحالة كل من الاختبار النظري والعملي بشكل مستقل.
                    </div>
                  </div>

                  <div className="row" style={{ gap: 8 }}>
                    <select
                      className="input sm"
                      style={{ width: 165 }}
                      value={progRegionFilter}
                      onChange={(e) => setProgRegionFilter(e.target.value as RegionId | 'all')}
                    >
                      <option value="all">كل الأقاليم</option>
                      {REGIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>

                    <select
                      className="input sm"
                      style={{ width: 225 }}
                      value={progStatusFilter}
                      onChange={(e) => setProgStatusFilter(e.target.value as JourneyStatus | 'all')}
                    >
                      <option value="all">كل حالات التأهيل (7 حالات)</option>
                      {(Object.keys(JOURNEY_STATUS_META) as JourneyStatus[]).map((k) => (
                        <option key={k} value={k}>{JOURNEY_STATUS_META[k].label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid g3">
                  {filteredPrograms.map((p) => {
                    const m = computeProgramMetrics(p)
                    const st = JOURNEY_STATUS_META[m.journeyStatus]
                    const inc = INCENTIVE_STATUS_META[m.incentiveStatus]
                    return (
                      <div
                        key={p.id}
                        className={`prog-card ${m.isReadyForSales ? 'status-pass' : m.journeyStatus === 'failed_admin_decision' ? 'status-critical' : ''}`}
                      >
                        <div className="row between">
                          <span className={`chip ${st.chipClass}`}>{st.label}</span>
                          <span className="mini muted">بدأ {p.startDate}</span>
                        </div>

                        <div>
                          <div className="row between" style={{ alignItems: 'baseline' }}>
                            <div className="h3" style={{ margin: '2px 0' }}>{p.newName}</div>
                            <span className="chip b" style={{ fontSize: 11 }}>{p.newEmpNo}</span>
                          </div>
                          <div className="mini muted" style={{ lineHeight: 1.55 }}>
                            النخبة: <b style={{ color: 'var(--ink)' }}>{p.eliteName}</b> · {p.showroomName}
                            <br />
                            {p.regionName} · مدير المعرض: {p.storeManagerName} · المشرف: {p.supervisorName}
                          </div>
                        </div>

                        {/* Separated Metrics inside Card (Tasks vs Independent Exams!) */}
                        <div style={{ background: '#fff', border: '1.5px solid var(--line)', borderRadius: 14, padding: '10px 12px', display: 'grid', gap: 6 }}>
                          <div className="row between mini">
                            <span>اليوم <b>{p.currentDay}/15</b> · المكتمل <b>{m.completedDaysCount}/15</b></span>
                            <b style={{ color: '#1d4ed8' }}>المهام: {m.taskCompletionPct}%</b>
                          </div>
                          <div style={{ height: 7, background: '#efe3d3', borderRadius: 7, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${m.taskCompletionPct}%`, background: '#2563eb' }} />
                          </div>
                          <div className="row between mini" style={{ paddingTop: 4, borderTop: '1px dashed var(--line)' }}>
                            <span>
                              النظري:{' '}
                              <b style={{ color: m.theoryStatus === 'passed' ? '#059669' : m.theoryStatus === 'failed' ? '#dc2626' : 'var(--muted)' }}>
                                {m.effectiveTheory ? `${m.effectiveTheory.score}%` : 'لم يُسجّل'}
                              </b>
                            </span>
                            <span>
                              العملي:{' '}
                              <b style={{ color: m.practicalStatus === 'passed' ? '#059669' : m.practicalStatus === 'failed' ? '#dc2626' : 'var(--muted)' }}>
                                {m.effectivePractical ? `${m.effectivePractical.score}%` : 'لم يُسجّل'}
                              </b>
                            </span>
                            <span>
                              السلوك:{' '}
                              <b style={{ color: '#6d28d9' }}>
                                {m.behavioral.periodAveragePct != null ? `${m.behavioral.periodAveragePct}%` : 'لم يُقيّم'}
                              </b>
                            </span>
                          </div>
                        </div>

                        {m.behavioral.alerts.length > 0 && (
                          <div className="callout" style={{ padding: '6px 10px', fontSize: 12, borderColor: '#f59e0b', background: '#fff7ed', color: '#9a3412' }}>
                            ⚠️ <b>ملاحظة سلوكية تحتاج إلى متابعة ({m.behavioral.alerts.length})</b>
                          </div>
                        )}

                        {/* Strengths & Open Gaps */}
                        <div className={`outside-issues ${m.openGapsCount === 0 ? 'clean' : ''}`}>
                          <div className="outside-issues-title">
                            {m.openGapsCount === 0 ? (
                              <><CheckCircle2 size={14} /> لا توجد فجوات مفتوحة</>
                            ) : (
                              <>فجوات تدريبية مفتوحة ({m.openGapsCount}):</>
                            )}
                          </div>
                          {m.openGapsCount > 0 ? (
                            <div className="issue-pills">
                              {p.gaps
                                .filter((g) => g.status !== 'resolved')
                                .slice(0, 2)
                                .map((g) => (
                                  <span key={g.id} className="issue-pill">{g.area}</span>
                                ))}
                            </div>
                          ) : m.strengths.length > 0 ? (
                            <div className="mini" style={{ color: '#065f46', fontWeight: 700 }}>
                              قوة: {m.strengths[0]}
                            </div>
                          ) : null}
                        </div>

                        <div className="row between mini muted">
                          <span>حافز النخبة (400 ر.س): <b style={{ color: 'var(--ink)' }}>{inc.label}</b></span>
                        </div>

                        <div className="row between" style={{ gap: 8, marginTop: 'auto' }}>
                          <button className="btn sm" style={{ flex: 1 }} onClick={() => setActiveProgramId(p.id)}>
                            <FolderOpen size={15} /> فتح رحلة الـ 15 يومًا
                          </button>
                          <button className="btn alt sm" onClick={() => setReportProgramId(p.id)}>
                            <FileText size={15} /> التقارير
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            {/* Section 2: Elite Mentors Cards + Drag & Drop Assignment */}
            {(mainSection === 'all' || mainSection === 'assign') && (
              <div style={{ marginTop: 32 }}>
                <EliteDndBoard
                  elites={state.elites}
                  unassignedSellers={state.unassignedSellers}
                  programs={state.programs}
                  onAssign={handleAssign}
                  onOpenProgram={(id) => setActiveProgramId(id)}
                  onOpenAddSeller={() => setShowAddSeller(true)}
                  onOpenAddElite={() => setShowAddElite(true)}
                />
              </div>
            )}

            {/* Section 3: Separate Historical Archive for Legacy 6-Day Records (Section 2 & Scenario 15) */}
            {(mainSection === 'all' || mainSection === 'legacy') && (
              <section style={{ marginTop: 38 }}>
                <div className="box" style={{ background: '#f8fafc', borderColor: '#cbd5e1' }}>
                  <div className="row between" style={{ marginBottom: 10 }}>
                    <div>
                      <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Archive size={20} color="#475569" /> السجلات التاريخية المنفصلة — برنامج الستة أيام السابق ({state.legacySixDayRecords.length})
                      </div>
                      <div className="mini muted">
                        سجلات تاريخية محفوظة للقراءة فقط لمتدربي برنامج الستة أيام السابق؛ منفصلة بالكامل عن إحصائيات وحسابات برنامج الـ 15 يومًا الجديد.
                      </div>
                    </div>
                    <span className="chip">أرشيف تاريخي · قراءة فقط</span>
                  </div>

                  <div className="grid g2" style={{ gap: 12 }}>
                    {state.legacySixDayRecords.map((rec) => (
                      <div key={rec.id} style={{ background: '#fff', border: '1.5px solid #cbd5e1', borderRadius: 16, padding: 14 }}>
                        <div className="row between">
                          <b>{rec.newName}</b>
                          <span className={`chip ${rec.status === 'passed' || rec.status === 'extended_passed' ? 'g' : 'r'}`}>
                            {rec.status === 'passed' ? 'تخرّج (6 أيام)' : rec.status === 'extended_passed' ? 'تخرّج بعد تمديد' : 'لم يجتز'}
                          </span>
                        </div>
                        <div className="mini muted" style={{ marginTop: 4 }}>
                          الرقم: {rec.newEmpNo} · {rec.regionName} · {rec.showroomName}
                          <br />
                          بائع النخبة: <b>{rec.eliteName}</b> · المشرف: <b>{rec.supervisorName}</b> · الفترة: {rec.startDate} إلى {rec.endDate}
                        </div>
                        <div className="row mini" style={{ gap: 8, marginTop: 8 }}>
                          <span className="chip b">النتيجة السابقة: {rec.finalScore}%</span>
                          <span className="chip">البنود: {rec.completedItems}/{rec.totalItems}</span>
                        </div>
                        <div className="mini muted" style={{ marginTop: 6 }}>{rec.notes}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </main>
        </>
      )}

      {/* Floating "اسمع الشرح" Voice Guide Button (Section 15) */}
      <button
        type="button"
        className={`voicebtn noprint ${speaking ? 'on' : ''}`}
        onClick={toggleVoiceGuide}
        title="اسمع شرح رحلة التأهيل الجديدة (15 يومًا)"
      >
        {speaking ? <VolumeX size={16} /> : <Volume2 size={16} />}{' '}
        {speaking ? 'إيقاف الشرح' : 'اسمع الشرح'}
      </button>

      {/* Modals */}
      {showAddSeller && <AddSellerModal onClose={() => setShowAddSeller(false)} onAdd={handleAddSeller} />}
      {showAddElite && <AddEliteModal onClose={() => setShowAddElite(false)} onAdd={handleAddElite} />}
      {reportProgram && (
        <ReportsModal15
          program={reportProgram}
          metrics={computeProgramMetrics(reportProgram)}
          onClose={() => setReportProgramId(null)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="toast">
          <span>{toast.msg}</span>
          {toast.actionLabel && toast.action && (
            <button
              className="btn gold sm"
              onClick={() => {
                toast.action?.()
                setToast(null)
              }}
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
