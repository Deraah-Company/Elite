import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  FileText,
  FolderOpen,
  LayoutGrid,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react'
import { EliteDndBoard } from './components/EliteDndBoard'
import { FullReportModal } from './components/FullReportModal'
import { ProgramDetail } from './components/ProgramDetail'
import { ReadinessGauge } from './components/ReadinessGauge'
import { AddEliteModal, AddSellerModal } from './components/RegisterModals'
import { computeProgramScore } from './data/scoring'
import { buildInitialPrograms, INITIAL_ELITES, INITIAL_NEW_SELLERS, REGIONS } from './data/seed'
import type { EliteMentor, NewSeller, OnboardingProgram, RegionId } from './data/types'

const STORAGE_KEY = 'deraah_onboarding_standalone_v2'

interface PersistedState {
  elites: EliteMentor[]
  unassignedSellers: NewSeller[]
  programs: OnboardingProgram[]
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState
      if (Array.isArray(parsed.elites) && Array.isArray(parsed.programs)) {
        return parsed
      }
    }
  } catch {
    // fallback to seed
  }
  return {
    elites: INITIAL_ELITES,
    unassignedSellers: INITIAL_NEW_SELLERS,
    programs: buildInitialPrograms(),
  }
}

const STATUS_META: Record<OnboardingProgram['status'], [string, string]> = {
  active: ['جارٍ', 'm'],
  extended: ['تمديد 3 أيام', 'y'],
  passed: ['تخرّج 🎉', 'g'],
  failed: ['لم يجتز', 'r'],
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadState)
  const [activeProgramId, setActiveProgramId] = useState<string | null>(null)
  const [mainSection, setMainSection] = useState<'all' | 'assign' | 'programs'>('all')
  const [progRegionFilter, setProgRegionFilter] = useState<RegionId | 'all'>('all')
  const [progStatusFilter, setProgStatusFilter] = useState<'all' | 'below80' | 'passing' | 'extended'>('all')
  const [reportProgramId, setReportProgramId] = useState<string | null>(null)
  const [showAddSeller, setShowAddSeller] = useState(false)
  const [showAddElite, setShowAddElite] = useState(false)
  const [toast, setToast] = useState<{ msg: string; actionLabel?: string; action?: () => void } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore storage quota errors
    }
  }, [state])

  function notify(msg: string, actionLabel?: string, action?: () => void) {
    setToast({ msg, actionLabel, action })
    window.clearTimeout((window as unknown as { __t?: number }).__t)
    ;(window as unknown as { __t?: number }).__t = window.setTimeout(() => setToast(null), 5000)
  }

  function handleResetDemo() {
    const fresh: PersistedState = {
      elites: INITIAL_ELITES,
      unassignedSellers: INITIAL_NEW_SELLERS,
      programs: buildInitialPrograms(),
    }
    setState(fresh)
    setActiveProgramId(null)
    notify('تمت إعادة ضبط البيانات التجريبية بنجاح')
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
    notify(`تم تسجيل مدرب النخبة «${elite.name}» (${elite.showroomName}) ✓`)
  }

  function handleAssign(sellerEmpNo: string, eliteEmpNo: string) {
    const seller = state.unassignedSellers.find((s) => s.empNo === sellerEmpNo)
    const elite = state.elites.find((e) => e.empNo === eliteEmpNo)
    if (!seller || !elite) return

    const now = new Date()
    const todayStr = now.toISOString().slice(0, 10)
    const dateTimeStr = now.toISOString().slice(0, 16).replace('T', ' ')
    const newId = `OB-${Date.now().toString().slice(-5)}`

    const newProgram: OnboardingProgram = {
      id: newId,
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
      supervisorName: elite.supervisorName,
      startDate: todayStr,
      currentDay: 1,
      totalDays: 6,
      status: 'active',
      wasExtended: false,
      invoices: 0,
      finalExamScore: null,
      practicalScore: null,
      taskProgress: {},
      dailyEvaluations: {},
      supervisorVisits: [],
      followUpLog: [
        {
          id: `FL-START-${Date.now().toString().slice(-5)}`,
          date: dateTimeStr,
          day: 1,
          category: 'program_assigned',
          title: 'إسناد البائع الجديد لبائع النخبة وبدء برنامج 6 أيام',
          summary: `تم سحب وإسناد ${seller.name} للنخبة ${elite.name} في ${elite.showroomName}.`,
          details: `البائع الجديد: ${seller.name} (فرعه الأصلي: ${seller.homeShowroom})\nبائع النخبة: ${elite.name} (${elite.showroomName})\nالمشرف المباشر: ${elite.supervisorName}`,
          author: 'مسؤول التدريب',
          authorRole: 'trainer',
          scoreImpact: 0,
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
      `تم إسناد «${seller.name}» إلى النخبة «${elite.name}» وبدء برنامج 6 أيام!`,
      'فتح الملف ←',
      () => setActiveProgramId(newId)
    )
  }

  function handleUpdateProgram(updated: OnboardingProgram, toastMsg?: string) {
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
    const scored = state.programs.map((p) => ({ p, s: computeProgramScore(p) }))
    return {
      total: state.programs.length,
      passing: scored.filter((x) => x.s.finalScore >= 80).length,
      below80: scored.filter((x) => x.s.finalScore < 80 && x.p.status !== 'passed').length,
      extended: state.programs.filter((p) => p.status === 'extended').length,
      waiting: state.unassignedSellers.length,
    }
  }, [state.programs, state.unassignedSellers])

  const filteredPrograms = useMemo(() => {
    return state.programs.filter((p) => {
      if (progRegionFilter !== 'all' && p.regionId !== progRegionFilter) return false
      const sc = computeProgramScore(p)
      if (progStatusFilter === 'below80') return sc.finalScore < 80
      if (progStatusFilter === 'passing') return sc.finalScore >= 80
      if (progStatusFilter === 'extended') return p.status === 'extended'
      return true
    })
  }, [state.programs, progRegionFilter, progStatusFilter])

  return (
    <div>
      {/* Sticky Branded Top Navigation */}
      <header className="topnav">
        <div className="topnav-inner">
          <div className="brand-inline" onClick={() => setActiveProgramId(null)}>
            <div className="brand-badge">د</div>
            <div>
              <b>برنامج البائع الجديد · 6 أيام مع النخبة</b>
              <small>أكاديمية درعه · منظومة التأهيل والتقييم السلوكي والعلمي</small>
            </div>
          </div>

          <div className="nav-pills">
            {activeProgram ? (
              <button className="nav-pill on" onClick={() => setActiveProgramId(null)}>
                <LayoutGrid size={15} /> الرئيسية
              </button>
            ) : (
              <>
                <button
                  className={`nav-pill ${mainSection === 'all' ? 'on' : ''}`}
                  onClick={() => setMainSection('all')}
                >
                  <LayoutGrid size={15} /> الكل
                </button>
                <button
                  className={`nav-pill ${mainSection === 'assign' ? 'on' : ''}`}
                  onClick={() => setMainSection('assign')}
                >
                  <Sparkles size={15} /> كروت النخبة والسحب ({stats.waiting})
                </button>
                <button
                  className={`nav-pill ${mainSection === 'programs' ? 'on' : ''}`}
                  onClick={() => setMainSection('programs')}
                >
                  <Users size={15} /> البرامج النشطة ({stats.total})
                </button>
              </>
            )}

            <button className="nav-pill gold" onClick={() => setShowAddSeller(true)}>
              <UserPlus size={15} /> + بائع جديد
            </button>
            <button className="nav-pill magenta" onClick={() => setShowAddElite(true)}>
              <Award size={15} /> + مدرب نخبة
            </button>
            <button
              className="nav-pill"
              onClick={handleResetDemo}
              title="إعادة ضبط البيانات التجريبية"
              style={{ padding: '7px 10px' }}
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content or Trainee Detail View */}
      {activeProgram ? (
        <ProgramDetail
          program={activeProgram}
          elites={state.elites}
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
                  <span className="kicker">★ الإصدار المطوّر · التقييم السلوكي والعلمي</span>
                  <h1 className="mega">6 أيام مع النخبة</h1>
                  <p className="lead">
                    تأهيل البائع الجديد ميدانيًا مع نخبة درعه: سحب وإفلات حسب الإقليم، تقييم يومي منفرد بعبارات سلوكية واضحة (مع نموذج علاجي مختلف لأيام التمديد الثلاثة)، زيارة مشرف علمية مستقلة، مؤشر اجتياز حي لحد 80%، وسجل متابعة مؤثر مباشرة على النتيجة النهائية.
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
                <span className="sticker">{stats.total} برامج قائمة</span>
                <span className="sticker mint">✓ {stats.passing} مؤهل للتخرّج (≥ 80%)</span>
                <span className="sticker red">⚠️ {stats.below80} أقل من 80% (يحتاج تدخّل)</span>
                <span className="sticker gold">⏳ {stats.waiting} بائع جديد بانتظار الإسناد</span>
              </div>
            </div>
            <svg className="wave" viewBox="0 0 1440 46" preserveAspectRatio="none" aria-hidden>
              <path d="M0 22 C 120 4, 240 40, 360 22 S 600 4, 720 22 960 40, 1080 22 1320 4, 1440 22 V46 H0Z" fill="var(--cream)" />
            </svg>
          </section>

          <main className="wrap main-pad">
            {/* Section 1: Region-filtered Elite Mentors Cards with Drag-and-Drop */}
            {(mainSection === 'all' || mainSection === 'assign') && (
              <EliteDndBoard
                elites={state.elites}
                unassignedSellers={state.unassignedSellers}
                programs={state.programs}
                onAssign={handleAssign}
                onOpenProgram={(id) => setActiveProgramId(id)}
                onOpenAddSeller={() => setShowAddSeller(true)}
                onOpenAddElite={() => setShowAddElite(true)}
              />
            )}

            {/* Section 2: Active Programs Cards (with Outside Weaknesses + Live 80% Gauge + Full Report) */}
            {(mainSection === 'all' || mainSection === 'programs') && (
              <section style={{ marginTop: 34 }}>
                <div className="row between" style={{ marginBottom: 12 }}>
                  <div>
                    <h2 className="h2" style={{ margin: '0 0 4px' }}>
                      <Users size={26} color="var(--magenta)" /> البرامج الجارية ومؤشرات الاجتياز والملاحظات ({filteredPrograms.length})
                    </h2>
                    <div className="muted mini">
                      تظهر نسبة الاجتياز الحية (حد النجاح 80%) وأبرز نقاط الضعف والملاحظات مباشرة على الكارت من الخارج قبل الدخول للتفاصيل أو التقرير الكامل.
                    </div>
                  </div>

                  <div className="row" style={{ gap: 8 }}>
                    <select
                      className="input sm"
                      style={{ width: 170 }}
                      value={progRegionFilter}
                      onChange={(e) => setProgRegionFilter(e.target.value as RegionId | 'all')}
                    >
                      <option value="all">كل الأقاليم</option>
                      {REGIONS.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>

                    <select
                      className="input sm"
                      style={{ width: 180 }}
                      value={progStatusFilter}
                      onChange={(e) => setProgStatusFilter(e.target.value as typeof progStatusFilter)}
                    >
                      <option value="all">كل الحالات</option>
                      <option value="below80">أقل من 80% (تنبيه)</option>
                      <option value="passing">مؤهل للتخرّج (≥ 80%)</option>
                      <option value="extended">تمديد 3 أيام</option>
                    </select>
                  </div>
                </div>

                <div className="grid g3">
                  {filteredPrograms.map((p) => {
                    const sc = computeProgramScore(p)
                    const cardTone =
                      sc.finalScore >= 80
                        ? 'status-pass'
                        : sc.finalScore < 65
                          ? 'status-critical'
                          : ''
                    const topIssues = sc.outsideWarnings.slice(0, 3)
                    const remainingIssues = Math.max(0, sc.outsideWarnings.length - 3)

                    return (
                      <div key={p.id} className={`prog-card ${cardTone}`}>
                        <div className="row between">
                          <div className="row" style={{ gap: 6 }}>
                            <span className={`chip ${STATUS_META[p.status][1]}`}>
                              {STATUS_META[p.status][0]}
                            </span>
                            <span className="chip b">اليوم {p.currentDay}/{p.totalDays}</span>
                          </div>
                          <span className="mini muted">بدأ {p.startDate}</span>
                        </div>

                        <div>
                          <div className="h3" style={{ margin: '2px 0' }}>{p.newName}</div>
                          <div className="mini muted">
                            مع النخبة: <b style={{ color: 'var(--ink)' }}>{p.eliteName}</b> · {p.showroomName}
                            <br />
                            {p.regionName} · المشرف: {p.supervisorName}
                          </div>
                        </div>

                        {/* Live 80% Passing Percentage Meter right on the outside card */}
                        <ReadinessGauge score={sc} compact />

                        <div className="tear" />

                        {/* Outside Weaknesses & Alert Notes Box */}
                        <div className={`outside-issues ${sc.outsideWarnings.length === 0 ? 'clean' : ''}`}>
                          <div className="outside-issues-title">
                            {sc.outsideWarnings.length === 0 ? (
                              <>
                                <CheckCircle2 size={14} /> لا توجد نقاط ضعف مرصودة — أداء منضبط
                              </>
                            ) : sc.finalScore < 65 ? (
                              <>
                                <ShieldAlert size={14} /> ملاحظات ونقاط ضعف مرصودة ({sc.outsideWarnings.length}):
                              </>
                            ) : (
                              <>
                                <AlertTriangle size={14} /> نقاط يحتاج تحسينها ({sc.outsideWarnings.length}):
                              </>
                            )}
                          </div>
                          {topIssues.length > 0 && (
                            <div className="issue-pills">
                              {topIssues.map((iss, i) => (
                                <span
                                  key={i}
                                  className={`issue-pill ${iss.severity === 'warning' ? 'warn' : ''}`}
                                >
                                  {iss.severity === 'critical' ? '🚨 ' : '• '}
                                  {iss.label}
                                </span>
                              ))}
                              {remainingIssues > 0 && (
                                <span className="issue-pill warn">+{remainingIssues} أخرى في التقرير</span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="row between mini muted" style={{ marginTop: 'auto', paddingTop: 4 }}>
                          <span>🧾 {p.invoices} فواتير</span>
                          <span>📋 {Object.keys(p.dailyEvaluations).length} تقييم يومي</span>
                          <span>🔬 {p.supervisorVisits.length} زيارة مشرف</span>
                        </div>

                        <div className="row between" style={{ gap: 8, marginTop: 4 }}>
                          <button
                            className="btn sm"
                            style={{ flex: 1 }}
                            onClick={() => setActiveProgramId(p.id)}
                          >
                            <FolderOpen size={15} /> فتح الملف والتقييم
                          </button>
                          <button
                            className="btn alt sm"
                            onClick={() => setReportProgramId(p.id)}
                          >
                            <FileText size={15} /> التقرير الكامل
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {filteredPrograms.length === 0 && (
                  <div className="box" style={{ textAlign: 'center', padding: 36, color: 'var(--muted)' }}>
                    لا توجد برامج مطابقة للتصفية الحالية.
                  </div>
                )}
              </section>
            )}
          </main>
        </>
      )}

      {/* Modals */}
      {showAddSeller && (
        <AddSellerModal onClose={() => setShowAddSeller(false)} onAdd={handleAddSeller} />
      )}
      {showAddElite && (
        <AddEliteModal onClose={() => setShowAddElite(false)} onAdd={handleAddElite} />
      )}
      {reportProgram && (
        <FullReportModal program={reportProgram} onClose={() => setReportProgramId(null)} />
      )}

      {/* Toast Notification */}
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
