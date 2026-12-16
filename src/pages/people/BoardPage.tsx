import { type FormEvent, useMemo, useState } from 'react'
import { ConfirmDelete } from '../../components/ConfirmDelete'
import { useAppData } from '../../data/DataContext'
import { defaultAttachments, nextPersonCode, uid } from '../../data/store'
import type { BoardMember, BoardRole } from '../../types'
import { printPersonForm } from '../../utils/printForm'

const ROLES: BoardRole[] = ['رئيسة', 'نائبة', 'أمين سر', 'أمين صندوق', 'عضو']

const emptyForm = (): Omit<BoardMember, 'id' | 'code' | 'createdAt' | 'attachments'> => ({
  title: '',
  fullNameAr: '',
  fullNameEn: '',
  role: 'عضو',
  startDate: '',
  civilId: '',
  nationality: 'كويتية',
  email: '',
  phonePersonal: '',
  phoneWork: '',
  notes: '',
})

export function BoardPage() {
  const { data, setData } = useAppData()
  const [form, setForm] = useState(emptyForm())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [viewId, setViewId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const term = q.trim()
    if (!term) return data.boardMembers
    return data.boardMembers.filter((m) =>
      [m.code, m.fullNameAr, m.role, m.civilId].join(' ').includes(term),
    )
  }, [data.boardMembers, q])

  const viewing = data.boardMembers.find((m) => m.id === viewId) ?? null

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
          boardMembers: prev.boardMembers.map((m) =>
            m.id === editingId ? { ...m, ...form } : m,
          ),
        }
      }
      const row: BoardMember = {
        ...form,
        id: uid('bod'),
        code: nextPersonCode(prev.boardMembers, 'BOD'),
        attachments: defaultAttachments().filter((a) => a.kind === 'سيرة' || a.kind === 'مؤهل'),
        createdAt: new Date().toISOString(),
      }
      return { ...prev, boardMembers: [row, ...prev.boardMembers] }
    })
    setForm(emptyForm())
    setEditingId(null)
  }

  function startEdit(m: BoardMember) {
    setEditingId(m.id)
    setViewId(m.id)
    setForm({
      title: m.title,
      fullNameAr: m.fullNameAr,
      fullNameEn: m.fullNameEn,
      role: m.role,
      startDate: m.startDate,
      civilId: m.civilId,
      nationality: m.nationality,
      email: m.email,
      phonePersonal: m.phonePersonal,
      phoneWork: m.phoneWork,
      notes: m.notes,
    })
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>مجلس الإدارة</h1>
          <p>شبكة عضوات المجلس برموز BOD — ملف شخصي + طباعة استمارة.</p>
        </div>
      </div>

      <section className="panel">
        <h2>{editingId ? 'تعديل عضوة مجلس' : 'إضافة عضوة مجلس'}</h2>
        {editingId && (
          <div className="code-banner">
            الرمز: {data.boardMembers.find((m) => m.id === editingId)?.code}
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
            <Field label="منصب المجلس *">
              <select
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as BoardRole })
                }
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="تاريخ الالتحاق">
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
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
            <Field label="هاتف العمل">
              <input
                value={form.phoneWork}
                onChange={(e) => setForm({ ...form, phoneWork: e.target.value })}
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
        <h2>ملفات عضوات المجلس</h2>
        <div className="toolbar">
          <div className="field">
            <label>بحث</label>
            <input
              placeholder="رمز، اسم، منصب…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="empty">لا توجد عضوات مجلس بعد.</div>
        ) : (
          <div className="people-grid">
            {filtered.map((m) => (
              <article className="person-card" key={m.id}>
                <div className="person-avatar">{m.fullNameAr.slice(0, 1)}</div>
                <div className="code">{m.code}</div>
                <h3>{m.fullNameAr}</h3>
                <div className="role">{m.role}</div>
                <div className="row-actions" style={{ justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setViewId(m.id)}
                  >
                    دخول للملف
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      printPersonForm({
                        code: m.code,
                        title: 'استمارة عضوة مجلس إدارة',
                        fields: boardFields(m),
                      })
                    }
                  >
                    طباعة الاستمارة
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
                        boardMembers: prev.boardMembers.filter((x) => x.id !== m.id),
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
              <h2>ملف عضوة المجلس — {viewing.fullNameAr}</h2>
              <p className="hint">
                {viewing.code} · {viewing.role}
              </p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => setViewId(null)}>
              إغلاق
            </button>
          </div>
          <div className="form-grid">
            {boardFields(viewing).map((f) => (
              <div className="field" key={f.label}>
                <label>{f.label}</label>
                <input value={f.value || '—'} readOnly />
              </div>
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

function boardFields(m: BoardMember) {
  return [
    { label: 'اللقب', value: m.title },
    { label: 'الاسم بالعربية', value: m.fullNameAr },
    { label: 'الاسم بالإنجليزية', value: m.fullNameEn },
    { label: 'المنصب', value: m.role },
    { label: 'تاريخ الالتحاق', value: m.startDate },
    { label: 'الرقم المدني', value: m.civilId },
    { label: 'الجنسية', value: m.nationality },
    { label: 'البريد', value: m.email },
    { label: 'الهاتف الشخصي', value: m.phonePersonal },
    { label: 'هاتف العمل', value: m.phoneWork },
    { label: 'ملاحظات', value: m.notes },
  ]
}
