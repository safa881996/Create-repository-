import { type FormEvent, useMemo, useState } from 'react'
import { ConfirmDelete } from '../../components/ConfirmDelete'
import { useAppData } from '../../data/DataContext'
import {
  ARCHIVE_CLASS_LABEL,
  ORG_UNITS,
  PROGRAMS,
  nextArchiveCode,
  uid,
} from '../../data/store'
import type {
  ArchiveClass,
  ArchiveRecord,
  ArchiveStatus,
  Direction,
  DocType,
  PersonRefType,
  RelationType,
} from '../../types'

const DOC_TYPES: DocType[] = ['وارد', 'صادر', 'عام', 'قرار', 'محضر', 'أخرى']
const RELATIONS: RelationType[] = [
  'مشاركة داخلية',
  'مشاركة خارجية',
  'استضافة',
  'زيارة',
  'توثيق مشروع',
  'مواد إعلامية',
  'يوم قرآني',
  'دورة',
]

type FormState = Omit<ArchiveRecord, 'id' | 'fileCode' | 'createdAt'>

function blankForm(archiveClass: ArchiveClass): FormState {
  return {
    archiveClass,
    title: '',
    docType: 'عام',
    direction: 'داخلي',
    orgUnit: ORG_UNITS[0],
    counterparty: '',
    personRefType: '',
    personRefId: '',
    personRefLabel: '',
    docDate: '',
    dateFrom: '',
    dateTo: '',
    status: archiveClass === 'inbox' ? 'بانتظار الحفظ' : 'مؤرشف',
    physicalLocation: '',
    notes: '',
    createdBy: 'مستخدمة إدارية',
    relationType: archiveClass === 'events' ? 'دورة' : '',
    activityNature: '',
    occasion: '',
    projectOrProgram: '',
    country: 'الكويت',
    venue: 'مقر الجمعية',
    mediaKinds: '',
    mediaCounts: '',
    sendingUnit: '',
    manualRef: '',
  }
}

export function ArchivePage() {
  const { data, setData } = useAppData()
  const [cls, setCls] = useState<ArchiveClass>('admin')
  const [form, setForm] = useState<FormState>(() => blankForm('admin'))
  const [editingId, setEditingId] = useState<string | null>(null)
  const [filters, setFilters] = useState({
    q: '',
    orgUnit: '',
    docType: '',
    counterparty: '',
    person: '',
    from: '',
    to: '',
    relation: '',
    project: '',
  })

  const counts = useMemo(
    () => ({
      admin: data.archive.filter((a) => a.archiveClass === 'admin').length,
      events: data.archive.filter((a) => a.archiveClass === 'events').length,
      inbox: data.archive.filter((a) => a.archiveClass === 'inbox').length,
      pending: data.archive.filter((a) => a.status === 'بانتظار الحفظ').length,
    }),
    [data.archive],
  )

  const previewCode = useMemo(() => {
    if (editingId) {
      return data.archive.find((a) => a.id === editingId)?.fileCode || '—'
    }
    return nextArchiveCode(
      form.archiveClass,
      {
        docType: form.docType,
        relationType: form.relationType || undefined,
        direction: form.direction,
        year: (form.docDate || form.dateFrom || '').slice(0, 4) || undefined,
      },
      data.archive,
    )
  }, [editingId, data.archive, form])

  const personOptions = useMemo(() => {
    if (form.personRefType === 'موظف') {
      return data.employees.map((e) => ({ id: e.id, label: `${e.code} — ${e.fullNameAr}` }))
    }
    if (form.personRefType === 'مجلس إدارة') {
      return data.boardMembers.map((e) => ({
        id: e.id,
        label: `${e.code} — ${e.fullNameAr}`,
      }))
    }
    if (form.personRefType === 'عضو') {
      return data.members.map((e) => ({ id: e.id, label: `${e.code} — ${e.fullNameAr}` }))
    }
    return []
  }, [form.personRefType, data])

  const rows = useMemo(() => {
    return data.archive
      .filter((a) => a.archiveClass === cls)
      .filter((a) => {
        if (filters.orgUnit && a.orgUnit !== filters.orgUnit) return false
        if (filters.docType && a.docType !== filters.docType) return false
        if (filters.counterparty && !a.counterparty.includes(filters.counterparty))
          return false
        if (filters.person && !a.personRefLabel.includes(filters.person)) return false
        if (filters.relation && a.relationType !== filters.relation) return false
        if (filters.project && a.projectOrProgram !== filters.project) return false
        if (filters.from) {
          const d = a.docDate || a.dateFrom
          if (d && d < filters.from) return false
        }
        if (filters.to) {
          const d = a.docDate || a.dateTo || a.dateFrom
          if (d && d > filters.to) return false
        }
        const term = filters.q.trim()
        if (!term) return true
        return [a.fileCode, a.title, a.manualRef, a.counterparty, a.physicalLocation, a.notes]
          .join(' ')
          .includes(term)
      })
  }, [data.archive, cls, filters])

  function switchClass(next: ArchiveClass) {
    setCls(next)
    setEditingId(null)
    setForm(blankForm(next))
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) {
      window.alert('عنوان المعاملة / الحدث مطلوب')
      return
    }
    if (!form.physicalLocation.trim() && form.status === 'مؤرشف') {
      window.alert('الموقع المادي مطلوب للقيد المؤرشف')
      return
    }

    const personLabel =
      personOptions.find((p) => p.id === form.personRefId)?.label || form.personRefLabel

    setData((prev) => {
      if (editingId) {
        return {
          ...prev,
          archive: prev.archive.map((a) =>
            a.id === editingId
              ? { ...a, ...form, personRefLabel: personLabel }
              : a,
          ),
        }
      }
      const year = (form.docDate || form.dateFrom || '').slice(0, 4) || undefined
      const fileCode = nextArchiveCode(
        form.archiveClass,
        {
          docType: form.docType,
          relationType: form.relationType || undefined,
          direction: form.direction,
          year,
        },
        prev.archive,
      )
      const row: ArchiveRecord = {
        ...form,
        personRefLabel: personLabel,
        id: uid('arc'),
        fileCode,
        createdAt: new Date().toISOString(),
      }
      return { ...prev, archive: [row, ...prev.archive] }
    })
    setForm(blankForm(cls))
    setEditingId(null)
  }

  function promote(id: string) {
    setData((prev) => ({
      ...prev,
      archive: prev.archive.map((a) =>
        a.id === id
          ? {
              ...a,
              archiveClass: 'admin' as const,
              status: 'مؤرشف' as const,
            }
          : a,
      ),
    }))
  }

  function startEdit(row: ArchiveRecord) {
    setCls(row.archiveClass)
    setEditingId(row.id)
    const { id: _id, fileCode: _fc, createdAt: _c, ...rest } = row
    setForm(rest)
  }

  function printList() {
    const w = window.open('', '_blank', 'noopener,noreferrer,width=1000,height=700')
    if (!w) return
    const body = rows
      .map(
        (r) =>
          `<tr><td>${r.fileCode}</td><td>${r.title}</td><td>${r.docType}</td><td>${r.physicalLocation}</td><td>${r.status}</td></tr>`,
      )
      .join('')
    w.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/><title>قائمة الأرشيف</title>
      <style>body{font-family:Cairo,Arial,sans-serif;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:8px;text-align:right}th{background:#710D21;color:#fff}h1{color:#710D21}</style>
      </head><body><h1>جمعية ترتيل — ${ARCHIVE_CLASS_LABEL[cls]}</h1>
      <table><thead><tr><th>الرمز</th><th>العنوان</th><th>النوع</th><th>الموقع المادي</th><th>الحالة</th></tr></thead><tbody>${body}</tbody></table>
      <script>window.onload=()=>window.print()</script></body></html>`)
    w.document.close()
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>الأرشيف الورقي</h1>
          <p>
            فهرسة ترتيل: إداري · فعاليات/دورات · طابور حفظ — رموز مولَّدة وموقع مادي.
            لا بيانات من أنظمة أخرى.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="value">{counts.admin}</div>
          <div className="label">{ARCHIVE_CLASS_LABEL.admin}</div>
        </div>
        <div className="stat-card">
          <div className="value">{counts.events}</div>
          <div className="label">{ARCHIVE_CLASS_LABEL.events}</div>
        </div>
        <div className="stat-card">
          <div className="value">{counts.inbox}</div>
          <div className="label">{ARCHIVE_CLASS_LABEL.inbox}</div>
        </div>
        <div className="stat-card">
          <div className="value">{counts.pending}</div>
          <div className="label">بانتظار الحفظ</div>
        </div>
      </div>

      <div className="category-tabs">
        {(Object.keys(ARCHIVE_CLASS_LABEL) as ArchiveClass[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`category-tab${cls === key ? ' active' : ''}`}
            onClick={() => switchClass(key)}
          >
            {ARCHIVE_CLASS_LABEL[key]}
          </button>
        ))}
      </div>

      <section className="panel">
        <h2>{editingId ? 'تعديل قيد' : 'إضافة قيد أرشيفي'}</h2>
        <div className="code-banner">رمز الملف: {previewCode}</div>
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <Field label="عنوان المعاملة / الحدث *">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder={
                  cls === 'events'
                    ? 'المناسبة – المكان – العام – الدولة'
                    : 'اسم المعاملة'
                }
                required
              />
            </Field>
            {cls === 'events' && (
              <Field label="نوع العلاقة">
                <select
                  value={form.relationType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      relationType: e.target.value as RelationType,
                    })
                  }
                >
                  {RELATIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <Field label="نوع المستند">
              <select
                value={form.docType}
                onChange={(e) =>
                  setForm({ ...form, docType: e.target.value as DocType })
                }
              >
                {DOC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="التوجيه">
              <select
                value={form.direction}
                onChange={(e) =>
                  setForm({ ...form, direction: e.target.value as Direction })
                }
              >
                <option value="داخلي">داخلي</option>
                <option value="خارجي">خارجي</option>
              </select>
            </Field>
            <Field label="القسم / اللجنة">
              <select
                value={form.orgUnit}
                onChange={(e) => setForm({ ...form, orgUnit: e.target.value })}
              >
                {ORG_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="الجهة المقابلة">
              <input
                value={form.counterparty}
                onChange={(e) => setForm({ ...form, counterparty: e.target.value })}
                placeholder="وزارة، شريك…"
              />
            </Field>
            <Field label="ربط بشخص (اختياري)">
              <select
                value={form.personRefType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    personRefType: e.target.value as PersonRefType,
                    personRefId: '',
                  })
                }
              >
                <option value="">—</option>
                <option value="موظف">موظفة</option>
                <option value="مجلس إدارة">عضوة مجلس</option>
                <option value="عضو">عضو جمعية</option>
              </select>
            </Field>
            <Field label="الشخص المرتبط">
              <select
                value={form.personRefId}
                onChange={(e) => setForm({ ...form, personRefId: e.target.value })}
                disabled={!form.personRefType}
              >
                <option value="">—</option>
                {personOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="تاريخ المستند">
              <input
                type="date"
                value={form.docDate}
                onChange={(e) => setForm({ ...form, docDate: e.target.value })}
              />
            </Field>
            {cls === 'events' && (
              <>
                <Field label="من تاريخ">
                  <input
                    type="date"
                    value={form.dateFrom}
                    onChange={(e) => setForm({ ...form, dateFrom: e.target.value })}
                  />
                </Field>
                <Field label="إلى تاريخ">
                  <input
                    type="date"
                    value={form.dateTo}
                    onChange={(e) => setForm({ ...form, dateTo: e.target.value })}
                  />
                </Field>
                <Field label="المناسبة">
                  <input
                    value={form.occasion}
                    onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                  />
                </Field>
                <Field label="البرنامج / المشروع">
                  <select
                    value={form.projectOrProgram}
                    onChange={(e) =>
                      setForm({ ...form, projectOrProgram: e.target.value })
                    }
                  >
                    <option value="">—</option>
                    {PROGRAMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="الدولة">
                  <input
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                  />
                </Field>
                <Field label="المكان">
                  <input
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  />
                </Field>
                <Field label="طبيعة النشاط">
                  <input
                    value={form.activityNature}
                    onChange={(e) =>
                      setForm({ ...form, activityNature: e.target.value })
                    }
                  />
                </Field>
                <Field label="وسائط (اختياري)">
                  <input
                    value={form.mediaKinds}
                    onChange={(e) => setForm({ ...form, mediaKinds: e.target.value })}
                    placeholder="صور / فيديو / تصاميم"
                  />
                </Field>
              </>
            )}
            {cls === 'inbox' && (
              <>
                <Field label="اللجنة المرسلة">
                  <input
                    value={form.sendingUnit}
                    onChange={(e) => setForm({ ...form, sendingUnit: e.target.value })}
                  />
                </Field>
                <Field label="رقم الإشارة">
                  <input
                    value={form.manualRef}
                    onChange={(e) => setForm({ ...form, manualRef: e.target.value })}
                  />
                </Field>
              </>
            )}
            <Field label="الموقع المادي *">
              <input
                value={form.physicalLocation}
                onChange={(e) =>
                  setForm({ ...form, physicalLocation: e.target.value })
                }
                placeholder="خزانة / رف / مجلد"
              />
            </Field>
            <Field label="الحالة">
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ArchiveStatus })
                }
              >
                <option value="مسودة">مسودة</option>
                <option value="بانتظار الحفظ">بانتظار الحفظ</option>
                <option value="مؤرشف">مؤرشف</option>
              </select>
            </Field>
            <Field label="أرشفة بواسطة">
              <input
                value={form.createdBy}
                onChange={(e) => setForm({ ...form, createdBy: e.target.value })}
              />
            </Field>
            <Field label="ملاحظات / تقرير مختصر" className="full">
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </Field>
          </div>
          <div className="toolbar" style={{ marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              {editingId
                ? 'حفظ التعديل'
                : cls === 'events'
                  ? 'حفظ وأرشفة'
                  : cls === 'inbox'
                    ? 'إضافة للطابور'
                    : 'حفظ في الأرشيف العام'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setEditingId(null)
                  setForm(blankForm(cls))
                }}
              >
                إلغاء
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>بحث ونتائج — {ARCHIVE_CLASS_LABEL[cls]}</h2>
        <div className="toolbar">
          <div className="field">
            <label>بحث حر</label>
            <input
              placeholder="رمز، اسم معاملة، رقم إشارة…"
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            />
          </div>
          <div className="field">
            <label>القسم</label>
            <select
              value={filters.orgUnit}
              onChange={(e) => setFilters({ ...filters, orgUnit: e.target.value })}
            >
              <option value="">الكل</option>
              {ORG_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>النوع</label>
            <select
              value={filters.docType}
              onChange={(e) => setFilters({ ...filters, docType: e.target.value })}
            >
              <option value="">الكل</option>
              {DOC_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>من</label>
            <input
              type="date"
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
            />
          </div>
          <div className="field">
            <label>إلى</label>
            <input
              type="date"
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
            />
          </div>
          {cls === 'events' && (
            <>
              <div className="field">
                <label>العلاقة</label>
                <select
                  value={filters.relation}
                  onChange={(e) =>
                    setFilters({ ...filters, relation: e.target.value })
                  }
                >
                  <option value="">الكل</option>
                  {RELATIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>البرنامج</label>
                <select
                  value={filters.project}
                  onChange={(e) =>
                    setFilters({ ...filters, project: e.target.value })
                  }
                >
                  <option value="">الكل</option>
                  {PROGRAMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={printList}>
            طباعة القائمة
          </button>
          <span className="hint">{rows.length} نتيجة</span>
        </div>

        {rows.length === 0 ? (
          <div className="empty">لا قيود في هذا الصنف بعد.</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>الرمز</th>
                  <th>العنوان</th>
                  <th>النوع</th>
                  <th>القسم</th>
                  <th>الجهة</th>
                  <th>التاريخ</th>
                  <th>الموقع المادي</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.fileCode}</td>
                    <td>
                      {r.title}
                      {r.personRefLabel ? (
                        <div className="hint">مرتبط: {r.personRefLabel}</div>
                      ) : null}
                    </td>
                    <td>{r.docType}</td>
                    <td>{r.orgUnit}</td>
                    <td>{r.counterparty || '—'}</td>
                    <td>{r.docDate || r.dateFrom || '—'}</td>
                    <td>{r.physicalLocation || '—'}</td>
                    <td>
                      <span
                        className={
                          r.status === 'مؤرشف' ? 'badge badge-ok' : 'badge badge-orange'
                        }
                      >
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => startEdit(r)}
                        >
                          تعديل
                        </button>
                        {r.status === 'بانتظار الحفظ' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => promote(r.id)}
                          >
                            حفظ في الأرشيف العام
                          </button>
                        )}
                        <ConfirmDelete
                          onConfirm={() =>
                            setData((prev) => ({
                              ...prev,
                              archive: prev.archive.filter((x) => x.id !== r.id),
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
