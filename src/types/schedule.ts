export type DayId = 'seg' | 'ter' | 'qua' | 'qui' | 'sex'

export type ClassSegment = 'AF' | 'EM'

export type SlotKind = 'regular' | 'interval' | 'lunch_af_class_em' | 'class_af_lunch_em' | 'end_interval'

export interface TimeSlot {
  id: string
  periodLabel: string // e.g., '1º', '2º', '', '6º'
  timeLabel: string // e.g., '07:00 - 07:50'
  kind: SlotKind
  intervalTitle?: string // e.g., 'Intervalo (20 minutos)'
}

export interface SchoolClass {
  id: string
  name: string // e.g., '6º A', '1ª A'
  segment: ClassSegment // 'AF' = Anos Finais (6º-9º), 'EM' = Ensino Médio (1ª-3ª)
  cardColor: string // Color used in Modelo 2 (Cartão do Professor)
  cardTextColor: string // '#ffffff' or '#111827'
}

export interface Teacher {
  id: string
  name: string // e.g., 'Marco', 'Cícero'
  color: string // Background color used in Modelo 1 (Grade Geral)
  textColor: string // '#ffffff' or '#111827'
}

export interface Subject {
  id: string
  name: string // e.g., 'Ciências', 'MAT', 'LP', 'Práticas'
  isPraticas?: boolean // Renders with dark charcoal badge in Modelo 2 like "8º B Práticas"
}

export interface TeacherSubjectLink {
  id: string
  teacherId: string
  subjectId: string
}

export type CollectiveActivityType = 'CLUBE' | 'ELETIVA' | 'TUTORIA'

export interface ClassLessonEntry {
  kind: 'lesson'
  teacherId: string
  subjectId: string
}

export interface CollectiveCellEntry {
  kind: 'collective'
  activity: CollectiveActivityType
}

export type CellEntry = ClassLessonEntry | CollectiveCellEntry

// Key format: `${day}:${slotId}:${classId}`
export type ScheduleGrid = Record<string, CellEntry>

export interface AppState {
  schoolName: string
  classes: SchoolClass[]
  teachers: Teacher[]
  subjects: Subject[]
  links: TeacherSubjectLink[]
  grid: ScheduleGrid
}

export interface ConflictInfo {
  hasConflict: boolean
  conflictClassId?: string
  conflictClassName?: string
  conflictSubjectName?: string
  teacherName?: string
  message?: string
}

export type DragPayload =
  | {
      source: 'palette-lesson'
      teacherId: string
      subjectId: string
    }
  | {
      source: 'palette-collective'
      activity: CollectiveActivityType
    }
  | {
      source: 'cell'
      day: DayId
      slotId: string
      classId: string
      entry: CellEntry
    }
