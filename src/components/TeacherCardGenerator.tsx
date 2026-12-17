import React, { useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Printer,
  Users,
} from 'lucide-react'
import {
  COLLECTIVE_ACTIVITIES,
  DAYS,
  PRATICAS_CARD_STYLE,
  TIME_SLOTS,
} from '../data/scheduleConfig'
import type { AppState, DayId, SchoolClass, Subject, Teacher } from '../types/schedule'
import {
  cellKey,
  getRowCollectiveActivity,
  getTeacherWeeklyLessonCount,
} from '../utils/conflictEngine'

interface TeacherCardGeneratorProps {
  state: AppState
  selectedTeacherId: string
  onSelectTeacher: (teacherId: string) => void
}

interface TeacherSlotDisplay {
  kind: 'lesson' | 'collective'
  label: string
  subLabel?: string
  bg: string
  text: string
}

function getTeacherSlotDisplay(
  state: AppState,
  teacherId: string,
  day: DayId,
  slotId: string,
  classMap: Map<string, SchoolClass>,
  subjectMap: Map<string, Subject>,
  showSubjectLabel: boolean,
  includeCollective: boolean,
): TeacherSlotDisplay | null {
  // 1. Check if the teacher has a direct class lesson in any turma at (day, slotId)
  for (const cls of state.classes) {
    const entry = state.grid[cellKey(day, slotId, cls.id)]
    if (entry && entry.kind === 'lesson' && entry.teacherId === teacherId) {
      const subject = subjectMap.get(entry.subjectId)
      const isPraticas =
        subject?.isPraticas || subject?.name.toLowerCase().includes('prática') || false

      if (isPraticas) {
        return {
          kind: 'lesson',
          label: `${cls.name} Práticas`,
          bg: PRATICAS_CARD_STYLE.bg,
          text: PRATICAS_CARD_STYLE.text,
        }
      }

      const resolvedCls = classMap.get(cls.id) ?? cls
      return {
        kind: 'lesson',
        label: resolvedCls.name,
        subLabel: showSubjectLabel ? subject?.name : undefined,
        bg: resolvedCls.cardColor,
        text: resolvedCls.cardTextColor,
      }
    }
  }

  // 2. Otherwise check if this row is a school-wide collective activity (Clube, Eletiva, Tutoria)
  if (includeCollective) {
    const collective = getRowCollectiveActivity(state, day, slotId)
    if (collective) {
      const cfg = COLLECTIVE_ACTIVITIES[collective]
      return {
        kind: 'collective',
        label: cfg.cardLabel,
        bg: cfg.cardBg,
        text: cfg.cardText,
      }
    }
  }

  return null
}

interface PrintableCardProps {
  state: AppState
  teacher: Teacher
  classMap: Map<string, SchoolClass>
  subjectMap: Map<string, Subject>
  showHeader: boolean
  showSubjectLabel: boolean
  includeCollective: boolean
  compact: boolean
}

const PrintableTeacherCard: React.FC<PrintableCardProps> = ({
  state,
  teacher,
  classMap,
  subjectMap,
  showHeader,
  showSubjectLabel,
  includeCollective,
  compact,
}) => {
  const teacherSubjects = useMemo(() => {
    const ids = new Set(
      state.links.filter((l) => l.teacherId === teacher.id).map((l) => l.subjectId),
    )
    return Array.from(ids)
      .map((id) => subjectMap.get(id)?.name)
      .filter(Boolean)
      .join(' • ')
  }, [state.links, teacher.id, subjectMap])

  const weeklyLessons = useMemo(
    () => getTeacherWeeklyLessonCount(state.grid, teacher.id),
    [state.grid, teacher.id],
  )

  const cellHeightClass = compact ? 'h-9' : 'h-12'

  return (
    <div className="bg-white print-avoid-break w-full max-w-4xl mx-auto">
      {showHeader && (
        <div className="flex items-center justify-between gap-4 border-2 border-b-0 border-black px-4 py-2.5 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <span
              className="w-3.5 h-8 rounded-sm border border-black/25 shrink-0"
              style={{ backgroundColor: teacher.color }}
            />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                {state.schoolName} — Horário Individual
              </div>
              <div className="text-base font-extrabold text-slate-900 leading-tight">
                Prof. {teacher.name}
                {teacherSubjects && (
                  <span className="text-xs font-semibold text-slate-600 ml-2">
                    ({teacherSubjects})
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-extrabold text-slate-800">{weeklyLessons} aulas</div>
            <div className="text-[10px] font-medium text-slate-500">semanais</div>
          </div>
        </div>
      )}

      {/* MODELO 2 TABLE — Faithful visual replica of PDF 1 */}
      <table className="w-full border-collapse border-2 border-black table-fixed">
        <thead>
          <tr className="bg-white">
            <th className="w-11 border-2 border-black py-2 px-1 text-center text-sm font-extrabold text-black" />
            <th className="w-36 border-2 border-black py-2 px-2 text-center text-sm font-extrabold text-black" />
            {DAYS.map((day) => (
              <th
                key={day.id}
                className="border-2 border-black py-2.5 px-2 text-center text-base font-extrabold text-black"
              >
                {day.shortLabel}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {TIME_SLOTS.map((slot) => {
            // 08:40 - 09:00 Intervalo (solid green bar across the row)
            if (slot.kind === 'interval') {
              return (
                <tr key={slot.id} style={{ backgroundColor: '#2d8a4e' }}>
                  <td className="border-2 border-black py-1.5" />
                  <td className="border-2 border-black py-1.5 px-2 text-center text-sm font-extrabold text-black whitespace-nowrap">
                    {slot.timeLabel}
                  </td>
                  {DAYS.map((day) => (
                    <td key={day.id} className="border-2 border-black py-1.5" />
                  ))}
                </tr>
              )
            }

            // 11:30 - 12:20 Almoço A.F. (green bar — or E.M. class cell if teacher teaches E.M. then!)
            if (slot.kind === 'lunch_af_class_em') {
              return (
                <React.Fragment key={slot.id}>
                  {/* Row 1: Almoço A. F. 11:30 - 12:20 */}
                  <tr style={{ backgroundColor: '#2d8a4e' }}>
                    <td
                      colSpan={2}
                      className="border-2 border-black py-1.5 px-2 text-center text-xs sm:text-sm font-extrabold text-black whitespace-nowrap"
                    >
                      Almoço A. F. 11:30 – 12:20
                    </td>
                    {DAYS.map((day) => {
                      const display = getTeacherSlotDisplay(
                        state,
                        teacher.id,
                        day.id,
                        slot.id,
                        classMap,
                        subjectMap,
                        showSubjectLabel,
                        false,
                      )

                      if (display) {
                        return (
                          <td
                            key={day.id}
                            style={{ backgroundColor: display.bg, color: display.text }}
                            className="border-2 border-black px-1.5 py-1 text-center align-middle"
                          >
                            <div className="text-sm font-extrabold leading-tight">
                              {display.label}
                            </div>
                            {display.subLabel && (
                              <div className="text-[10px] font-bold opacity-90 leading-tight">
                                {display.subLabel}
                              </div>
                            )}
                          </td>
                        )
                      }

                      return (
                        <td
                          key={day.id}
                          style={{ backgroundColor: '#2d8a4e' }}
                          className="border-2 border-black py-1.5"
                        />
                      )
                    })}
                  </tr>

                  {/* Row 2: Almoço E. M. 12:20 - 13:20 (exact reference bar from PDF 1) */}
                  <tr style={{ backgroundColor: '#2d8a4e' }}>
                    <td
                      colSpan={2}
                      className="border-2 border-black py-1.5 px-2 text-center text-xs sm:text-sm font-extrabold text-black whitespace-nowrap"
                    >
                      Almoço E. M. 12:20 – 13:20
                    </td>
                    {DAYS.map((day) => (
                      <td
                        key={day.id}
                        style={{ backgroundColor: '#2d8a4e' }}
                        className="border-2 border-black py-1.5"
                      />
                    ))}
                  </tr>
                </React.Fragment>
              )
            }

            // 15:50 - 16:00 final row
            if (slot.kind === 'end_interval') {
              return (
                <tr key={slot.id} className="bg-white">
                  <td className="border-2 border-black py-1.5" />
                  <td className="border-2 border-black py-1.5 px-2 text-center text-sm font-extrabold text-black whitespace-nowrap">
                    {slot.timeLabel}
                  </td>
                  {DAYS.map((day) => (
                    <td key={day.id} className="border-2 border-black py-1.5" />
                  ))}
                </tr>
              )
            }

            // Regular class periods (1º, 2º, 3º, 4º, 5º, 6º, 7º, 8º, 9º)
            return (
              <tr key={slot.id} className="bg-white">
                <td
                  className={`border-2 border-black px-1 text-center text-sm font-extrabold text-black ${cellHeightClass}`}
                >
                  {slot.periodLabel}
                </td>
                <td className="border-2 border-black px-2 text-center text-sm font-extrabold text-black whitespace-nowrap">
                  {slot.timeLabel}
                </td>

                {DAYS.map((day) => {
                  const display = getTeacherSlotDisplay(
                    state,
                    teacher.id,
                    day.id,
                    slot.id,
                    classMap,
                    subjectMap,
                    showSubjectLabel,
                    includeCollective,
                  )

                  if (!display) {
                    return (
                      <td
                        key={day.id}
                        className={`border-2 border-black bg-white ${cellHeightClass}`}
                      />
                    )
                  }

                  return (
                    <td
                      key={day.id}
                      style={{ backgroundColor: display.bg, color: display.text }}
                      className={`border-2 border-black px-1.5 py-1 text-center align-middle ${cellHeightClass}`}
                    >
                      <div className="text-sm sm:text-base font-extrabold leading-tight">
                        {display.label}
                      </div>
                      {display.subLabel && (
                        <div className="text-[11px] font-bold opacity-90 leading-tight mt-0.5">
                          {display.subLabel}
                        </div>
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export const TeacherCardGenerator: React.FC<TeacherCardGeneratorProps> = ({
  state,
  selectedTeacherId,
  onSelectTeacher,
}) => {
  const [printAllMode, setPrintAllMode] = useState(false)
  const [showHeader, setShowHeader] = useState(true)
  const [showSubjectLabel, setShowSubjectLabel] = useState(false)
  const [includeCollective, setIncludeCollective] = useState(true)
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape')

  const sortedTeachers = useMemo(
    () => [...state.teachers].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [state.teachers],
  )

  const classMap = useMemo(
    () => new Map(state.classes.map((c) => [c.id, c])),
    [state.classes],
  )
  const subjectMap = useMemo(
    () => new Map(state.subjects.map((s) => [s.id, s])),
    [state.subjects],
  )

  const currentIdx = Math.max(
    0,
    sortedTeachers.findIndex((t) => t.id === selectedTeacherId),
  )
  const selectedTeacher = sortedTeachers[currentIdx] ?? sortedTeachers[0]

  const teachersToRender = useMemo(() => {
    if (!printAllMode) return selectedTeacher ? [selectedTeacher] : []
    return sortedTeachers.filter(
      (t) => getTeacherWeeklyLessonCount(state.grid, t.id) > 0,
    )
  }, [printAllMode, selectedTeacher, sortedTeachers, state.grid])

  const handlePrev = () => {
    if (sortedTeachers.length === 0) return
    const prevIdx = (currentIdx - 1 + sortedTeachers.length) % sortedTeachers.length
    onSelectTeacher(sortedTeachers[prevIdx].id)
  }

  const handleNext = () => {
    if (sortedTeachers.length === 0) return
    const nextIdx = (currentIdx + 1) % sortedTeachers.length
    onSelectTeacher(sortedTeachers[nextIdx].id)
  }

  return (
    <div className="space-y-4">
      <style>{`
        @media print {
          @page {
            size: A4 ${orientation};
            margin: 8mm;
          }
        }
      `}</style>

      {/* CONTROL BAR (hidden on print) */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Teacher Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setPrintAllMode(false)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                  !printAllMode ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-600'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                1 Professor
              </button>
              <button
                type="button"
                onClick={() => setPrintAllMode(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                  printAllMode ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-600'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Todos ({sortedTeachers.filter((t) => getTeacherWeeklyLessonCount(state.grid, t.id) > 0).length})
              </button>
            </div>

            {!printAllMode && sortedTeachers.length > 0 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                  title="Professor anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <select
                  value={selectedTeacher?.id ?? ''}
                  onChange={(e) => onSelectTeacher(e.target.value)}
                  className="min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                >
                  {sortedTeachers.map((t) => {
                    const count = getTeacherWeeklyLessonCount(state.grid, t.id)
                    return (
                      <option key={t.id} value={t.id}>
                        Prof. {t.name} ({count} aulas)
                      </option>
                    )
                  })}
                </select>

                <button
                  type="button"
                  onClick={handleNext}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                  title="Próximo professor"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Primary Print Button */}
          <button
            type="button"
            onClick={() => window.print()}
            disabled={teachersToRender.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm disabled:opacity-40 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            {printAllMode
              ? `Imprimir / Salvar PDF (${teachersToRender.length} professores)`
              : `Imprimir / Salvar PDF — Prof. ${selectedTeacher?.name ?? ''}`}
          </button>
        </div>

        {/* Display / Print Customization Toggles */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showHeader}
              onChange={(e) => setShowHeader(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            <span>Mostrar cabeçalho (Escola e Professor)</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showSubjectLabel}
              onChange={(e) => setShowSubjectLabel(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            <span>Mostrar disciplina dentro das células</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeCollective}
              onChange={(e) => setIncludeCollective(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            <span>Incluir Clube / Eletiva / Tutoria</span>
          </label>

          <div className="inline-flex items-center gap-2 ml-auto">
            <span className="font-semibold text-slate-500">Folha PDF:</span>
            <select
              value={orientation}
              onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <option value="landscape">Paisagem (Horizontal)</option>
              <option value="portrait">Retrato (Vertical)</option>
            </select>
          </div>
        </div>
      </div>

      {/* PRINTABLE PREVIEW AREA */}
      {teachersToRender.length === 0 ? (
        <div className="no-print bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Nenhum professor com aulas atribuídas na grade ainda. Preencha a{' '}
          <strong>Grade Geral (Modelo 1)</strong> primeiro.
        </div>
      ) : (
        <div className="space-y-8">
          {teachersToRender.map((teacher) => (
            <div
              key={teacher.id}
              className={`bg-white sm:p-6 p-3 rounded-2xl border border-slate-200 shadow-sm print:p-0 print:border-0 print:shadow-none print:rounded-none ${
                printAllMode ? 'print-page-break' : ''
              }`}
            >
              <PrintableTeacherCard
                state={state}
                teacher={teacher}
                classMap={classMap}
                subjectMap={subjectMap}
                showHeader={showHeader}
                showSubjectLabel={showSubjectLabel}
                includeCollective={includeCollective}
                compact={orientation === 'landscape'}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
