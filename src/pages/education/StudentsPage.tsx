import { type FormEvent, useMemo, useState } from 'react'
import { ConfirmDelete } from '../../components/ConfirmDelete'
import { useAppData } from '../../data/DataContext'
import { nextPersonCode, uid } from '../../data/store'
import type { Student } from '../../types'
import { printPersonForm } from '../../utils/printForm'

const emptyForm = (): Omit<Student, 'id' | 'code' | 'createdAt'> => ({
  fullNameAr: '',
  civilId: '',
  phone: '',
  email: '',
  birthDate: '',
  status: 'نشطة',
  notes: '',
})

export function StudentsPage() {
  const { data, setData } = useAppData()
  const [form, setForm] = useState(emptyForm())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const term = q.trim()
    if (!term) return data.students
    return data.students.filter((s) =>
      [s.code, s.fullNameAr, s.civilId, s.phone].join(' ').includes(term),
    )
  }, [data.students, q])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.fullNameAr.trim()) {
      window.alert('اسم الدارسة مطلوب')
      return
    }
    setData((prev) => {
      if (editingId) {
        return {
          ...prev,
          students: prev.students.map((s) =>
            s.id === editingId ? { ...s, ...form } : s,
          ),
        }
      }
      const row: Student = {
        ...form,
        id: uid('std'),
        code: nextPersonCode(prev.students, 'STD'),
        createdAt: new Date().toISOString(),
      }
      return { ...prev, students: [row, ...prev.students] }
    })
    setForm(emptyForm())
    setEditingId(null)
  }

  function startEdit(s: Student) {
    setEditingId(s.id)
    setForm({
      fullNameAr: s.fullNameAr,
      civilId: s.civilId,
      phone: s.phone,
      email: s.email,
      birthDate: s.birthDate,
      status: s.status,
      notes: s.notes,
    })
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>الدارسات</h1>
          <p>تسجيل بيانات الدارسات برموز STD — الربط بالدورات من شاشة التسجيل.</p>
        </div>
      </div>

      <section className="panel">
        <h2>{editingId ? 'تعديل دارسة' : 'إضافة دارسة'}</h2>
        {editingId && (
          <div className="code-banner">
            الرمز: {data.students.find((s) => s.id === editingId)?.code}
          </div>
        )}
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <Field label="الاسم الثلاثي *">
              <input
                value={form.fullNameAr}
                onChange={(e) => setForm({ ...form, fullNameAr: e.target.value })}
                required
              />
            </Field>
            <Field label="الرقم المدني">
              <input
                value={form.civilId}
                onChange={(e) => setForm({ ...form, civilId: e.target.value })}
              />
            </Field>
            <Field label="الجوال">
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <Field label="البريد">
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="تاريخ الميلاد">
              <input
                type="date"
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
              />
            </Field>
            <Field label="الحالة">
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as Student['status'] })
                }
              >
                <option value="نشطة">نشطة</option>
                <option value="موقوفة">موقوفة</option>
              </select>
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
              {editingId ? 'حفظ التعديل' : 'حفظ الدارسة'}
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
        <h2>قائمة الدارسات</h2>
        <div className="toolbar">
          <div className="field">
            <label>بحث</label>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="رمز، اسم…"
            />
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="empty">لا توجد دارسات بعد.</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>الرمز</th>
                  <th>الاسم</th>
                  <th>الجوال</th>
                  <th>الحالة</th>
                  <th>دورات مسجّلة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const enrollCount = data.enrollments.filter(
                    (e) => e.studentId === s.id && e.status === 'مسجّلة',
                  ).length
                  return (
                    <tr key={s.id}>
                      <td>{s.code}</td>
                      <td>{s.fullNameAr}</td>
                      <td>{s.phone || '—'}</td>
                      <td>
                        <span className={s.status === 'نشطة' ? 'badge badge-ok' : 'badge'}>
                          {s.status}
                        </span>
                      </td>
                      <td>{enrollCount}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              printPersonForm({
                                code: s.code,
                                title: 'استمارة دارسة',
                                fields: [
                                  { label: 'الاسم', value: s.fullNameAr },
                                  { label: 'الرقم المدني', value: s.civilId },
                                  { label: 'الجوال', value: s.phone },
                                  { label: 'البريد', value: s.email },
                                  { label: 'الحالة', value: s.status },
                                ],
                              })
                            }
                          >
                            طباعة
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => startEdit(s)}
                          >
                            تعديل
                          </button>
                          <ConfirmDelete
                            onConfirm={() =>
                              setData((prev) => ({
                                ...prev,
                                students: prev.students.filter((x) => x.id !== s.id),
                                enrollments: prev.enrollments.filter(
                                  (x) => x.studentId !== s.id,
                                ),
                              }))
                            }
                          />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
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
