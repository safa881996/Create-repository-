import { Link } from 'react-router-dom'
import { useAppData } from '../data/DataContext'
import { ARCHIVE_CLASS_LABEL } from '../data/store'

const LOGO = 'https://tartel.org/wp-content/uploads/2024/02/logo1.svg'

const modules = [
  {
    to: '/employees',
    title: 'الموظفات',
    desc: 'ملفات شخصية حية + طباعة استمارة برمز EMP.',
  },
  {
    to: '/board',
    title: 'مجلس الإدارة',
    desc: 'شبكة عضوات المجلس برموز BOD وملفات قابلة للطباعة.',
  },
  {
    to: '/members',
    title: 'الأعضاء',
    desc: 'سجل عضوية الجمعية منفصل عن الموظف والمجلس.',
  },
  {
    to: '/archive',
    title: 'الأرشيف الورقي',
    desc: 'إداري · فعاليات · طابور حفظ — رموز وترتيب موقع مادي.',
  },
  {
    to: '/students',
    title: 'الدارسات',
    desc: 'تسجيل الدارسات برموز STD.',
  },
  {
    to: '/courses',
    title: 'الدورات والتسجيل',
    desc: 'دورات CRS وربط many-to-many مع الدارسات.',
  },
]

export function HomePage() {
  const { data } = useAppData()
  const byClass = {
    admin: data.archive.filter((a) => a.archiveClass === 'admin').length,
    events: data.archive.filter((a) => a.archiveClass === 'events').length,
    inbox: data.archive.filter((a) => a.archiveClass === 'inbox').length,
  }

  const stats = [
    { label: 'موظفات', value: data.employees.length },
    { label: 'مجلس إدارة', value: data.boardMembers.length },
    { label: 'أعضاء', value: data.members.length },
    { label: ARCHIVE_CLASS_LABEL.admin, value: byClass.admin },
    { label: ARCHIVE_CLASS_LABEL.events, value: byClass.events },
    { label: 'دارسات / دورات', value: `${data.students.length} / ${data.courses.length}` },
  ]

  return (
    <>
      <section className="home-hero">
        <h1>جمعية ترتيل للقرآن الكريم وعلومه</h1>
        <p>
          نظام إداري للمرحلة الأولى: سجلات الأشخاص، الأرشيف الورقي، والدارسات
          مع الدورات — بهوية ترتيل الرسمية فقط.
        </p>
        <img src={LOGO} alt="جمعية ترتيل للقرآن الكريم وعلومه" />
      </section>

      <div className="stats-grid">
        {stats.map((s, i) => (
          <div
            className="stat-card"
            key={s.label}
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <div className="value">{s.value}</div>
            <div className="label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="module-grid">
        {modules.map((m, i) => (
          <Link
            className="module-card"
            to={m.to}
            key={m.to}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <h3>{m.title}</h3>
            <p>{m.desc}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
