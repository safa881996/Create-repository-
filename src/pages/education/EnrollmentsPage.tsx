import { type FormEvent, useMemo, useState } from 'react'
import { ConfirmDelete } from '../../components/ConfirmDelete'
import { useAppData } from '../../data/DataContext'
import { nextEnrollmentCode, uid } from '../../data/store'
import type { Enrollment } from '../../types'

export function EnrollmentsPage() {
  const { data, setData } = useAppData()
  const [studentId, setStudentId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [filterCourse, setFilterCourse] = useState('')
  const [filterStudent, setFilterStudent] = useState('')

  const active = useMemo(
    () => data.enrollments.filter((e) => e.status === 'مسجّلة'),
    [data.enrollments],
  )

  const rows = useMemo(() => {
    return active.filter((e) => {
      if (filterCourse && e.courseId !== filterCourse) return false
      if (filterStudent && e.studentId !== filterStudent) return false
      return true
    })
  }, [active, filterCourse, filterStudent])

  function enroll(e: FormEvent) {
    e.preventDefault()
    if (!studentId || !courseId) {
      window.alert('اختاري دارسة ودورة')
      return
    }
    const exists = data.enrollments.some(
      (x) =>
        x.studentId === studentId &&
        x.courseId === courseId &&
        x.status === 'مسجّلة',
    )
    if (exists) {
      window.alert('الدارسة مسجّلة مسبقًا في هذه الدورة')
      return
    }
    setData((prev) => {
      const row: Enrollment = {
        id: uid('enr'),
        code: nextEnrollmentCode(prev.enrollments),
        studentId,
        courseId,
        status: 'مسجّلة',
        enrolledAt: new Date().toISOString(),
      }
      return { ...prev, enrollments: [row, ...prev.enrollments] }
    })
    setStudentId('')
    setCourseId('')
  }

  function unenroll(id: string) {
    setData((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) =>
        e.id === id ? { ...e, status: 'ملغاة' } : e,
      ),
    }))
  }

  function labelStudent(id: string) {
    const s = data.students.find((x) => x.id === id)
    return s ? `${s.code} — ${s.fullNameAr}` : id
  }

  function labelCourse(id: string) {
    const c = data.courses.find((x) => x.id === id)
    return c ? `${c.code} — ${c.name}` : id
  }

  function printRoster() {
    if (!filterCourse) {
      window.alert('اختاري دورة من فلتر الدورة لطباعة كشف الملتحقات')
      return
    }
    const course = data.courses.find((c) => c.id === filterCourse)
    const body = rows
      .map(
        (r, i) =>
          `<tr><td>${i + 1}</td><td>${labelStudent(r.studentId)}</td><td>${r.code}</td><td>${r.enrolledAt.slice(0, 10)}</td></tr>`,
      )
      .join('')
    const w = window.open('', '_blank', 'noopener,noreferrer,width=900,height=700')
    if (!w) return
    w.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/>
      <title>كشف ملتحقات</title>
      <style>body{font-family:Cairo,Arial,sans-serif;padding:20px}h1{color:#710D21}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:8px;text-align:right}th{background:#710D21;color:#fff}</style>
      </head><body><h1>جمعية ترتيل — كشف ملتحقات</h1>
      <p>${course?.code || ''} — ${course?.name || ''}</p>
      <table><thead><tr><th>#</th><th>الدارسة</th><th>رمز التسجيل</th><th>تاريخ التسجيل</th></tr></thead>
      <tbody>${body || '<tr><td colspan="4">لا ملتحقات</td></tr>'}</tbody></table>
      <script>window.onload=()=>window.print()</script></body></html>`)
    w.document.close()
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>التسجيل في الدورات</h1>
          <p>
            ربط many-to-many: دارسة ↔ دورة — تسجيل وإلغاء برموز ENR.
          </p>
        </div>
      </div>

      <section className="panel">
        <h2>تسجيل دارسة في دورة</h2>
        <form onSubmit={enroll} className="enroll-box">
          <div className="field">
            <label>الدارسة</label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            >
              <option value="">— اختاري —</option>
              {data.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.fullNameAr}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>الدورة</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              required
            >
              <option value="">— اختاري —</option>
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary">
            تسجيل
          </button>
        </form>
        {data.students.length === 0 || data.courses.length === 0 ? (
          <p className="hint" style={{ marginTop: '0.75rem' }}>
            أضيفي دارسات ودورات أولًا من الشاشات المخصصة.
          </p>
        ) : null}
      </section>

      <section className="panel">
        <h2>التسجيلات النشطة</h2>
        <div className="toolbar">
          <div className="field">
            <label>تصفية حسب الدورة</label>
            <select
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
            >
              <option value="">الكل</option>
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>تصفية حسب الدارسة</label>
            <select
              value={filterStudent}
              onChange={(e) => setFilterStudent(e.target.value)}
            >
              <option value="">الكل</option>
              {data.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.fullNameAr}
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="btn btn-secondary" onClick={printRoster}>
            طباعة كشف الملتحقات
          </button>
        </div>

        {rows.length === 0 ? (
          <div className="empty">لا تسجيلات نشطة.</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>رمز التسجيل</th>
                  <th>الدارسة</th>
                  <th>الدورة</th>
                  <th>تاريخ التسجيل</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.code}</td>
                    <td>{labelStudent(r.studentId)}</td>
                    <td>{labelCourse(r.courseId)}</td>
                    <td>{r.enrolledAt.slice(0, 10)}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => unenroll(r.id)}
                        >
                          إلغاء التسجيل
                        </button>
                        <ConfirmDelete
                          label="حذف نهائي"
                          onConfirm={() =>
                            setData((prev) => ({
                              ...prev,
                              enrollments: prev.enrollments.filter(
                                (x) => x.id !== r.id,
                              ),
                            }))
                          }
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
