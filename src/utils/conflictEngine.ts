import { DAYS, TIME_SLOTS, isSlotEditableForClass } from '../data/scheduleConfig'
import type {
  AppState,
  CellEntry,
  CollectiveActivityType,
  ConflictInfo,
  DayId,
  ScheduleGrid,
} from '../types/schedule'

export function cellKey(day: DayId, slotId: string, classId: string): string {
  return `${day}:${slotId}:${classId}`
}

/**
 * STRICT conflict check:
 * A teacher CANNOT teach ANY subject (A, B, or C) in two different classes
 * on the exact same day and time slot.
 */
export function checkPlacementConflict(
  state: AppState,
  day: DayId,
  slotId: string,
  targetClassId: string,
  entry: CellEntry,
  excludeCellKey?: string,
): ConflictInfo {
  if (entry.kind !== 'lesson') {
    return { hasConflict: false }
  }

  const slot = TIME_SLOTS.find((s) => s.id === slotId)
  const targetClass = state.classes.find((c) => c.id === targetClassId)
  if (!slot || !targetClass || !isSlotEditableForClass(slot, targetClass)) {
    return {
      hasConflict: true,
      message: 'Este horário está reservado para almoço ou intervalo nesta turma.',
    }
  }

  const teacher = state.teachers.find((t) => t.id === entry.teacherId)

  for (const cls of state.classes) {
    if (cls.id === targetClassId) continue
    const key = cellKey(day, slotId, cls.id)
    if (excludeCellKey && key === excludeCellKey) continue

    const existing = state.grid[key]
    if (existing && existing.kind === 'lesson' && existing.teacherId === entry.teacherId) {
      const existingSubject = state.subjects.find((s) => s.id === existing.subjectId)
      return {
        hasConflict: true,
        conflictClassId: cls.id,
        conflictClassName: cls.name,
        conflictSubjectName: existingSubject?.name ?? 'outra disciplina',
        teacherName: teacher?.name ?? 'Professor',
        message: `Conflito bloqueado: ${teacher?.name ?? 'Professor'} já está dando aula de ${existingSubject?.name ?? 'outra disciplina'} no ${cls.name} neste mesmo dia e horário.`,
      }
    }
  }

  return { hasConflict: false }
}

/**
 * Validates moving or swapping two cells so neither teacher ends up in a conflict.
 */
export function checkMoveOrSwapConflict(
  state: AppState,
  sourceDay: DayId,
  sourceSlotId: string,
  sourceClassId: string,
  targetDay: DayId,
  targetSlotId: string,
  targetClassId: string,
  copyMode = false,
): ConflictInfo {
  const srcKey = cellKey(sourceDay, sourceSlotId, sourceClassId)
  const dstKey = cellKey(targetDay, targetSlotId, targetClassId)

  if (srcKey === dstKey) {
    return { hasConflict: false }
  }

  const srcEntry = state.grid[srcKey]
  if (!srcEntry) {
    return { hasConflict: false }
  }

  const dstEntry = state.grid[dstKey]

  // Check placing source entry into target cell (excluding source cell if moving, not copying)
  const forwardCheck = checkPlacementConflict(
    state,
    targetDay,
    targetSlotId,
    targetClassId,
    srcEntry,
    copyMode ? undefined : srcKey,
  )
  if (forwardCheck.hasConflict) {
    return forwardCheck
  }

  // If moving into an occupied cell, validate swapping dstEntry back into srcKey
  if (!copyMode && dstEntry) {
    const reverseCheck = checkPlacementConflict(
      state,
      sourceDay,
      sourceSlotId,
      sourceClassId,
      dstEntry,
      dstKey,
    )
    if (reverseCheck.hasConflict) {
      return {
        ...reverseCheck,
        message: `Troca bloqueada: ${reverseCheck.message?.replace('Conflito bloqueado: ', '')}`,
      }
    }
  }

  return { hasConflict: false }
}

/**
 * Returns map of slotId -> { classId, className, subjectName } where teacher is busy on `day`
 */
export function getTeacherBusySlotsOnDay(
  state: AppState,
  day: DayId,
  teacherId: string,
  excludeCellKey?: string,
): Record<string, { classId: string; className: string; subjectName: string }> {
  const busy: Record<string, { classId: string; className: string; subjectName: string }> = {}

  for (const slot of TIME_SLOTS) {
    for (const cls of state.classes) {
      const key = cellKey(day, slot.id, cls.id)
      if (excludeCellKey && key === excludeCellKey) continue
      const entry = state.grid[key]
      if (entry && entry.kind === 'lesson' && entry.teacherId === teacherId) {
        const subject = state.subjects.find((s) => s.id === entry.subjectId)
        busy[slot.id] = {
          classId: cls.id,
          className: cls.name,
          subjectName: subject?.name ?? '',
        }
      }
    }
  }

  return busy
}

/**
 * Counts how many lessons a teacher has across the entire week (Mon-Fri)
 */
export function getTeacherWeeklyLessonCount(grid: ScheduleGrid, teacherId: string): number {
  let count = 0
  for (const entry of Object.values(grid)) {
    if (entry.kind === 'lesson' && entry.teacherId === teacherId) {
      count += 1
    }
  }
  return count
}

/**
 * Counts how many lessons a specific (teacher, subject) link has across the week
 */
export function getLinkWeeklyCount(grid: ScheduleGrid, teacherId: string, subjectId: string): number {
  let count = 0
  for (const entry of Object.values(grid)) {
    if (entry.kind === 'lesson' && entry.teacherId === teacherId && entry.subjectId === subjectId) {
      count += 1
    }
  }
  return count
}

/**
 * Checks if an entire row (day, slotId) is filled with a collective activity (e.g., CLUBE, ELETIVA, TUTORIA)
 */
export function getRowCollectiveActivity(
  state: AppState,
  day: DayId,
  slotId: string,
): CollectiveActivityType | null {
  const slot = TIME_SLOTS.find((s) => s.id === slotId)
  if (!slot) return null

  const editableClasses = state.classes.filter((c) => isSlotEditableForClass(slot, c))
  if (editableClasses.length === 0) return null

  let found: CollectiveActivityType | null = null
  let collectiveCount = 0

  for (const cls of editableClasses) {
    const entry = state.grid[cellKey(day, slotId, cls.id)]
    if (entry && entry.kind === 'collective') {
      if (!found) found = entry.activity
      if (entry.activity === found) collectiveCount += 1
    }
  }

  // Consider the row collective if at least half of editable classes have that collective activity
  if (found && collectiveCount >= Math.ceil(editableClasses.length / 2)) {
    return found
  }
  return null
}

/**
 * Returns filled / total editable cells on a given day
 */
export function getDayFillStats(state: AppState, day: DayId): { filled: number; total: number } {
  let filled = 0
  let total = 0

  for (const slot of TIME_SLOTS) {
    for (const cls of state.classes) {
      if (!isSlotEditableForClass(slot, cls)) continue
      total += 1
      if (state.grid[cellKey(day, slot.id, cls.id)]) {
        filled += 1
      }
    }
  }

  return { filled, total }
}

/**
 * Audits the entire grid for any conflict (useful after importing JSON)
 */
export function findAllGridConflicts(state: AppState): Array<{
  day: DayId
  slotId: string
  teacherId: string
  classIds: string[]
}> {
  const conflicts: Array<{
    day: DayId
    slotId: string
    teacherId: string
    classIds: string[]
  }> = []

  for (const day of DAYS) {
    for (const slot of TIME_SLOTS) {
      const byTeacher: Record<string, string[]> = {}
      for (const cls of state.classes) {
        const entry = state.grid[cellKey(day.id, slot.id, cls.id)]
        if (entry && entry.kind === 'lesson') {
          if (!byTeacher[entry.teacherId]) byTeacher[entry.teacherId] = []
          byTeacher[entry.teacherId].push(cls.id)
        }
      }
      for (const [teacherId, classIds] of Object.entries(byTeacher)) {
        if (classIds.length > 1) {
          conflicts.push({ day: day.id, slotId: slot.id, teacherId, classIds })
        }
      }
    }
  }

  return conflicts
}
