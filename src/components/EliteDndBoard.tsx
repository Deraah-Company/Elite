import { useMemo, useState } from 'react'
import {
  Award,
  Building2,
  GripVertical,
  MapPin,
  Plus,
  Search,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react'
import { REGIONS } from '../data/seed'
import { computeProgramScore } from '../data/scoring'
import type { EliteMentor, NewSeller, OnboardingProgram, RegionId } from '../data/types'

interface Props {
  elites: EliteMentor[]
  unassignedSellers: NewSeller[]
  programs: OnboardingProgram[]
  onAssign: (sellerEmpNo: string, eliteEmpNo: string) => void
  onOpenProgram: (programId: string) => void
  onOpenAddSeller: () => void
  onOpenAddElite: () => void
}

export function EliteDndBoard({
  elites,
  unassignedSellers,
  programs,
  onAssign,
  onOpenProgram,
  onOpenAddSeller,
  onOpenAddElite,
}: Props) {
  const [selectedRegion, setSelectedRegion] = useState<RegionId | 'all'>('riyadh')
  const [sellerSearch, setSellerSearch] = useState('')
  const [draggedSellerId, setDraggedSellerId] = useState<string | null>(null)
  const [dragOverEliteId, setDragOverEliteId] = useState<string | null>(null)
  const [quickAssignSeller, setQuickAssignSeller] = useState<NewSeller | null>(null)

  const activeByElite = useMemo(() => {
    const map: Record<string, OnboardingProgram[]> = {}
    for (const p of programs) {
      if (p.status === 'active' || p.status === 'extended') {
        if (!map[p.eliteEmpNo]) map[p.eliteEmpNo] = []
        map[p.eliteEmpNo].push(p)
      }
    }
    return map
  }, [programs])

  const filteredElites = useMemo(() => {
    if (selectedRegion === 'all') return elites
    return elites.filter((e) => e.regionId === selectedRegion)
  }, [elites, selectedRegion])

  const filteredSellers = useMemo(() => {
    const q = sellerSearch.trim()
    return unassignedSellers.filter((s) => {
      const regionMatch = selectedRegion === 'all' || s.regionId === selectedRegion
      const qMatch =
        !q ||
        s.name.includes(q) ||
        s.empNo.toLowerCase().includes(q.toLowerCase()) ||
        s.homeShowroom.includes(q)
      return regionMatch && qMatch
    })
  }, [unassignedSellers, selectedRegion, sellerSearch])

  const otherRegionSellersCount = useMemo(() => {
    if (selectedRegion === 'all') return 0
    return unassignedSellers.filter((s) => s.regionId !== selectedRegion).length
  }, [unassignedSellers, selectedRegion])

  function handleDrop(elite: EliteMentor, e: React.DragEvent) {
    e.preventDefault()
    setDragOverEliteId(null)
    const empNo = e.dataTransfer.getData('text/plain') || draggedSellerId
    setDraggedSellerId(null)
    if (!empNo) return
    const currentCount = (activeByElite[elite.empNo] || []).length
    if (currentCount >= elite.maxCapacity) return
    onAssign(empNo, elite.empNo)
  }

  return (
    <section>
      <div className="row between" style={{ marginTop: 14 }}>
        <div>
          <h2 className="h2" style={{ margin: '8px 0 4px' }}>
            <Sparkles size={26} color="var(--magenta)" /> إسناد البائعين الجدد لكروت النخبة (سحب وإفلات)
          </h2>
          <div className="muted mini">
            اختر الإقليم ليظهر بائعو النخبة في صورة كروت وتحت كل نخبة مربع فاضي — <b>اسحب البائع الجديد وأفلته داخل كارت النخبة</b> ليبدأ برنامجه فورًا ويُزال من قائمة الانتظار.
          </div>
        </div>
        <div className="row">
          <button className="btn gold sm" onClick={onOpenAddSeller}>
            <UserPlus size={16} /> + إضافة بائع جديد
          </button>
          <button className="btn sm" onClick={onOpenAddElite}>
            <Award size={16} /> + تسجيل مدرب نخبة
          </button>
        </div>
      </div>

      {/* Region Filter Pills */}
      <div className="region-bar">
        <button
          className={`region-tab ${selectedRegion === 'all' ? 'on' : ''}`}
          onClick={() => setSelectedRegion('all')}
        >
          <MapPin size={15} /> كل الأقاليم
          <span className="cnt">{elites.length} نخبة</span>
        </button>
        {REGIONS.map((r) => {
          const eCount = elites.filter((e) => e.regionId === r.id).length
          const sCount = unassignedSellers.filter((s) => s.regionId === r.id).length
          return (
            <button
              key={r.id}
              className={`region-tab ${selectedRegion === r.id ? 'on' : ''}`}
              onClick={() => setSelectedRegion(r.id)}
            >
              {r.name}
              <span className="cnt">{eCount} نخبة</span>
              {sCount > 0 && (
                <span className="chip m" style={{ fontSize: 11, padding: '1px 7px' }}>
                  {sCount} جديد
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="dnd-layout">
        {/* Draggable New Sellers Column */}
        <div className="new-pool">
          <div className="row between">
            <div style={{ fontWeight: 900, fontSize: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={18} color="var(--magenta)" /> البائعون الجدد (بانتظار الإسناد)
            </div>
            <span className="chip m">{filteredSellers.length}</span>
          </div>

          <div style={{ position: 'relative', marginTop: 10 }}>
            <Search
              size={15}
              style={{ position: 'absolute', insetInlineStart: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}
            />
            <input
              className="input sm"
              style={{ paddingInlineStart: 34 }}
              placeholder="بحث بالاسم أو الفرع أو الرقم..."
              value={sellerSearch}
              onChange={(e) => setSellerSearch(e.target.value)}
            />
          </div>

          <div className="mini muted" style={{ marginTop: 8 }}>
            اسحب أي كارت أدناه وأفلته داخل المربع الفاضي في كارت بائع النخبة:
          </div>

          {filteredSellers.map((s) => (
            <div
              key={s.empNo}
              className={`seller-drag-card ${draggedSellerId === s.empNo ? 'dragging' : ''}`}
              draggable
              onDragStart={(e) => {
                setDraggedSellerId(s.empNo)
                e.dataTransfer.setData('text/plain', s.empNo)
                e.dataTransfer.effectAllowed = 'move'
              }}
              onDragEnd={() => {
                setDraggedSellerId(null)
                setDragOverEliteId(null)
              }}
            >
              <div className="row between" style={{ flexWrap: 'nowrap' }}>
                <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
                  <GripVertical size={18} color="var(--magenta)" style={{ flex: 'none' }} />
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 15 }}>{s.name}</div>
                    <div className="mini muted">
                      فرعه: <b>{s.homeShowroom}</b>
                    </div>
                  </div>
                </div>
                <span className="chip b" style={{ fontSize: 11 }}>{s.empNo}</span>
              </div>
              <div className="row between" style={{ marginTop: 8 }}>
                <span className="mini muted">تعيين: {s.hireDate} · {s.regionName}</span>
                <button
                  type="button"
                  className="btn alt sm"
                  style={{ padding: '2px 9px', fontSize: 11.5 }}
                  onClick={() => setQuickAssignSeller(s)}
                  title="إسناد سريع بالنقر (للجوال أو بدون سحب)"
                >
                  إسناد سريع ↖
                </button>
              </div>
            </div>
          ))}

          {filteredSellers.length === 0 && (
            <div
              style={{
                textAlign: 'center',
                padding: '24px 12px',
                color: 'var(--muted)',
                border: '2px dashed var(--line)',
                borderRadius: 16,
                marginTop: 12,
              }}
            >
              <div style={{ fontWeight: 800 }}>لا يوجد بائعون جدد غير مسندين في هذا الإقليم</div>
              {otherRegionSellersCount > 0 && (
                <button
                  className="btn alt sm"
                  style={{ marginTop: 8 }}
                  onClick={() => setSelectedRegion('all')}
                >
                  عرض {otherRegionSellersCount} بائع جديد في باقي الأقاليم
                </button>
              )}
              <div style={{ marginTop: 8 }}>
                <button className="btn gold sm" onClick={onOpenAddSeller}>
                  <Plus size={14} /> إضافة بائع جديد الآن
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Elite Mentors Cards Grid */}
        <div>
          <div className="elite-grid">
            {filteredElites.map((elite) => {
              const assigned = activeByElite[elite.empNo] || []
              const isFull = assigned.length >= elite.maxCapacity
              const isOver = dragOverEliteId === elite.empNo && !isFull
              const initials = elite.name
                .split(' ')
                .slice(0, 2)
                .map((x) => x[0])
                .join('')

              return (
                <div
                  key={elite.empNo}
                  className={`elite-card ${isOver ? 'drag-over' : ''} ${isFull ? 'full' : ''}`}
                  onDragOver={(e) => {
                    if (isFull) return
                    e.preventDefault()
                    e.dataTransfer.dropEffect = 'move'
                    if (dragOverEliteId !== elite.empNo) setDragOverEliteId(elite.empNo)
                  }}
                  onDragLeave={() => {
                    if (dragOverEliteId === elite.empNo) setDragOverEliteId(null)
                  }}
                  onDrop={(e) => handleDrop(elite, e)}
                >
                  <div className="elite-header">
                    <div className="elite-avatar">{initials}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="row between" style={{ gap: 6 }}>
                        <span className="chip y" style={{ fontSize: 11 }}>★ بائع نخبة · {elite.regionName}</span>
                        <span className={`chip ${isFull ? 'r' : 'g'}`} style={{ fontSize: 11 }}>
                          السعة: {assigned.length}/{elite.maxCapacity}
                        </span>
                      </div>
                      <div style={{ fontWeight: 900, fontSize: 17, marginTop: 4 }}>{elite.name}</div>
                      <div className="mini muted" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Building2 size={13} /> <b>{elite.showroomName}</b> ({elite.showroomCode}) · {elite.area}
                      </div>
                    </div>
                  </div>

                  <div className="elite-meta-grid">
                    <div>
                      <b>{elite.avgInvoice} ر.س</b>
                      <span>متوسط الفاتورة</span>
                    </div>
                    <div>
                      <b>{elite.graduatedCount} بائع</b>
                      <span>تخرّج على يده</span>
                    </div>
                    <div>
                      <b>{elite.rating} ★</b>
                      <span>تقييم التدريب</span>
                    </div>
                  </div>

                  <div className="mini muted">
                    <b>التخصص:</b> {elite.specialty} · <b>المشرف:</b> {elite.supervisorName}
                  </div>

                  {/* Currently assigned trainees nested inside the Elite card */}
                  {assigned.length > 0 && (
                    <div style={{ display: 'grid', gap: 6 }}>
                      <div className="mini" style={{ fontWeight: 900, color: 'var(--plum)' }}>
                        المتدربون الحاليون تحت إشرافه:
                      </div>
                      {assigned.map((prog) => {
                        const sc = computeProgramScore(prog)
                        return (
                          <div
                            key={prog.id}
                            className="assigned-mini"
                            onClick={() => onOpenProgram(prog.id)}
                            title="انقر لفتح ملف البائع الجديد"
                          >
                            <div>
                              <div style={{ fontWeight: 900, fontSize: 13.5 }}>{prog.newName}</div>
                              <div className="mini muted">
                                اليوم {prog.currentDay}/{prog.totalDays}
                                {prog.status === 'extended' ? ' · تمديد 3 أيام' : ''}
                              </div>
                            </div>
                            <div className="row" style={{ gap: 6 }}>
                              <span
                                className={`chip ${sc.finalScore >= 80 ? 'g' : sc.finalScore >= 65 ? 'y' : 'r'}`}
                                style={{ fontWeight: 900 }}
                              >
                                {sc.finalScore}%
                              </span>
                              <span className="mini" style={{ fontWeight: 900, color: 'var(--magenta)' }}>
                                فتح ←
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Empty Drop Zone Box underneath ("مربع فاضي") */}
                  <div className={`drop-zone-box ${isOver ? 'active' : ''} ${isFull ? 'full' : ''}`}>
                    {isFull ? (
                      <span className="mini" style={{ fontWeight: 800 }}>
                        مكتمل السعة ({elite.maxCapacity}/{elite.maxCapacity}) — الحد الأقصى متدربان في نفس الوقت
                      </span>
                    ) : isOver ? (
                      <>
                        <b style={{ fontSize: 15 }}>أفلت البائع الجديد هنا لبدء برنامج 6 أيام! ✨</b>
                        <span className="mini">سيداوم في {elite.showroomName} مع {elite.name}</span>
                      </>
                    ) : (
                      <>
                        <span style={{ fontWeight: 900, fontSize: 13.5 }}>
                          ⬇ مربع الإسناد الفارغ — اسحب البائع الجديد وأفلته هنا
                        </span>
                        <span className="mini">
                          متاح {elite.maxCapacity - assigned.length} مقعد تدريبي في {elite.showroomName}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          {filteredElites.length === 0 && (
            <div className="box" style={{ textAlign: 'center', padding: 36 }}>
              <div style={{ fontWeight: 900, marginBottom: 8 }}>لا يوجد بائعو نخبة مسجلون في هذا الإقليم بعد</div>
              <button className="btn" onClick={onOpenAddElite}>
                <Award size={16} /> تسجيل أول مدرب نخبة في هذا الإقليم
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Assign Fallback Modal (for touch / click users) */}
      {quickAssignSeller && (
        <div className="modal-backdrop" onClick={() => setQuickAssignSeller(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="row between">
              <div className="h3" style={{ margin: 0 }}>إسناد سريع: {quickAssignSeller.name}</div>
              <button className="btn alt sm" onClick={() => setQuickAssignSeller(null)}>إغلاق</button>
            </div>
            <p className="muted mini">
              اختر بائع النخبة المتاح ليبدأ <b>{quickAssignSeller.name}</b> برنامج 6 أيام في فرعه:
            </p>
            <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
              {elites.map((el) => {
                const count = (activeByElite[el.empNo] || []).length
                const full = count >= el.maxCapacity
                const sameRegion = el.regionId === quickAssignSeller.regionId
                return (
                  <button
                    key={el.empNo}
                    disabled={full}
                    className="behavior-opt"
                    style={{ justifyContent: 'space-between', opacity: full ? 0.5 : 1 }}
                    onClick={() => {
                      onAssign(quickAssignSeller.empNo, el.empNo)
                      setQuickAssignSeller(null)
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 900 }}>
                        {el.name} {sameRegion && <span className="chip g">نفس الإقليم</span>}
                      </div>
                      <div className="mini muted">{el.showroomName} · {el.regionName}</div>
                    </div>
                    <span className={`chip ${full ? 'r' : 'm'}`}>
                      {full ? 'ممتلئ' : `متاح (${count}/${el.maxCapacity})`}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
