import { useState } from 'react'
import { Award, CalendarPlus, RefreshCw, UserPlus, X } from 'lucide-react'
import { REGIONS } from '../data/seed'
import type { EliteMentor, NewSeller, OnboardingProgram, RegionId } from '../data/types'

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
  const [phone, setPhone] = useState('')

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
      phone: phone.trim() || undefined,
    })
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="row between" style={{ marginBottom: 10 }}>
          <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserPlus size={22} color="var(--magenta)" /> إضافة بائع جديد
          </div>
          <button className="btn alt sm" onClick={onClose}><X size={15} /></button>
        </div>
        <p className="muted mini" style={{ marginTop: 0 }}>
          سيظهر البائع الجديد فورًا في قائمة كروت الانتظار جاهزًا للسحب والإفلات على كارت أي بائع نخبة في إقليمه.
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
              <label className="f">فرعه الأصلي (المعرض المعيّن عليه) *</label>
              <input className="input" required placeholder="مثال: معرض حياة مول" value={homeShowroom} onChange={(e) => setHomeShowroom(e.target.value)} />
            </div>
            <div>
              <label className="f">تاريخ التعيين</label>
              <input className="input" type="date" value={hireDate} onChange={(e) => setHireDate(e.target.value)} />
            </div>
          </div>
          <label className="f">رقم الجوال (اختياري)</label>
          <input className="input" placeholder="05xxxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <div className="row between" style={{ marginTop: 18 }}>
            <button type="button" className="btn alt" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn">حفظ وإضافة لقائمة السحب والإفلات ✓</button>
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
  const [supervisorName, setSupervisorName] = useState('')
  const [specialty, setSpecialty] = useState('العطور ورفع متوسط الفاتورة')
  const [avgInvoice, setAvgInvoice] = useState(520)
  const [maxCapacity, setMaxCapacity] = useState(2)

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
      supervisorName: supervisorName.trim() || reg.manager,
      avgInvoice: Number(avgInvoice) || 500,
      rating: 4.8,
      graduatedCount: 0,
      specialty: specialty.trim() || 'التدريب الميداني الشامل',
      maxCapacity: Math.max(1, Math.min(4, Number(maxCapacity) || 2)),
    })
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="row between" style={{ marginBottom: 10 }}>
          <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={22} color="var(--magenta)" /> تسجيل بيانات مدرب نخبة جديد
          </div>
          <button className="btn alt sm" onClick={onClose}><X size={15} /></button>
        </div>
        <p className="muted mini" style={{ marginTop: 0 }}>
          سيُنشأ له كارت نخبة فورًا تحت إقليمه مع مربع إفلات جاهز لاستقبال البائعين الجدد.
        </p>
        <form onSubmit={submit}>
          <div className="grid g2">
            <div>
              <label className="f">اسم مدرب النخبة *</label>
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
              <label className="f">اسم المعرض / الفرع *</label>
              <input className="input" required placeholder="مثال: معرض بانوراما مول" value={showroomName} onChange={(e) => setShowroomName(e.target.value)} />
            </div>
            <div>
              <label className="f">كود المعرض</label>
              <input className="input" value={showroomCode} onChange={(e) => setShowroomCode(e.target.value)} />
            </div>
            <div>
              <label className="f">اسم المشرف المباشر</label>
              <input className="input" placeholder="مثال: بندر ماجد الشمري" value={supervisorName} onChange={(e) => setSupervisorName(e.target.value)} />
            </div>
            <div>
              <label className="f">التخصص التدريبي</label>
              <input className="input" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
            </div>
            <div>
              <label className="f">متوسط الفاتورة (ر.س)</label>
              <input className="input" type="number" min={100} value={avgInvoice} onChange={(e) => setAvgInvoice(Number(e.target.value))} />
            </div>
            <div>
              <label className="f">السعة القصوى للمتدربين معًا</label>
              <select className="input" value={maxCapacity} onChange={(e) => setMaxCapacity(Number(e.target.value))}>
                <option value={1}>1 متدرب</option>
                <option value={2}>2 متدربين (الافتراضي)</option>
                <option value={3}>3 متدربين</option>
              </select>
            </div>
          </div>
          <div className="row between" style={{ marginTop: 18 }}>
            <button type="button" className="btn alt" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn">تسجيل مدرب النخبة وإضافته للكروت ✓</button>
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
  program: OnboardingProgram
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
            <RefreshCw size={20} color="var(--magenta)" /> تعديل بائع النخبة المكلّف بالتدريب
          </div>
          <button className="btn alt sm" onClick={onClose}><X size={15} /></button>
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
                <div className="mini muted">{el.showroomName} · {el.regionName} · {el.specialty}</div>
              </div>
              <span className="chip y">{el.rating} ★</span>
            </button>
          ))}
        </div>

        <label className="f">سبب تعديل بائع النخبة</label>
        <textarea
          className="input"
          rows={2}
          placeholder="مثال: نقل لفرع أقرب أو البحث عن أسلوب تدريب أنسب لنقاط الضعف المرصودة..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />

        <div className="row between" style={{ marginTop: 16 }}>
          <button className="btn alt" onClick={onClose}>إلغاء</button>
          <button
            className="btn"
            disabled={!selectedElite}
            onClick={() => {
              onChangeElite(selectedElite, reason.trim() || 'تعديل إداري لبائع النخبة')
              onClose()
            }}
          >
            اعتماد نقل التدريب للنخبة الجديد ✓
          </button>
        </div>
      </div>
    </div>
  )
}

export function ExtendProgramModal({
  program,
  elites,
  currentScore,
  onClose,
  onConfirmExtend,
}: {
  program: OnboardingProgram
  elites: EliteMentor[]
  currentScore: number
  onClose: () => void
  onConfirmExtend: (mode: 'same' | 'change', newEliteEmpNo: string | null, reason: string) => void
}) {
  const [mode, setMode] = useState<'same' | 'change'>('same')
  const [newElite, setNewElite] = useState('')
  const [reason, setReason] = useState(
    currentScore < 80
      ? `نسبة الاجتياز الحالية (${currentScore}%) أقل من حد النجاح 80% — يحتاج 3 أيام تمديد علاجي لإغلاق الفجوات.`
      : 'تمديد 3 أيام إضافية لتعزيز الجاهزية الميدانية والوصول لمستهدف الفواتير.'
  )

  const otherElites = elites.filter((e) => e.empNo !== program.eliteEmpNo)

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="row between" style={{ marginBottom: 8 }}>
          <div className="h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CalendarPlus size={22} color="#b45309" /> تمديد التدريب (+3 أيام علاجية · أيام 7 و 8 و 9)
          </div>
          <button className="btn alt sm" onClick={onClose}><X size={15} /></button>
        </div>

        <div className="callout" style={{ marginBottom: 14 }}>
          عند تفعيل التمديد ستُفتح <b>3 أيام إضافية (7، 8، 9)</b> بنموذج تقييم <b>مختلف ومخصص لمعالجة الفجوات</b>.
          <br />
          <b>هل تريد التمديد مع نفس بائع النخبة الحالي أم تغييره لبائع نخبة آخر؟</b>
        </div>

        <div className="grid g2" style={{ gap: 10, marginBottom: 14 }}>
          <button
            type="button"
            className={`behavior-opt ${mode === 'same' ? 'checked' : ''}`}
            style={{ marginTop: 0, flexDirection: 'column', gap: 4 }}
            onClick={() => setMode('same')}
          >
            <div style={{ fontWeight: 900, fontSize: 15 }}>✓ التمديد مع نفس بائع النخبة</div>
            <div className="mini muted">
              الاستمرار مع <b>{program.eliteName}</b> في {program.showroomName} لتنفيذ خطة التصحيح.
            </div>
          </button>

          <button
            type="button"
            className={`behavior-opt ${mode === 'change' ? 'checked' : ''}`}
            style={{ marginTop: 0, flexDirection: 'column', gap: 4 }}
            onClick={() => setMode('change')}
          >
            <div style={{ fontWeight: 900, fontSize: 15 }}>⇄ التمديد وتغيير بائع النخبة</div>
            <div className="mini muted">
              نقل البائع لبائع نخبة آخر برؤية وأسلوب تدريب مختلف خلال أيام التمديد الثلاثة.
            </div>
          </button>
        </div>

        {mode === 'change' && (
          <div style={{ marginBottom: 12 }}>
            <label className="f">اختر بائع النخبة البديل لأيام التمديد *</label>
            <select className="input" value={newElite} onChange={(e) => setNewElite(e.target.value)}>
              <option value="">— اختر بائع نخبة —</option>
              {otherElites.map((el) => (
                <option key={el.empNo} value={el.empNo}>
                  {el.regionId === program.regionId ? '★ نفس الإقليم · ' : ''}
                  {el.name} — {el.showroomName} ({el.regionName})
                </option>
              ))}
            </select>
          </div>
        )}

        <label className="f">سبب التمديد ومحاور التركيز في الأيام الثلاثة الإضافية *</label>
        <textarea className="input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />

        <div className="row between" style={{ marginTop: 18 }}>
          <button className="btn alt" onClick={onClose}>إلغاء</button>
          <button
            className="btn gold"
            disabled={(mode === 'change' && !newElite) || !reason.trim()}
            onClick={() => {
              onConfirmExtend(mode, mode === 'change' ? newElite : null, reason.trim())
              onClose()
            }}
          >
            تفعيل تمديد 3 أيام الآن ✓
          </button>
        </div>
      </div>
    </div>
  )
}
