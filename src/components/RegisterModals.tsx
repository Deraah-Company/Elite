import { useState } from 'react'
import { Award, RefreshCw, UserPlus, X } from 'lucide-react'
import { MAX_TRAINEES_PER_MENTOR } from '../data/curriculum15'
import { REGIONS } from '../data/seed'
import type { EliteMentor, NewSeller, OnboardingProgram15, RegionId } from '../data/types'

export function AddSellerModal({
  onClose,
  onAdd,
}: {
  onClose: () => void
  onAdd: (seller: NewSeller) => void
}) {
  const [name, setName] = useState('')
  const [empNo, setEmpNo] = useState(`N${Math.floor(910 + Math.random() * 80)}`)
  const [regionId, setRegionId] = useState<RegionId>('riyadh')
  const [area, setArea] = useState('')
  const [homeShowroom, setHomeShowroom] = useState('')
  const [hireDate, setHireDate] = useState(new Date().toISOString().slice(0, 10))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !homeShowroom.trim()) return
    const reg = REGIONS.find((r) => r.id === regionId)!
    onAdd({
      empNo: empNo.trim() || `N${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      regionId,
      regionName: reg.name,
      area: area.trim() || reg.name,
      homeShowroom: homeShowroom.trim(),
      hireDate,
    })
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="row between" style={{ marginBottom: 10 }}>
          <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserPlus size={22} color="var(--magenta)" /> إضافة بائع جديد (بيانات تجريبية)
          </div>
          <button type="button" className="btn alt sm" onClick={onClose}><X size={15} /></button>
        </div>
        <p className="muted mini" style={{ marginTop: 0 }}>
          سيظهر البائع الجديد فورًا في قائمة الانتظار جاهزًا للسحب والإفلات على كارت أي بائع نخبة متاح لبدء رحلة التأهيل (15 يومًا).
        </p>
        <form onSubmit={submit}>
          <div className="grid g2">
            <div>
              <label className="f">اسم البائع الجديد الكامل *</label>
              <input className="input" required placeholder="مثال: فهد سعود العتيبي" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="f">الرقم الوظيفي</label>
              <input className="input" value={empNo} onChange={(e) => setEmpNo(e.target.value)} />
            </div>
            <div>
              <label className="f">الإقليم *</label>
              <select className="input" value={regionId} onChange={(e) => setRegionId(e.target.value as RegionId)}>
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="f">المنطقة / المدينة</label>
              <input className="input" placeholder="مثال: شمال الرياض" value={area} onChange={(e) => setArea(e.target.value)} />
            </div>
            <div>
              <label className="f">المعرض المحدد للبائع بعد التأهيل *</label>
              <input className="input" required placeholder="مثال: معرض حياة مول" value={homeShowroom} onChange={(e) => setHomeShowroom(e.target.value)} />
            </div>
            <div>
              <label className="f">تاريخ التعيين</label>
              <input className="input" type="date" value={hireDate} onChange={(e) => setHireDate(e.target.value)} />
            </div>
          </div>
          <div className="row between" style={{ marginTop: 18 }}>
            <button type="button" className="btn alt" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn">حفظ وإضافة لقائمة الإسناد ✓</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function AddEliteModal({
  onClose,
  onAdd,
}: {
  onClose: () => void
  onAdd: (elite: EliteMentor) => void
}) {
  const [name, setName] = useState('')
  const [empNo, setEmpNo] = useState(`E${Math.floor(600 + Math.random() * 90)}`)
  const [regionId, setRegionId] = useState<RegionId>('riyadh')
  const [area, setArea] = useState('')
  const [showroomName, setShowroomName] = useState('')
  const [showroomCode, setShowroomCode] = useState(`M${Math.floor(600 + Math.random() * 90)}`)
  const [storeManagerName, setStoreManagerName] = useState('')
  const [supervisorName, setSupervisorName] = useState('')
  const [specialty, setSpecialty] = useState('العطور والعملية البيعية')
  const [avgInvoice, setAvgInvoice] = useState(520)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !showroomName.trim()) return
    const reg = REGIONS.find((r) => r.id === regionId)!
    onAdd({
      empNo: empNo.trim() || `E${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      regionId,
      regionName: reg.name,
      area: area.trim() || reg.name,
      showroomCode: showroomCode.trim() || 'M999',
      showroomName: showroomName.trim(),
      storeManagerName: storeManagerName.trim() || 'مدير المعرض',
      supervisorName: supervisorName.trim() || reg.manager,
      avgInvoice: Number(avgInvoice) || 500,
      rating: 4.8,
      graduatedCount: 0,
      specialty: specialty.trim() || 'التأهيل الميداني الشامل',
      maxCapacity: MAX_TRAINEES_PER_MENTOR,
    })
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="row between" style={{ marginBottom: 10 }}>
          <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={22} color="var(--magenta)" /> تسجيل بيانات بائع نخبة مدرب
          </div>
          <button type="button" className="btn alt sm" onClick={onClose}><X size={15} /></button>
        </div>
        <p className="muted mini" style={{ marginTop: 0 }}>
          الحد الأقصى المعتمد للتدريب هو <b>متدربان ({MAX_TRAINEES_PER_MENTOR})</b> لكل بائع نخبة مدرب في نفس الوقت.
        </p>
        <form onSubmit={submit}>
          <div className="grid g2">
            <div>
              <label className="f">اسم بائع النخبة المدرب *</label>
              <input className="input" required placeholder="مثال: عبدالعزيز ناصر القحطاني" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="f">الرقم الوظيفي</label>
              <input className="input" value={empNo} onChange={(e) => setEmpNo(e.target.value)} />
            </div>
            <div>
              <label className="f">الإقليم *</label>
              <select className="input" value={regionId} onChange={(e) => setRegionId(e.target.value as RegionId)}>
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="f">المنطقة / المدينة</label>
              <input className="input" placeholder="مثال: شمال جدة" value={area} onChange={(e) => setArea(e.target.value)} />
            </div>
            <div>
              <label className="f">اسم معرض التدريب *</label>
              <input className="input" required placeholder="مثال: معرض بانوراما مول" value={showroomName} onChange={(e) => setShowroomName(e.target.value)} />
            </div>
            <div>
              <label className="f">كود المعرض</label>
              <input className="input" value={showroomCode} onChange={(e) => setShowroomCode(e.target.value)} />
            </div>
            <div>
              <label className="f">اسم مدير المعرض *</label>
              <input className="input" required placeholder="مثال: وليد صالح الدوسري" value={storeManagerName} onChange={(e) => setStoreManagerName(e.target.value)} />
            </div>
            <div>
              <label className="f">اسم مشرف المبيعات *</label>
              <input className="input" required placeholder="مثال: بندر ماجد الشمري" value={supervisorName} onChange={(e) => setSupervisorName(e.target.value)} />
            </div>
            <div>
              <label className="f">التخصص التدريبي</label>
              <input className="input" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
            </div>
            <div>
              <label className="f">متوسط الفاتورة الاسترشادي (ر.س)</label>
              <input className="input" type="number" min={100} value={avgInvoice} onChange={(e) => setAvgInvoice(Number(e.target.value))} />
            </div>
          </div>
          <div className="row between" style={{ marginTop: 18 }}>
            <button type="button" className="btn alt" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn">تسجيل بائع النخبة وإضافته للكروت ✓</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function ChangeEliteModal({
  program,
  elites,
  onClose,
  onChangeElite,
}: {
  program: OnboardingProgram15
  elites: EliteMentor[]
  onClose: () => void
  onChangeElite: (newEliteEmpNo: string, reason: string) => void
}) {
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>(program.regionId)
  const [selectedElite, setSelectedElite] = useState('')
  const [reason, setReason] = useState('')

  const options = elites.filter(
    (e) => e.empNo !== program.eliteEmpNo && (regionFilter === 'all' || e.regionId === regionFilter)
  )

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="row between" style={{ marginBottom: 8 }}>
          <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <RefreshCw size={20} color="var(--magenta)" /> تعديل بائع النخبة المكلّف بالتأهيل
          </div>
          <button type="button" className="btn alt sm" onClick={onClose}><X size={15} /></button>
        </div>
        <div className="callout" style={{ marginBottom: 12 }}>
          البائع الجديد: <b>{program.newName}</b> · بائع النخبة الحالي: <b>{program.eliteName}</b> ({program.showroomName})
        </div>

        <label className="f">تصفية النخبة حسب الإقليم</label>
        <select className="input sm" value={regionFilter} onChange={(e) => setRegionFilter(e.target.value as RegionId | 'all')}>
          <option value="all">كل الأقاليم</option>
          {REGIONS.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>

        <label className="f">اختر بائع النخبة الجديد *</label>
        <div style={{ display: 'grid', gap: 8, maxHeight: 240, overflowY: 'auto' }}>
          {options.map((el) => (
            <button
              key={el.empNo}
              type="button"
              className={`behavior-opt ${selectedElite === el.empNo ? 'checked' : ''}`}
              style={{ marginTop: 0, justifyContent: 'space-between' }}
              onClick={() => setSelectedElite(el.empNo)}
            >
              <div>
                <div style={{ fontWeight: 900 }}>{el.name}</div>
                <div className="mini muted">{el.showroomName} · مدير المعرض: {el.storeManagerName} · {el.regionName}</div>
              </div>
              <span className="chip y">{el.rating} ★</span>
            </button>
          ))}
        </div>

        <label className="f">سبب تعديل بائع النخبة</label>
        <textarea
          className="input"
          rows={2}
          placeholder="مثال: نقل لمعرض تدريب أقرب أو إعادة توزيع السعة التدريبية..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />

        <div className="row between" style={{ marginTop: 16 }}>
          <button type="button" className="btn alt" onClick={onClose}>إلغاء</button>
          <button
            type="button"
            className="btn"
            disabled={!selectedElite}
            onClick={() => {
              onChangeElite(selectedElite, reason.trim() || 'تعديل إداري لبائع النخبة')
              onClose()
            }}
          >
            اعتماد نقل التأهيل للنخبة الجديد ✓
          </button>
        </div>
      </div>
    </div>
  )
}
