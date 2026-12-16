import type {
  AppData,
  ArchiveClass,
  ArchiveRecord,
  AttachmentStatus,
  Course,
} from '../types'

export const STORAGE_KEY = 'tartel-erp-p1-v1'

export const defaultAttachments = (): AttachmentStatus[] => [
  { kind: 'سيرة', present: false, note: '' },
  { kind: 'مؤهل', present: false, note: '' },
  { kind: 'عقد', present: false, note: '' },
  { kind: 'إذن عمل', present: false, note: '' },
]

/** Empty Tartel-owned store — no Care/Islamic Care records. */
export const emptyData = (): AppData => ({
  employees: [],
  boardMembers: [],
  members: [],
  archive: [],
  students: [],
  courses: [],
  enrollments: [],
})

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyData()
    const parsed = JSON.parse(raw) as Partial<AppData>
    return {
      ...emptyData(),
      employees: parsed.employees ?? [],
      boardMembers: parsed.boardMembers ?? [],
      members: parsed.members ?? [],
      archive: parsed.archive ?? [],
      students: parsed.students ?? [],
      courses: parsed.courses ?? [],
      enrollments: parsed.enrollments ?? [],
    }
  } catch {
    return emptyData()
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function nextSerial(existing: string[], pattern: RegExp): number {
  const nums = existing
    .map((c) => {
      const m = c.match(pattern)
      return m ? Number(m[1]) : 0
    })
    .filter((n) => Number.isFinite(n) && n > 0)
  return (nums.length ? Math.max(...nums) : 0) + 1
}

/** EMP-### / BOD-### / MEM-### / STD-### */
export function nextPersonCode(
  existing: { code: string }[],
  prefix: 'EMP' | 'BOD' | 'MEM' | 'STD',
): string {
  const n = nextSerial(
    existing.map((e) => e.code),
    new RegExp(`^${prefix}-(\\d+)$`, 'i'),
  )
  return `${prefix}-${String(n).padStart(3, '0')}`
}

const DOC_TYPE_CODE: Record<string, string> = {
  وارد: 'IN',
  صادر: 'OUT',
  عام: 'GEN',
  قرار: 'DEC',
  محضر: 'MIN',
  أخرى: 'OTH',
}

const RELATION_CODE: Record<string, string> = {
  'مشاركة داخلية': 'INT',
  'مشاركة خارجية': 'EXT',
  استضافة: 'HST',
  زيارة: 'VIS',
  'توثيق مشروع': 'PRJ',
  'مواد إعلامية': 'MED',
  'يوم قرآني': 'DAY',
  دورة: 'CRS',
}

/** ADM-{TYPE}-{YYYY}-{####} | EVT-{KIND}-{YYYY}-{####} | IO-{DIR}-{YYYY}-{####} */
export function nextArchiveCode(
  archiveClass: ArchiveClass,
  opts: { docType?: string; relationType?: string; direction?: string; year?: string },
  existing: ArchiveRecord[],
): string {
  const year = opts.year || String(new Date().getFullYear())
  let head = ''
  if (archiveClass === 'admin') {
    const t = DOC_TYPE_CODE[opts.docType || 'عام'] || 'GEN'
    head = `ADM-${t}-${year}`
  } else if (archiveClass === 'events') {
    const k = RELATION_CODE[opts.relationType || 'دورة'] || 'EVT'
    head = `EVT-${k}-${year}`
  } else {
    const d = opts.direction === 'داخلي' ? 'IN' : 'OUT'
    head = `IO-${d}-${year}`
  }
  const n = nextSerial(
    existing.map((e) => e.fileCode),
    new RegExp(`^${head}-(\\d+)$`),
  )
  return `${head}-${String(n).padStart(4, '0')}`
}

/** CRS-{TRACK}-{YYYY}-{###} */
export function nextCourseCode(
  existing: Course[],
  track: string,
  year?: string,
): string {
  const y = year || String(new Date().getFullYear())
  const slug = (track || 'GEN')
    .replace(/[^\u0600-\u06FFa-zA-Z0-9]+/g, '')
    .slice(0, 6)
    .toUpperCase() || 'GEN'
  const ascii =
    {
      تجويد: 'TJWD',
      حفظ: 'HIFZ',
      تلاوة: 'TLWA',
      جزرية: 'JZRY',
      عام: 'GEN',
    }[track] || slug.replace(/[^\x00-\x7F]/g, '') || 'GEN'
  const head = `CRS-${ascii}-${y}`
  const n = nextSerial(
    existing.map((e) => e.code),
    new RegExp(`^${head}-(\\d+)$`),
  )
  return `${head}-${String(n).padStart(3, '0')}`
}

/** ENR-{YYYY}-{####} */
export function nextEnrollmentCode(existing: { code: string }[]): string {
  const y = String(new Date().getFullYear())
  const head = `ENR-${y}`
  const n = nextSerial(
    existing.map((e) => e.code),
    new RegExp(`^${head}-(\\d+)$`),
  )
  return `${head}-${String(n).padStart(4, '0')}`
}

export const ARCHIVE_CLASS_LABEL: Record<ArchiveClass, string> = {
  admin: 'الأرشيف الإداري',
  events: 'أرشيف الفعاليات والدورات',
  inbox: 'طابور الحفظ',
}

export const ORG_UNITS = [
  'مجلس الإدارة',
  'إدارة الجمعية',
  'الأمانة',
  'الشؤون الإدارية',
  'البرامج التعليمية',
  'الإعلام',
]

export const PROGRAMS = [
  'سابقي الزمان',
  'نجوم درية',
  'شموس أضاءت',
  'نور وهداية',
  'أكاديمية ترتيل',
  'تحبير البراعم',
  'قناديل ديرتنا',
  'اليوم القرآني',
  'أخرى',
]

export const TRACKS = ['تجويد', 'حفظ', 'تلاوة', 'جزرية', 'عام']
