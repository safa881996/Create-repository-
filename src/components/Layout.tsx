import { NavLink, Outlet } from 'react-router-dom'

const LOGO = 'https://tartel.org/wp-content/uploads/2024/02/logo1.svg'

const sections = [
  {
    title: 'الرئيسية',
    links: [{ to: '/', label: 'لوحة البداية', end: true }],
  },
  {
    title: 'سجلات الأشخاص',
    links: [
      { to: '/employees', label: 'الموظفات' },
      { to: '/board', label: 'مجلس الإدارة' },
      { to: '/members', label: 'الأعضاء' },
    ],
  },
  {
    title: 'الأرشيف',
    links: [{ to: '/archive', label: 'الأرشيف الورقي' }],
  },
  {
    title: 'التعليم',
    links: [
      { to: '/students', label: 'الدارسات' },
      { to: '/courses', label: 'الدورات' },
      { to: '/enrollments', label: 'التسجيل في الدورات' },
    ],
  },
]

export function Layout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <img
            className="topbar-logo"
            src={LOGO}
            alt="جمعية ترتيل للقرآن الكريم وعلومه"
          />
          <div className="topbar-title">
            <strong>نظام ترتيل الإداري</strong>
            <span>المرحلة 1 — سجلات · أرشيف · دورات</span>
          </div>
        </div>
        <div className="topbar-actions">
          <span className="badge badge-orange">مستخدمة إدارية</span>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          {sections.map((section) => (
            <div className="sidebar-section" key={section.title}>
              <h3>{section.title}</h3>
              {section.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={'end' in link ? link.end : undefined}
                  className={({ isActive }) =>
                    `nav-link${isActive ? ' active' : ''}`
                  }
                >
                  <span className="nav-dot" />
                  {link.label}
                </NavLink>
              ))}
            </div>
          ))}
        </aside>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
