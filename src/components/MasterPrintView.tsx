import React, { useMemo, useState } from 'react'
import { ArrowLeft, Printer } from 'lucide-react'
import { COLLECTIVE_ACTIVITIES, DAYS, TIME_SLOTS, isCellLunch } from '../data/scheduleConfig'
import type { AppState, DayId } from '../types/schedule'
import { cellKey } from '../utils/conflictEngine'

interface MasterPrintViewProps {
  state: AppState
  initialDay: DayId
  onBack: () => void
}

export const MasterPrintView: React.FC<MasterPrintViewProps> = ({
  state,
  initialDay,
  onBack,
}) => {
  const [printMode, setPrintMode] = useState<'all' | 'single'>('all')
  const [selectedDay, setSelectedDay] = useState<DayId>(initialDay)

  const teacherMap = useMemo(
    () => new Map(state.teachers.map((t) => [t.id, t])),
    [state.teachers],
  )
  const subjectMap = useMemo(
    () => new Map(state.subjects.map((s) => [s.id, s])),
    [state.subjects],
  )

  const daysToRender =
    printMode === 'all' ? DAYS : DAYS.filter((d) => d.id === selectedDay)

  return (
    <div className="space-y-4">
      <style>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 6mm;
          }
        }
      `}</style>

      {/* Controls bar (hidden on print) */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao Editor
          </button>
          <div>
            <h2 className="text-sm font-bold text-slate-800">
              Impressão da Grade Geral (Modelo 1)
            </h2>
            <p className="text-xs text-slate-500">
              Formato paisagem pronto para impressão ou salvar em PDF
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setPrintMode('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                printMode === 'all' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-600'
              }`}
            >
              Semana Toda (Seg–Sex)
            </button>
            <button
              type="button"
              onClick={() => setPrintMode('single')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                printMode === 'single' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-600'
              }`}
            >
              Apenas 1 Dia
            </button>
          </div>

          {printMode === 'single' && (
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value as DayId)}
              className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              {DAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Imprimir / Salvar PDF
          </button>
        </div>
      </div>

      {/* Printable Master Tables */}
      <div className="space-y-6">
        {daysToRender.map((day) => (
          <div
            key={day.id}
            className="bg-white border-2 border-slate-900 rounded-none print:border-black print-avoid-break print-page-break overflow-x-auto"
          >
            <table className="w-full border-collapse text-[11px]">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th
                    colSpan={2}
                    className="py-1.5 px-2 text-center font-extrabold tracking-wide border border-black"
                  >
                    {day.uppercaseLabel}
                  </th>
                  <th
                    colSpan={state.classes.length}
                    className="py-1.5 px-2 text-center font-extrabold tracking-wide border border-black"
                  >
                    Horário {state.schoolName}
                  </th>
                </tr>
                <tr className="bg-slate-100 text-slate-900">
                  <th className="py-1 px-1 border border-black font-extrabold w-9">Aula</th>
                  <th className="py-1 px-1 border border-black font-extrabold w-24">Horário</th>
                  {state.classes.map((cls) => (
                    <th key={cls.id} className="py-1 px-1 border border-black font-extrabold">
                      {cls.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIME_SLOTS.map((slot) => {
                  if (slot.kind === 'interval' || slot.kind === 'end_interval') {
                    return (
                      <tr key={slot.id} className="bg-slate-100">
                        <td className="py-1 px-1 border border-black text-center font-bold" />
                        <td className="py-1 px-1 border border-black text-center font-bold whitespace-nowrap">
                          {slot.timeLabel}
                        </td>
                        <td
                          colSpan={state.classes.length}
                          className="py-1 px-2 border border-black text-center font-bold"
                        >
                          {slot.intervalTitle}
                        </td>
                      </tr>
                    )
                  }

                  return (
                    <tr key={slot.id}>
                      <td className="py-1 px-1 border border-black text-center font-bold">
                        {slot.periodLabel}
                      </td>
                      <td className="py-1 px-1 border border-black text-center font-bold whitespace-nowrap">
                        {slot.timeLabel}
                      </td>
                      {state.classes.map((cls) => {
                        if (isCellLunch(slot, cls)) {
                          return (
                            <td
                              key={cls.id}
                              className="py-1 px-1 border border-black text-center font-semibold bg-white text-slate-700"
                            >
                              almoço
                            </td>
                          )
                        }

                        const entry = state.grid[cellKey(day.id, slot.id, cls.id)]
                        if (!entry) {
                          return (
                            <td
                              key={cls.id}
                              className="py-1 px-1 border border-black text-center bg-white"
                            >
                              &nbsp;
                            </td>
                          )
                        }

                        if (entry.kind === 'collective') {
                          return (
                            <td
                              key={cls.id}
                              className="py-1 px-1 border border-black text-center font-extrabold bg-white text-slate-900"
                            >
                              {COLLECTIVE_ACTIVITIES[entry.activity].masterLabel}
                            </td>
                          )
                        }

                        const teacher = teacherMap.get(entry.teacherId)
                        const subject = subjectMap.get(entry.subjectId)

                        return (
                          <td
                            key={cls.id}
                            style={{
                              backgroundColor: teacher?.color ?? '#ffffff',
                              color: teacher?.textColor ?? '#111827',
                            }}
                            className="py-1 px-1 border border-black text-center font-bold leading-tight"
                          >
                            {subject?.name} - {teacher?.name}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  )
}
