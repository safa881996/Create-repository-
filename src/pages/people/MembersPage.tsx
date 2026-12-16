import { type FormEvent, useMemo, useState } from 'react'
import { ConfirmDelete } from '../../components/ConfirmDelete'
import { useAppData } from '../../data/DataContext'
import { defaultAttachments, nextPersonCode, uid } from '../../data/store'
import type { Member } from '../../types'
import { printPersonForm } from '../../utils/printForm'

const emptyForm = (): Omit<Member, 'id' | 'code' | 'createdAt' | 'attachments'> => ({
  title: '',
  fullNameAr: '',
  fullNameEn: '',
  membershipNo: '',
  membershipDate: '',
  civilId: '',
  nationality: 'كويتية',
  email: '',
  phonePersonal: '',
  status: 'نشطة',
  notes: '',
})

export function MembersPage() {
  const { data, setData } = useAppData()
  const [form, setForm] = useState(emptyForm())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const term = q.trim()
    if (!term) return data.members
    return data.members.filter((m) =>
      [m.code, m.fullNameAr, m.membershipNo, m.civilId, m.status]
        .join(' ')
        .includes(term),
    )
  }, [data.members, q])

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
          members: prev.members.map((m) =>
            m.id === editingId ? { ...m, ...form } : m,
          ),
        }
      }
      const code = nextPersonCode(prev.members, 'MEM')
      const row: Member = {
        ...form,
        membershipNo: form.membershipNo || code,
        id: uid('mem'),
        code,
        attachments: defaultAttachments().filter((a) => a.kind === 'سيرة'),
        createdAt: new Date().toISOString(),
      }
      return { ...prev, members: [row, ...prev.members] }
    })
    setForm(emptyForm())
    setEditingId(null)
  }

  function startEdit(m: Member) {
    setEditingId(m.id)
    setForm({
      title: m.title,
      fullNameAr: m.fullNameAr,
      fullNameEn: m.fullNameEn,
      membershipNo: m.membershipNo,
      membershipDate: m.membershipDate,
      civilId: m.civilId,
      nationality: m.nationality,
      email: m.email,
      phonePersonal: m.phonePersonal,
      status: m.status,
      notes: m.notes,
    })
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>أعضاء الجمعية</h1>
          <p>سجل عضوية منفصل عن الموظفات ومجلس الإدارة — رموز MEM.</p>
        </div>
      </div>

      <section className="panel">
        <h2>{editingId ? 'تعديل عضو' : 'إضافة عضو'}</h2>
        {editingId && (
          <div className="code-banner">
            الرمز: {data.members.find((m) => m.id === editingId)?.code}
          </div>
        )}
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <Field label="اللقب">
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
            <Field label="الاسم بالإنجليزية">
              <input
                value={form.fullNameEn}
                onChange={(e) => setForm({ ...form, fullNameEn: e.target.value })}
              />
            </Field>
            <Field label="رقم العضوية">
              <input
                value={form.membershipNo}
                onChange={(e) => setForm({ ...form, membershipNo: e.target.value })}
                placeholder="يُعبَّأ تلقائيًا من الرمز إن تُرك فارغًا"
              />
            </Field>
            <Field label="تاريخ الانتساب">
              <input
                type="date"
                value={form.membershipDate}
                onChange={(e) => setForm({ ...form, membershipDate: e.target.value })}
              />
            </Field>
            <Field label="حالة العضوية">
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as Member['status'],
                  })
                }
              >
                <option value="نشطة">نشطة</option>
                <option value="موقوفة">موقوفة</option>
              </select>
            </Field>
            <Field label="الرقم المدني">
              <input
                value={form.civilId}
                onChange={(e) => setForm({ ...form, civilId: e.target.value })}
              />
            </Field>
            <Field label="الجنسية">
              <input
                value={form.nationality}
                onChange={(e) => setForm({ ...form, nationality: e.target.value })}
              />
            </Field>
            <Field label="البريد">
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
            <Field label="ملاحظات" className="full">
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </Field>
          </div>
          <div className="toolbar" style={{ marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'حفظ التعديل' : 'حفظ العضوية'}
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
        <h2>قائمة الأعضاء</h2>
        <div className="toolbar">
          <div className="field">
            <label>بحث</label>
            <input
              placeholder="رمز، اسم، رقم عضوية…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="empty">لا يوجد أعضاء بعد.</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>الرمز</th>
                  <th>الاسم</th>
                  <th>رقم العضوية</th>
                  <th>تاريخ الانتساب</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td>{m.code}</td>
                    <td>{m.fullNameAr}</td>
                    <td>{m.membershipNo}</td>
                    <td>{m.membershipDate || '—'}</td>
                    <td>
                      <span className={m.status === 'نشطة' ? 'badge badge-ok' : 'badge'}>
                        {m.status}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            printPersonForm({
                              code: m.code,
                              title: 'استمارة عضوية جمعية ترتيل',
                              fields: [
                                { label: 'الاسم', value: m.fullNameAr },
                                { label: 'رقم العضوية', value: m.membershipNo },
                                { label: 'تاريخ الانتساب', value: m.membershipDate },
                                { label: 'الحالة', value: m.status },
                                { label: 'الرقم المدني', value: m.civilId },
                                { label: 'الهاتف', value: m.phonePersonal },
                                { label: 'البريد', value: m.email },
                              ],
                            })
                          }
                        >
                          طباعة
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => startEdit(m)}
                        >
                          تعديل
                        </button>
                        <ConfirmDelete
                          onConfirm={() =>
                            setData((prev) => ({
                              ...prev,
                              members: prev.members.filter((x) => x.id !== m.id),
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
