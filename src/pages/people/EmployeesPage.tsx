import { type FormEvent, useMemo, useState } from 'react'
import { ConfirmDelete } from '../../components/ConfirmDelete'
import { useAppData } from '../../data/DataContext'
import { defaultAttachments, nextPersonCode, uid } from '../../data/store'
import type { Employee } from '../../types'
import { printPersonForm } from '../../utils/printForm'

const emptyForm = (): Omit<Employee, 'id' | 'code' | 'createdAt' | 'attachments'> => ({
  title: '',
  fullNameAr: '',
  fullNameEn: '',
  civilId: '',
  jobTitle: '',
  hireDate: '',
  qualification: '',
  nationality: 'كويتية',
  passport: '',
  email: '',
  phonePersonal: '',
  phoneWork: '',
  phoneAbroad: '',
  notes: '',
})

export function EmployeesPage() {
  const { data, setData } = useAppData()
  const [form, setForm] = useState(emptyForm())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [viewId, setViewId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const term = q.trim()
    if (!term) return data.employees
    return data.employees.filter((e) =>
      [e.code, e.fullNameAr, e.fullNameEn, e.jobTitle, e.civilId]
        .join(' ')
        .includes(term),
    )
  }, [data.employees, q])

  const viewing = data.employees.find((e) => e.id === viewId) ?? null

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.fullNameAr.trim()) {
      window.alert('الاسم الثلاثي بالعربية مطلوب')
      return
    }
    setData((prev) => {
      if (editingId) {
        return {
          ...prev,
          employees: prev.employees.map((emp) =>
            emp.id === editingId ? { ...emp, ...form } : emp,
          ),
        }
      }
      const code = nextPersonCode(prev.employees, 'EMP')
      const row: Employee = {
        ...form,
        id: uid('emp'),
        code,
        attachments: defaultAttachments(),
        createdAt: new Date().toISOString(),
      }
      return { ...prev, employees: [row, ...prev.employees] }
    })
    setForm(emptyForm())
    setEditingId(null)
  }

  function startEdit(emp: Employee) {
    setEditingId(emp.id)
    setViewId(emp.id)
    setForm({
      title: emp.title,
      fullNameAr: emp.fullNameAr,
      fullNameEn: emp.fullNameEn,
      civilId: emp.civilId,
      jobTitle: emp.jobTitle,
      hireDate: emp.hireDate,
      qualification: emp.qualification,
      nationality: emp.nationality,
      passport: emp.passport,
      email: emp.email,
      phonePersonal: emp.phonePersonal,
      phoneWork: emp.phoneWork,
      phoneAbroad: emp.phoneAbroad,
      notes: emp.notes,
    })
  }

  function toggleAttachment(id: string, kind: string) {
    setData((prev) => ({
      ...prev,
      employees: prev.employees.map((emp) =>
        emp.id !== id
          ? emp
          : {
              ...emp,
              attachments: emp.attachments.map((a) =>
                a.kind === kind ? { ...a, present: !a.present } : a,
              ),
            },
      ),
    }))
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>شؤون الموظفات</h1>
          <p>ملف شخصي حي برمز EMP — منفصل عن أرشيف الأوراق في وحدة الأرشيف.</p>
        </div>
      </div>

      <section className="panel">
        <h2>{editingId ? 'تعديل ملف موظفة' : 'إضافة موظفة'}</h2>
        {editingId && (
          <div className="code-banner">
            الرمز: {data.employees.find((e) => e.id === editingId)?.code}
          </div>
        )}
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <Field label="اللقب / الكنية">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </Field>
            <Field label="الاسم الثلاثي بالعربية *">
              <input
                value={form.fullNameAr}
                onChange={(e) => setForm({ ...form, fullNameAr: e.target.value })}
                required
              />
            </Field>
            <Field label="الاسم الثلاثي بالإنجليزية">
              <input
                value={form.fullNameEn}
                onChange={(e) => setForm({ ...form, fullNameEn: e.target.value })}
              />
            </Field>
            <Field label="الرقم المدني">
              <input
                value={form.civilId}
                onChange={(e) => setForm({ ...form, civilId: e.target.value })}
              />
            </Field>
            <Field label="المسمى الوظيفي">
              <input
                value={form.jobTitle}
                onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
              />
            </Field>
            <Field label="تاريخ التعيين">
              <input
                type="date"
                value={form.hireDate}
                onChange={(e) => setForm({ ...form, hireDate: e.target.value })}
              />
            </Field>
            <Field label="أعلى مؤهل">
              <input
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              />
            </Field>
            <Field label="الجنسية">
              <input
                value={form.nationality}
                onChange={(e) => setForm({ ...form, nationality: e.target.value })}
              />
            </Field>
            <Field label="جواز السفر">
              <input
                value={form.passport}
                onChange={(e) => setForm({ ...form, passport: e.target.value })}
              />
            </Field>
            <Field label="البريد الإلكتروني">
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="الهاتف الشخصي">
              <input
                value={form.phonePersonal}
                onChange={(e) => setForm({ ...form, phonePersonal: e.target.value })}
              />
            </Field>
            <Field label="هاتف العمل">
              <input
                value={form.phoneWork}
                onChange={(e) => setForm({ ...form, phoneWork: e.target.value })}
              />
            </Field>
            <Field label="هاتف خارج الكويت">
              <input
                value={form.phoneAbroad}
                onChange={(e) => setForm({ ...form, phoneAbroad: e.target.value })}
              />
            </Field>
            <Field label="ملاحظات" className="full">
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </Field>
          </div>
          <div className="toolbar" style={{ marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'حفظ التعديل' : 'حفظ الملف'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setEditingId(null)
                  setForm(emptyForm())
                }}
              >
                إلغاء
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>قائمة الموظفات</h2>
        <div className="toolbar">
          <div className="field">
            <label>بحث</label>
            <input
              placeholder="رمز، اسم، مسمى…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">لا توجد موظفات بعد — أضيفي أول سجل أعلاه.</div>
        ) : (
          <div className="people-grid">
            {filtered.map((emp) => (
              <article className="person-card" key={emp.id}>
                <div className="person-avatar">
                  {emp.fullNameAr.trim().slice(0, 1) || 'م'}
                </div>
                <div className="code">{emp.code}</div>
                <h3>{emp.fullNameAr}</h3>
                <div className="role">{emp.jobTitle || '—'}</div>
                <div className="row-actions" style={{ justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setViewId(emp.id)}
                  >
                    دخول للملف
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      printPersonForm({
                        code: emp.code,
                        title: 'استمارة ملف موظفة',
                        fields: personFields(emp),
                      })
                    }
                  >
                    طباعة الاستمارة
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => startEdit(emp)}
                  >
                    تعديل
                  </button>
                  <ConfirmDelete
                    onConfirm={() =>
                      setData((prev) => ({
                        ...prev,
                        employees: prev.employees.filter((x) => x.id !== emp.id),
                      }))
                    }
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {viewing && (
        <section className="panel">
          <div className="page-header">
            <div>
              <h2>الملف الشخصي — {viewing.fullNameAr}</h2>
              <p className="hint">الرمز {viewing.code}</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => setViewId(null)}>
              إغلاق
            </button>
          </div>
          <div className="form-grid">
            {personFields(viewing).map((f) => (
              <div className="field" key={f.label}>
                <label>{f.label}</label>
                <input value={f.value || '—'} readOnly />
              </div>
            ))}
          </div>
          <h2 style={{ marginTop: '1.25rem' }}>المرفقات (موجود / لا يوجد)</h2>
          <div className="stats-grid">
            {viewing.attachments.map((a) => (
              <button
                type="button"
                key={a.kind}
                className="stat-card"
                onClick={() => toggleAttachment(viewing.id, a.kind)}
                title="اضغطي للتبديل"
              >
                <div className="value" style={{ fontSize: '1rem' }}>
                  {a.present ? 'موجود' : 'لا يوجد'}
                </div>
                <div className="label">{a.kind}</div>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  )
}

function Field({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`field ${className || ''}`}>
      <label>{label}</label>
      {children}
    </div>
  )
}

function personFields(emp: Employee) {
  return [
    { label: 'اللقب', value: emp.title },
    { label: 'الاسم بالعربية', value: emp.fullNameAr },
    { label: 'الاسم بالإنجليزية', value: emp.fullNameEn },
    { label: 'الرقم المدني', value: emp.civilId },
    { label: 'المسمى', value: emp.jobTitle },
    { label: 'تاريخ التعيين', value: emp.hireDate },
    { label: 'المؤهل', value: emp.qualification },
    { label: 'الجنسية', value: emp.nationality },
    { label: 'جواز السفر', value: emp.passport },
    { label: 'البريد', value: emp.email },
    { label: 'الهاتف الشخصي', value: emp.phonePersonal },
    { label: 'هاتف العمل', value: emp.phoneWork },
    { label: 'هاتف خارج الكويت', value: emp.phoneAbroad },
    { label: 'ملاحظات', value: emp.notes },
  ]
}
