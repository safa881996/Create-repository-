import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { DataProvider } from './data/DataContext'
import { ArchivePage } from './pages/archive/ArchivePage'
import { CoursesPage } from './pages/education/CoursesPage'
import { EnrollmentsPage } from './pages/education/EnrollmentsPage'
import { StudentsPage } from './pages/education/StudentsPage'
import { HomePage } from './pages/HomePage'
import { BoardPage } from './pages/people/BoardPage'
import { EmployeesPage } from './pages/people/EmployeesPage'
import { MembersPage } from './pages/people/MembersPage'

export default function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="board" element={<BoardPage />} />
            <Route path="members" element={<MembersPage />} />
            <Route path="archive" element={<ArchivePage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="enrollments" element={<EnrollmentsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DataProvider>
  )
}
