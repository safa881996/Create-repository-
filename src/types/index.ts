/** Tartel Phase-1 types — aligned with docs/tartel-archive-pattern.md */

export type BoardRole =
  | 'رئيسة'
  | 'نائبة'
  | 'أمين سر'
  | 'أمين صندوق'
  | 'عضو'

export type ArchiveClass = 'admin' | 'events' | 'inbox'

export type ArchiveStatus = 'مسودة' | 'بانتظار الحفظ' | 'مؤرشف'

export type DocType = 'وارد' | 'صادر' | 'عام' | 'قرار' | 'محضر' | 'أخرى'

export type Direction = 'داخلي' | 'خارجي'

export type CourseStatus = 'قادمة' | 'جارية' | 'منتهية' | 'ملغاة'

export type PersonRefType = 'موظف' | 'مجلس إدارة' | 'عضو' | ''

export type RelationType =
  | 'مشاركة داخلية'
  | 'مشاركة خارجية'
  | 'استضافة'
  | 'زيارة'
  | 'توثيق مشروع'
  | 'مواد إعلامية'
  | 'يوم قرآني'
  | 'دورة'

export type AttachmentKind = 'سيرة' | 'مؤهل' | 'عقد' | 'إذن عمل' | 'أخرى'

export interface AttachmentStatus {
  kind: AttachmentKind
  present: boolean
  note: string
}

export interface Employee {
  id: string
  code: string
  title: string
  fullNameAr: string
  fullNameEn: string
  civilId: string
  jobTitle: string
  hireDate: string
  qualification: string
  nationality: string
  passport: string
  email: string
  phonePersonal: string
  phoneWork: string
  phoneAbroad: string
  attachments: AttachmentStatus[]
  notes: string
  createdAt: string
}

export interface BoardMember {
  id: string
  code: string
  title: string
  fullNameAr: string
  fullNameEn: string
  role: BoardRole
  startDate: string
  civilId: string
  nationality: string
  email: string
  phonePersonal: string
  phoneWork: string
  attachments: AttachmentStatus[]
  notes: string
  createdAt: string
}

export interface Member {
  id: string
  code: string
  title: string
  fullNameAr: string
  fullNameEn: string
  membershipNo: string
  membershipDate: string
  civilId: string
  nationality: string
  email: string
  phonePersonal: string
  status: 'نشطة' | 'موقوفة'
  attachments: AttachmentStatus[]
  notes: string
  createdAt: string
}

export interface ArchiveRecord {
  id: string
  fileCode: string
  archiveClass: ArchiveClass
  title: string
  docType: DocType
  direction: Direction
  orgUnit: string
  counterparty: string
  personRefType: PersonRefType
  personRefId: string
  personRefLabel: string
  docDate: string
  dateFrom: string
  dateTo: string
  status: ArchiveStatus
  physicalLocation: string
  notes: string
  createdBy: string
  /** events-only */
  relationType: RelationType | ''
  activityNature: string
  occasion: string
  projectOrProgram: string
  country: string
  venue: string
  mediaKinds: string
  mediaCounts: string
  /** inbox-only */
  sendingUnit: string
  manualRef: string
  createdAt: string
}

export interface Student {
  id: string
  code: string
  fullNameAr: string
  civilId: string
  phone: string
  email: string
  birthDate: string
  status: 'نشطة' | 'موقوفة'
  notes: string
  createdAt: string
}

export interface Course {
  id: string
  code: string
  name: string
  track: string
  program: string
  startDate: string
  endDate: string
  status: CourseStatus
  description: string
  createdAt: string
}

export interface Enrollment {
  id: string
  code: string
  studentId: string
  courseId: string
  status: 'مسجّلة' | 'ملغاة'
  enrolledAt: string
}

export interface AppData {
  employees: Employee[]
  boardMembers: BoardMember[]
  members: Member[]
  archive: ArchiveRecord[]
  students: Student[]
  courses: Course[]
  enrollments: Enrollment[]
}
