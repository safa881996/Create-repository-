import { type FormEvent, useMemo, useState } from 'react'
import { ConfirmDelete } from '../../components/ConfirmDelete'
import { useAppData } from '../../data/DataContext'
import { PROGRAMS, TRACKS, nextCourseCode, uid } from '../../data/store'
import type { Course, CourseStatus } from '../../types'

const emptyForm = (): Omit<Course, 'id' | 'code' | 'createdAt'> => ({
  name: '',
  track: 'تجويد',
  program: PROGRAMS[0],
  startDate: '',
  endDate: '',
  status: 'قادمة',
  description: '',
})

export function CoursesPage() {
  const { data, setData } = useAppData()
  const [form, setForm] = useState(emptyForm())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const term = q.trim()
    if (!term) return data.courses
    return data.courses.filter((c) =>
      [c.code, c.name, c.track, c.program, c.status].join(' ').includes(term),
    )
  }, [data.courses, q])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) {
      window.alert('اسم الدورة مطلوب')
      return
    }
    setData((prev) => {
      if (editingId) {
        return {
          ...prev,
          courses: prev.courses.map((c) =>
            c.id === editingId ? { ...c, ...form } : c,
          ),
        }
      }
      const year = (form.startDate || '').slice(0, 4) || undefined
      const row: Course = {
        ...form,
        id: uid('crs'),
        code: nextCourseCode(prev.courses, form.track, year),
        createdAt: new Date().toISOString(),
      }
      return { ...prev, courses: [row, ...prev.courses] }
    })
    setForm(emptyForm())
    setEditingId(null)
  }

  function startEdit(c: Course) {
    setEditingId(c.id)
    setForm({
      name: c.name,
      track: c.track,
      program: c.program,
      startDate: c.startDate,
      endDate: c.endDate,
      status: c.status,
      description: c.description,
    })
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>الدورات</h1>
          <p>تعريف الدورات برموز CRS — الربط بالدارسات من شاشة التسجيل.</p>
        </div>
      </div>

      <section className="panel">
        <h2>{editingId ? 'تعديل دورة' : 'إضافة دورة'}</h2>
        {editingId && (
          <div className="code-banner">
            الرمز: {data.courses.find((c) => c.id === editingId)?.code}
          </div>
        )}
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <Field label="اسم الدورة *">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </Field>
            <Field label="المسار">
              <select
                value={form.track}
                onChange={(e) => setForm({ ...form, track: e.target.value })}
              >
                {TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="البرنامج">
              <select
                value={form.program}
                onChange={(e) => setForm({ ...form, program: e.target.value })}
              >
                {PROGRAMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="الحالة">
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as CourseStatus })
                }
              >
                <option value="قادمة">قادمة</option>
                <option value="جارية">جارية</option>
                <option value="منتهية">منتهية</option>
                <option value="ملغاة">ملغاة</option>
              </select>
            </Field>
            <Field label="تاريخ البداية">
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </Field>
            <Field label="تاريخ النهاية">
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </Field>
            <Field label="وصف مختصر" className="full">
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Field>
          </div>
          <div className="toolbar" style={{ marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'حفظ التعديل' : 'حفظ الدورة'}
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
        <h2>قائمة الدورات</h2>
        <div className="toolbar">
          <div className="field">
            <label>بحث</label>
            <input value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="empty">لا توجد دورات بعد.</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>الرمز</th>
                  <th>الاسم</th>
                  <th>المسار</th>
                  <th>البرنامج</th>
                  <th>الفترة</th>
                  <th>الحالة</th>
                  <th>الملتحقات</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const count = data.enrollments.filter(
                    (e) => e.courseId === c.id && e.status === 'مسجّلة',
                  ).length
                  return (
                    <tr key={c.id}>
                      <td>{c.code}</td>
                      <td>{c.name}</td>
                      <td>{c.track}</td>
                      <td>{c.program}</td>
                      <td>
                        {c.startDate || '—'} → {c.endDate || '—'}
                      </td>
                      <td>
                        <span className="badge">{c.status}</span>
                      </td>
                      <td>{count}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => startEdit(c)}
                          >
                            تعديل
                          </button>
                          <ConfirmDelete
                            onConfirm={() =>
                              setData((prev) => ({
                                ...prev,
                                courses: prev.courses.filter((x) => x.id !== c.id),
                                enrollments: prev.enrollments.filter(
                                  (x) => x.courseId !== c.id,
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
