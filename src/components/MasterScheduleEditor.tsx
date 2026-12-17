import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowDownToLine,
  Ban,
  CheckCircle2,
  GripVertical,
  Layers,
  Paintbrush,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react'
import {
  COLLECTIVE_ACTIVITIES,
  COLOR_PRESETS,
  DAYS,
  TIME_SLOTS,
  isCellLunch,
  isSlotEditableForClass,
} from '../data/scheduleConfig'
import type {
  AppState,
  CellEntry,
  CollectiveActivityType,
  DayId,
  DragPayload,
  TimeSlot,
} from '../types/schedule'
import {
  cellKey,
  checkMoveOrSwapConflict,
  checkPlacementConflict,
  getDayFillStats,
  getLinkWeeklyCount,
  getTeacherBusySlotsOnDay,
} from '../utils/conflictEngine'

interface MasterScheduleEditorProps {
  state: AppState
  activeDay: DayId
  onChangeDay: (day: DayId) => void
  onUpdateGrid: (updater: (prev: AppState['grid']) => AppState['grid']) => void
  onQuickAddLink: (teacherName: string, subjectName: string, teacherColor?: string) => void
  onShowToast: (type: 'success' | 'error' | 'info', message: string) => void
  onOpenMasterPrint: () => void
}

const NEXT_REGULAR_SLOT: Record<string, string | undefined> = {
  p1: 'p2',
  p3: 'p4',
  p4: 'p5',
  p5: 'lunch_af',
  p6: 'p7',
  p7: 'p8',
  p8: 'p9',
}

export const MasterScheduleEditor: React.FC<MasterScheduleEditorProps> = ({
  state,
  activeDay,
  onChangeDay,
  onUpdateGrid,
  onQuickAddLink,
  onShowToast,
  onOpenMasterPrint,
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterTeacherId, setFilterTeacherId] = useState<string>('all')
  const [dragPayload, setDragPayload] = useState<DragPayload | null>(null)
  const [dragOverCell, setDragOverCell] = useState<string | null>(null)
  const [brushEntry, setBrushEntry] = useState<CellEntry | null>(null)
  const [pickerTarget, setPickerTarget] = useState<{ slotId: string; classId: string } | null>(null)
  const [pickerSearch, setPickerSearch] = useState('')
  const [rowMenuSlotId, setRowMenuSlotId] = useState<string | null>(null)
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [quickSubject, setQuickSubject] = useState('')
  const [quickTeacher, setQuickTeacher] = useState('')
  const [quickColor, setQuickColor] = useState(COLOR_PRESETS[0].bg)

  const teacherMap = useMemo(
    () => new Map(state.teachers.map((t) => [t.id, t])),
    [state.teachers],
  )
  const subjectMap = useMemo(
    () => new Map(state.subjects.map((s) => [s.id, s])),
    [state.subjects],
  )

  // Currently active teacher being dragged or painted (for real-time row blocking!)
  const activeTeacherId = useMemo(() => {
    if (dragPayload?.source === 'palette-lesson') return dragPayload.teacherId
    if (dragPayload?.source === 'cell' && dragPayload.entry.kind === 'lesson') {
      return dragPayload.entry.teacherId
    }
    if (brushEntry?.kind === 'lesson') return brushEntry.teacherId
    return null
  }, [dragPayload, brushEntry])

  const excludeKeyForActiveTeacher = useMemo(() => {
    if (dragPayload?.source === 'cell') {
      return cellKey(dragPayload.day, dragPayload.slotId, dragPayload.classId)
    }
    return undefined
  }, [dragPayload])

  const busySlotsForActiveTeacher = useMemo(() => {
    if (!activeTeacherId) return {}
    return getTeacherBusySlotsOnDay(state, activeDay, activeTeacherId, excludeKeyForActiveTeacher)
  }, [state, activeDay, activeTeacherId, excludeKeyForActiveTeacher])

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return state.links
      .filter((link) => {
        if (filterTeacherId !== 'all' && link.teacherId !== filterTeacherId) return false
        const teacher = teacherMap.get(link.teacherId)
        const subject = subjectMap.get(link.subjectId)
        if (!teacher || !subject) return false
        if (!q) return true
        return (
          teacher.name.toLowerCase().includes(q) ||
          subject.name.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const tA = teacherMap.get(a.teacherId)?.name ?? ''
        const tB = teacherMap.get(b.teacherId)?.name ?? ''
        if (tA !== tB) return tA.localeCompare(tB, 'pt-BR')
        const sA = subjectMap.get(a.subjectId)?.name ?? ''
        const sB = subjectMap.get(b.subjectId)?.name ?? ''
        return sA.localeCompare(sB, 'pt-BR')
      })
  }, [state.links, filterTeacherId, searchQuery, teacherMap, subjectMap])

  const handlePlaceEntry = (slotId: string, classId: string, entry: CellEntry) => {
    const check = checkPlacementConflict(state, activeDay, slotId, classId, entry)
    if (check.hasConflict) {
      onShowToast('error', check.message ?? 'Conflito de horário detectado.')
      return false
    }
    const key = cellKey(activeDay, slotId, classId)
    onUpdateGrid((prev) => ({ ...prev, [key]: entry }))
    return true
  }

  const handleClearCell = (slotId: string, classId: string) => {
    const key = cellKey(activeDay, slotId, classId)
    onUpdateGrid((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleDuplicateDown = (slotId: string, classId: string, entry: CellEntry) => {
    const cls = state.classes.find((c) => c.id === classId)
    if (!cls) return

    let nextSlotId = NEXT_REGULAR_SLOT[slotId]
    // For Anos Finais, after 5º (p5) comes lunch_af (locked), so jump to p6!
    if (slotId === 'p5' && cls.segment === 'AF') {
      nextSlotId = 'p6'
    }
    // For Ensino Médio, after lunch_af (6º E.M.) comes p6 (locked), so jump to p7!
    if (slotId === 'lunch_af' && cls.segment === 'EM') {
      nextSlotId = 'p7'
    }

    if (!nextSlotId) {
      onShowToast('info', 'Não há horário seguinte disponível para duplicar.')
      return
    }

    const ok = handlePlaceEntry(nextSlotId, classId, entry)
    if (ok) {
      onShowToast('success', 'Aula duplicada para o horário seguinte.')
    }
  }

  const handleFillRowCollective = (slotId: string, activity: CollectiveActivityType) => {
    const slot = TIME_SLOTS.find((s) => s.id === slotId)
    if (!slot) return
    onUpdateGrid((prev) => {
      const next = { ...prev }
      for (const cls of state.classes) {
        if (isSlotEditableForClass(slot, cls)) {
          next[cellKey(activeDay, slotId, cls.id)] = { kind: 'collective', activity }
        }
      }
      return next
    })
    setRowMenuSlotId(null)
    onShowToast(
      'success',
      `Linha ${slot.periodLabel || slot.timeLabel} preenchida com ${COLLECTIVE_ACTIVITIES[activity].masterLabel}.`,
    )
  }

  const handleClearRow = (slotId: string) => {
    onUpdateGrid((prev) => {
      const next = { ...prev }
      for (const cls of state.classes) {
        delete next[cellKey(activeDay, slotId, cls.id)]
      }
      return next
    })
    setRowMenuSlotId(null)
  }

  const handleClearDay = () => {
    const dayLabel = DAYS.find((d) => d.id === activeDay)?.label ?? activeDay
    if (!window.confirm(`Deseja limpar todas as aulas de ${dayLabel}?`)) return
    onUpdateGrid((prev) => {
      const next: AppState['grid'] = {}
      const prefix = `${activeDay}:`
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith(prefix)) next[k] = v
      }
      return next
    })
    onShowToast('info', `Grade de ${dayLabel} limpa.`)
  }

  // Drag & Drop handlers
  const onDragStartPaletteLesson = (
    e: React.DragEvent,
    teacherId: string,
    subjectId: string,
  ) => {
    const payload: DragPayload = { source: 'palette-lesson', teacherId, subjectId }
    setDragPayload(payload)
    e.dataTransfer.setData('application/json', JSON.stringify(payload))
    e.dataTransfer.effectAllowed = 'copy'
  }

  const onDragStartPaletteCollective = (
    e: React.DragEvent,
    activity: CollectiveActivityType,
  ) => {
    const payload: DragPayload = { source: 'palette-collective', activity }
    setDragPayload(payload)
    e.dataTransfer.setData('application/json', JSON.stringify(payload))
    e.dataTransfer.effectAllowed = 'copy'
  }

  const onDragStartCell = (
    e: React.DragEvent,
    slotId: string,
    classId: string,
    entry: CellEntry,
  ) => {
    const payload: DragPayload = {
      source: 'cell',
      day: activeDay,
      slotId,
      classId,
      entry,
    }
    setDragPayload(payload)
    e.dataTransfer.setData('application/json', JSON.stringify(payload))
    e.dataTransfer.effectAllowed = 'copyMove'
  }

  const onDropCell = (e: React.DragEvent, targetSlotId: string, targetClassId: string) => {
    e.preventDefault()
    setDragOverCell(null)

    let payload = dragPayload
    if (!payload) {
      try {
        const raw = e.dataTransfer.getData('application/json')
        if (raw) payload = JSON.parse(raw) as DragPayload
      } catch {
        // ignore
      }
    }
    setDragPayload(null)
    if (!payload) return

    if (payload.source === 'palette-lesson') {
      handlePlaceEntry(targetSlotId, targetClassId, {
        kind: 'lesson',
        teacherId: payload.teacherId,
        subjectId: payload.subjectId,
      })
      return
    }

    if (payload.source === 'palette-collective') {
      handlePlaceEntry(targetSlotId, targetClassId, {
        kind: 'collective',
        activity: payload.activity,
      })
      return
    }

    if (payload.source === 'cell') {
      const copyMode = e.altKey || e.ctrlKey
      const check = checkMoveOrSwapConflict(
        state,
        payload.day,
        payload.slotId,
        payload.classId,
        activeDay,
        targetSlotId,
        targetClassId,
        copyMode,
      )
      if (check.hasConflict) {
        onShowToast('error', check.message ?? 'Movimento bloqueado por conflito de horário.')
        return
      }

      const srcKey = cellKey(payload.day, payload.slotId, payload.classId)
      const dstKey = cellKey(activeDay, targetSlotId, targetClassId)
      if (srcKey === dstKey) return

      onUpdateGrid((prev) => {
        const next = { ...prev }
        const srcEntry = prev[srcKey]
        const dstEntry = prev[dstKey]
        if (!srcEntry) return prev
        next[dstKey] = srcEntry
        if (!copyMode) {
          if (dstEntry) {
            next[srcKey] = dstEntry
          } else {
            delete next[srcKey]
          }
        }
        return next
      })
    }
  }

  const handleCellClick = (slot: TimeSlot, classId: string) => {
    const cls = state.classes.find((c) => c.id === classId)
    if (!cls || !isSlotEditableForClass(slot, cls)) return

    if (brushEntry) {
      handlePlaceEntry(slot.id, classId, brushEntry)
      return
    }

    setPickerSearch('')
    setPickerTarget({ slotId: slot.id, classId })
  }

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!quickSubject.trim() || !quickTeacher.trim()) {
      onShowToast('error', 'Informe o nome da disciplina e do professor.')
      return
    }
    onQuickAddLink(quickTeacher.trim(), quickSubject.trim(), quickColor)
    setQuickSubject('')
    setQuickTeacher('')
    setShowQuickAdd(false)
  }

  const activeDayObj = DAYS.find((d) => d.id === activeDay)!
  const activeDayStats = getDayFillStats(state, activeDay)

  return (
    <div className="flex flex-col lg:flex-row gap-4 items-start">
      {/* LEFT SIDEBAR: Draggable Disciplines & Teachers Palette */}
      <aside className="w-full lg:w-72 xl:w-80 shrink-0 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)]">
        <div className="p-3.5 border-b border-slate-100">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-600" />
              Disciplinas e Professores
            </h2>
            <button
              type="button"
              onClick={() => setShowQuickAdd((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
              title="Adicionar nova disciplina + professor"
            >
              <Plus className="w-3.5 h-3.5" />
              Novo
            </button>
          </div>

          {showQuickAdd && (
            <form
              onSubmit={handleQuickAddSubmit}
              className="mb-3 p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-xl space-y-2"
            >
              <div className="text-[11px] font-semibold text-indigo-900">
                Nova Associação Rápida
              </div>
              <input
                type="text"
                value={quickSubject}
                onChange={(e) => setQuickSubject(e.target.value)}
                placeholder="Disciplina (ex: Ciências, MAT)"
                list="existing-subjects-list"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <datalist id="existing-subjects-list">
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.name} />
                ))}
              </datalist>

              <input
                type="text"
                value={quickTeacher}
                onChange={(e) => setQuickTeacher(e.target.value)}
                placeholder="Professor (ex: Marco, Maria)"
                list="existing-teachers-list"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <datalist id="existing-teachers-list">
                {state.teachers.map((t) => (
                  <option key={t.id} value={t.name} />
                ))}
              </datalist>

              <div className="flex items-center gap-1 flex-wrap">
                {COLOR_PRESETS.slice(0, 10).map((c) => (
                  <button
                    key={c.bg}
                    type="button"
                    onClick={() => setQuickColor(c.bg)}
                    style={{ backgroundColor: c.bg }}
                    className={`w-4 h-4 rounded-full cursor-pointer transition ${
                      quickColor === c.bg ? 'ring-2 ring-offset-1 ring-slate-900 scale-110' : ''
                    }`}
                    title={c.name}
                  />
                ))}
              </div>

              <div className="flex justify-end gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowQuickAdd(false)}
                  className="text-xs px-2 py-1 rounded-md text-slate-600 hover:bg-slate-200/70 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </form>
          )}

          {/* Search & Teacher Filter */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar disciplina ou professor..."
                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={filterTeacherId}
              onChange={(e) => setFilterTeacherId(e.target.value)}
              className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="all">Todos os professores ({state.teachers.length})</option>
              {[...state.teachers]
                .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    Prof. {t.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Collective activities section */}
        <div className="px-3.5 py-2.5 bg-slate-50/70 border-b border-slate-100">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Atividades Coletivas (Arraste)
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['CLUBE', 'ELETIVA', 'TUTORIA'] as CollectiveActivityType[]).map((act) => {
              const cfg = COLLECTIVE_ACTIVITIES[act]
              const isSelectedBrush = brushEntry?.kind === 'collective' && brushEntry.activity === act
              return (
                <div
                  key={act}
                  draggable
                  onDragStart={(e) => onDragStartPaletteCollective(e, act)}
                  onDragEnd={() => {
                    setDragPayload(null)
                    setDragOverCell(null)
                  }}
                  onClick={() =>
                    setBrushEntry(isSelectedBrush ? null : { kind: 'collective', activity: act })
                  }
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-bold text-center cursor-grab active:cursor-grabbing select-none border transition ${
                    isSelectedBrush
                      ? 'ring-2 ring-indigo-600 border-indigo-600 bg-[#932b59] text-white'
                      : 'border-[#932b59]/30 bg-[#932b59]/10 text-[#932b59] hover:bg-[#932b59] hover:text-white'
                  }`}
                  title={`${cfg.description} — Arraste para uma célula ou clique para ativar pincel`}
                >
                  {cfg.cardLabel}
                </div>
              )
            })}
          </div>
        </div>

        {/* Draggable Teacher + Subject cards */}
        <div className="p-2.5 overflow-y-auto flex-1 space-y-1.5 max-h-80 lg:max-h-none">
          <div className="text-[10px] font-medium text-slate-400 px-1 pb-0.5 flex items-center justify-between">
            <span>Arraste para a grade ou clique (pincel)</span>
            <span>{filteredLinks.length} itens</span>
          </div>

          {filteredLinks.length === 0 ? (
            <div className="text-center py-6 px-3 text-xs text-slate-400">
              Nenhuma disciplina encontrada. Clique em <strong>+ Novo</strong> acima para cadastrar.
            </div>
          ) : (
            filteredLinks.map((link) => {
              const teacher = teacherMap.get(link.teacherId)
              const subject = subjectMap.get(link.subjectId)
              if (!teacher || !subject) return null
              const weeklyCount = getLinkWeeklyCount(state.grid, teacher.id, subject.id)
              const isSelectedBrush =
                brushEntry?.kind === 'lesson' &&
                brushEntry.teacherId === teacher.id &&
                brushEntry.subjectId === subject.id

              return (
                <div
                  key={link.id}
                  draggable
                  onDragStart={(e) => onDragStartPaletteLesson(e, teacher.id, subject.id)}
                  onDragEnd={() => {
                    setDragPayload(null)
                    setDragOverCell(null)
                  }}
                  onClick={() =>
                    setBrushEntry(
                      isSelectedBrush
                        ? null
                        : { kind: 'lesson', teacherId: teacher.id, subjectId: subject.id },
                    )
                  }
                  className={`group flex items-center gap-2 p-2 rounded-xl border cursor-grab active:cursor-grabbing select-none transition ${
                    isSelectedBrush
                      ? 'border-indigo-500 ring-2 ring-indigo-500/30 bg-indigo-50/70 shadow-sm'
                      : 'border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 shrink-0" />
                  <span
                    className="w-3 h-7 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: teacher.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-800 truncate leading-tight">
                      {subject.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate leading-tight">
                      Prof. {teacher.name}
                    </div>
                  </div>
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0"
                    title={`${weeklyCount} aula(s) atribuída(s) na semana`}
                  >
                    {weeklyCount}
                  </span>
                </div>
              )
            })
          )}
        </div>

        {/* Tip footer */}
        <div className="p-2.5 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl text-[11px] text-slate-500 leading-snug">
          <strong className="text-slate-700">Dica:</strong> Segure{' '}
          <kbd className="px-1 py-0.5 text-[10px] font-bold bg-white border border-slate-300 rounded">
            Alt
          </kbd>{' '}
          ao arrastar uma célula para <strong>copiar</strong>. Conflitos do mesmo professor no
          mesmo horário são bloqueados automaticamente.
        </div>
      </aside>

      {/* MAIN AREA: Day Tabs + Master Grid */}
      <div className="flex-1 min-w-0 space-y-3 w-full">
        {/* Top bar: Day selector + actions */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {DAYS.map((d) => {
              const stats = getDayFillStats(state, d.id)
              const isActive = d.id === activeDay
              const isComplete = stats.total > 0 && stats.filled === stats.total
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onChangeDay(d.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{d.shortLabel}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : isComplete
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-white text-slate-500'
                    }`}
                  >
                    {stats.filled}/{stats.total}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearDay}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
              title="Limpar todas as células deste dia"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpar dia
            </button>
            <button
              type="button"
              onClick={onOpenMasterPrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir Grade (Modelo 1)
            </button>
          </div>
        </div>

        {/* Active Brush Banner */}
        {brushEntry && (
          <div className="bg-indigo-600 text-white rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-medium">
              <Paintbrush className="w-4 h-4 shrink-0" />
              <span>
                <strong>Modo preenchimento rápido ativo:</strong> clique nas células da grade para
                inserir{' '}
                <strong className="underline">
                  {brushEntry.kind === 'lesson'
                    ? `${subjectMap.get(brushEntry.subjectId)?.name ?? ''} - ${teacherMap.get(brushEntry.teacherId)?.name ?? ''}`
                    : COLLECTIVE_ACTIVITIES[brushEntry.activity].masterLabel}
                </strong>
                . Horários em que o professor já dá aula aparecem bloqueados em vermelho.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setBrushEntry(null)}
              className="shrink-0 inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        )}

        {/* MASTER SCHEDULE TABLE (MODELO 1) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* School Title Bar (matches PDF 2 header) */}
          <div className="bg-slate-800 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-extrabold tracking-wide uppercase">
                {activeDayObj.uppercaseLabel}
              </span>
              <h3 className="text-sm font-bold tracking-tight">Horário {state.schoolName}</h3>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                {activeDayStats.filled} de {activeDayStats.total} horários preenchidos
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" />
                Zero conflitos
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[960px]">
              <thead>
                {/* Segment group header */}
                <tr className="bg-slate-100 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th colSpan={2} className="py-1.5 px-2 text-left border-r border-slate-200">
                    Horário
                  </th>
                  <th
                    colSpan={state.classes.filter((c) => c.segment === 'AF').length}
                    className="py-1.5 px-2 text-center border-r border-slate-300 bg-sky-50/70 text-sky-800"
                  >
                    Anos Finais (Almoço 11:30–12:20)
                  </th>
                  {state.classes.some((c) => c.segment === 'EM') && (
                    <th
                      colSpan={state.classes.filter((c) => c.segment === 'EM').length}
                      className="py-1.5 px-2 text-center bg-violet-50/70 text-violet-800"
                    >
                      Ensino Médio (Almoço 12:20–13:20)
                    </th>
                  )}
                </tr>
                {/* Class column headers */}
                <tr className="bg-slate-50 border-b-2 border-slate-300">
                  <th className="w-11 py-2 px-1.5 text-center text-xs font-extrabold text-slate-700 border-r border-slate-200">
                    Aula
                  </th>
                  <th className="w-28 py-2 px-2 text-center text-xs font-extrabold text-slate-700 border-r border-slate-300">
                    Período
                  </th>
                  {state.classes.map((cls, idx) => {
                    const isLastAF =
                      cls.segment === 'AF' && state.classes[idx + 1]?.segment === 'EM'
                    return (
                      <th
                        key={cls.id}
                        className={`py-2 px-1 text-center text-xs font-extrabold text-slate-800 border-r ${
                          isLastAF ? 'border-r-2 border-slate-400' : 'border-slate-200'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-0.5">
                          <span>{cls.name}</span>
                          <span
                            className="w-6 h-1 rounded-full"
                            style={{ backgroundColor: cls.cardColor }}
                            title="Cor desta turma no Cartão do Professor (Modelo 2)"
                          />
                        </div>
                      </th>
                    )
                  })}
                </tr>
              </thead>

              <tbody>
                {TIME_SLOTS.map((slot) => {
                  // Interval / break rows
                  if (slot.kind === 'interval' || slot.kind === 'end_interval') {
                    return (
                      <tr
                        key={slot.id}
                        className={
                          slot.kind === 'interval'
                            ? 'bg-emerald-600 text-white border-y border-emerald-700'
                            : 'bg-slate-100 text-slate-600 border-t border-slate-300'
                        }
                      >
                        <td className="py-1.5 px-1.5 text-center text-[11px] font-bold border-r border-black/10">
                          —
                        </td>
                        <td className="py-1.5 px-2 text-center text-[11px] font-bold whitespace-nowrap border-r border-black/15">
                          {slot.timeLabel}
                        </td>
                        <td
                          colSpan={state.classes.length}
                          className="py-1.5 px-3 text-center text-xs font-bold tracking-wide"
                        >
                          {slot.intervalTitle}
                        </td>
                      </tr>
                    )
                  }

                  const busyInfoForThisRow = busySlotsForActiveTeacher[slot.id]

                  return (
                    <tr
                      key={slot.id}
                      className="border-b border-slate-200 hover:bg-slate-50/40 transition-colors"
                    >
                      {/* Period number + row quick action menu */}
                      <td className="py-1 px-1 text-center border-r border-slate-200 bg-slate-50/70 relative">
                        <div className="flex flex-col items-center justify-center gap-0.5">
                          <span className="text-xs font-extrabold text-slate-800">
                            {slot.periodLabel || '—'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRowMenuSlotId((cur) => (cur === slot.id ? null : slot.id))
                            }
                            className="text-[9px] font-semibold px-1 py-0.5 rounded text-slate-400 hover:text-indigo-700 hover:bg-indigo-50 transition cursor-pointer"
                            title="Ações rápidas para esta linha (Clube, Eletiva, Tutoria, Limpar)"
                          >
                            linha ▾
                          </button>
                        </div>

                        {rowMenuSlotId === slot.id && (
                          <div className="absolute left-1 top-full mt-1 z-30 w-44 bg-white rounded-xl shadow-lg border border-slate-200 p-1.5 text-left">
                            <div className="text-[10px] font-bold uppercase text-slate-400 px-2 py-1">
                              Preencher linha toda
                            </div>
                            {(['CLUBE', 'ELETIVA', 'TUTORIA'] as CollectiveActivityType[]).map(
                              (act) => (
                                <button
                                  key={act}
                                  type="button"
                                  onClick={() => handleFillRowCollective(slot.id, act)}
                                  className="w-full text-left px-2 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-[#932b59] hover:text-white transition cursor-pointer"
                                >
                                  {COLLECTIVE_ACTIVITIES[act].masterLabel}
                                </button>
                              ),
                            )}
                            <div className="my-1 border-t border-slate-100" />
                            <button
                              type="button"
                              onClick={() => handleClearRow(slot.id)}
                              className="w-full text-left px-2 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            >
                              Limpar linha
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Time label */}
                      <td className="py-1 px-1.5 text-center text-[11px] font-bold text-slate-700 whitespace-nowrap border-r border-slate-300 bg-slate-50/70">
                        <div>{slot.timeLabel}</div>
                        {slot.kind === 'lunch_af_class_em' && (
                          <div className="text-[9px] font-semibold text-emerald-700">
                            Alm. A.F. / 6º E.M.
                          </div>
                        )}
                        {slot.kind === 'class_af_lunch_em' && (
                          <div className="text-[9px] font-semibold text-violet-700">
                            6º A.F. / Alm. E.M.
                          </div>
                        )}
                      </td>

                      {/* Class cells */}
                      {state.classes.map((cls, idx) => {
                        const isLastAF =
                          cls.segment === 'AF' && state.classes[idx + 1]?.segment === 'EM'
                        const lunchLocked = isCellLunch(slot, cls)

                        if (lunchLocked) {
                          return (
                            <td
                              key={cls.id}
                              className={`p-1 text-center bg-emerald-50/70 border-r ${
                                isLastAF ? 'border-r-2 border-slate-400' : 'border-slate-200'
                              }`}
                            >
                              <div className="h-12 rounded-lg border border-dashed border-emerald-200 flex items-center justify-center gap-1 text-[11px] font-semibold text-emerald-700/80 select-none">
                                <Utensils className="w-3 h-3 opacity-70" />
                                almoço
                              </div>
                            </td>
                          )
                        }

                        const key = cellKey(activeDay, slot.id, cls.id)
                        const entry = state.grid[key]
                        const isOver = dragOverCell === key

                        // Conflict block check when dragging or painting with an active teacher
                        const isRowBlockedForActiveTeacher =
                          Boolean(busyInfoForThisRow) && busyInfoForThisRow.classId !== cls.id

                        const teacher =
                          entry?.kind === 'lesson' ? teacherMap.get(entry.teacherId) : undefined
                        const subject =
                          entry?.kind === 'lesson' ? subjectMap.get(entry.subjectId) : undefined

                        return (
                          <td
                            key={cls.id}
                            onDragOver={(e) => {
                              e.preventDefault()
                              e.dataTransfer.dropEffect = isRowBlockedForActiveTeacher
                                ? 'none'
                                : 'copy'
                              if (dragOverCell !== key) setDragOverCell(key)
                            }}
                            onDragLeave={() => {
                              if (dragOverCell === key) setDragOverCell(null)
                            }}
                            onDrop={(e) => onDropCell(e, slot.id, cls.id)}
                            className={`p-1 align-middle border-r transition ${
                              isLastAF ? 'border-r-2 border-slate-400' : 'border-slate-200'
                            } ${
                              isOver
                                ? isRowBlockedForActiveTeacher
                                  ? 'bg-rose-100 ring-2 ring-inset ring-rose-500'
                                  : 'bg-indigo-100 ring-2 ring-inset ring-indigo-500'
                                : ''
                            }`}
                          >
                            {entry ? (
                              <div
                                draggable
                                onDragStart={(e) => onDragStartCell(e, slot.id, cls.id, entry)}
                                onDragEnd={() => {
                                  setDragPayload(null)
                                  setDragOverCell(null)
                                }}
                                onClick={() => handleCellClick(slot, cls.id)}
                                style={
                                  entry.kind === 'lesson' && teacher
                                    ? {
                                        backgroundColor: teacher.color,
                                        color: teacher.textColor,
                                      }
                                    : entry.kind === 'collective'
                                      ? {
                                          backgroundColor:
                                            COLLECTIVE_ACTIVITIES[entry.activity].masterBg,
                                          color: COLLECTIVE_ACTIVITIES[entry.activity].masterText,
                                        }
                                      : undefined
                                }
                                className={`group relative h-12 rounded-lg px-1.5 py-1 flex flex-col items-center justify-center text-center cursor-grab active:cursor-grabbing select-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] transition ${
                                  isRowBlockedForActiveTeacher
                                    ? 'opacity-45 ring-1 ring-rose-400'
                                    : 'hover:brightness-95'
                                }`}
                                title={
                                  isRowBlockedForActiveTeacher
                                    ? `Bloqueado: professor já está no ${busyInfoForThisRow.className} neste horário`
                                    : entry.kind === 'lesson'
                                      ? `${subject?.name ?? ''} - ${teacher?.name ?? ''} (Arraste para mover, Alt+arraste para copiar)`
                                      : COLLECTIVE_ACTIVITIES[entry.activity].description
                                }
                              >
                                {entry.kind === 'lesson' ? (
                                  <>
                                    <span className="text-[11px] font-extrabold leading-tight truncate max-w-full">
                                      {subject?.name ?? 'Disciplina'}
                                    </span>
                                    <span className="text-[10px] font-semibold opacity-90 leading-tight truncate max-w-full">
                                      {teacher?.name ?? 'Professor'}
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-[11px] font-extrabold tracking-wide uppercase">
                                    {COLLECTIVE_ACTIVITIES[entry.activity].masterLabel}
                                  </span>
                                )}

                                {/* Hover quick controls */}
                                <div className="absolute -top-1.5 -right-1.5 hidden group-hover:flex items-center gap-0.5 z-10">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleDuplicateDown(slot.id, cls.id, entry)
                                    }}
                                    className="w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center shadow hover:bg-indigo-600 cursor-pointer"
                                    title="Duplicar para a aula abaixo (aula geminada)"
                                  >
                                    <ArrowDownToLine className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleClearCell(slot.id, cls.id)
                                    }}
                                    className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:bg-rose-700 cursor-pointer"
                                    title="Remover aula"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleCellClick(slot, cls.id)}
                                className={`w-full h-12 rounded-lg border border-dashed flex flex-col items-center justify-center text-[10px] transition cursor-pointer ${
                                  isRowBlockedForActiveTeacher
                                    ? 'border-rose-300 bg-rose-50/80 text-rose-600 cursor-not-allowed'
                                    : activeTeacherId
                                      ? 'border-emerald-300 bg-emerald-50/40 text-emerald-700 hover:bg-emerald-100/70'
                                      : 'border-slate-200 bg-slate-50/40 text-slate-400 hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-600'
                                }`}
                                title={
                                  isRowBlockedForActiveTeacher
                                    ? `Indisponível: professor já dá aula no ${busyInfoForThisRow.className} neste horário`
                                    : 'Arraste um card ou clique para preencher'
                                }
                              >
                                {isRowBlockedForActiveTeacher ? (
                                  <>
                                    <Ban className="w-3 h-3 mb-0.5" />
                                    <span className="font-semibold leading-none truncate max-w-[90%]">
                                      {busyInfoForThisRow.className}
                                    </span>
                                  </>
                                ) : (
                                  <span className="opacity-60">+</span>
                                )}
                              </button>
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
        </div>
      </div>

      {/* CLICK-TO-PICK CELL MODAL (Respects hard conflict rules!) */}
      {pickerTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setPickerTarget(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md max-h-[82vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const targetSlot = TIME_SLOTS.find((s) => s.id === pickerTarget.slotId)
              const targetClass = state.classes.find((c) => c.id === pickerTarget.classId)
              const currentKey = cellKey(activeDay, pickerTarget.slotId, pickerTarget.classId)
              const currentEntry = state.grid[currentKey]

              const q = pickerSearch.trim().toLowerCase()
              const options = state.links
                .filter((l) => {
                  const t = teacherMap.get(l.teacherId)
                  const s = subjectMap.get(l.subjectId)
                  if (!t || !s) return false
                  if (!q) return true
                  return (
                    t.name.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
                  )
                })
                .sort((a, b) => {
                  const tA = teacherMap.get(a.teacherId)?.name ?? ''
                  const tB = teacherMap.get(b.teacherId)?.name ?? ''
                  return tA.localeCompare(tB, 'pt-BR')
                })

              return (
                <>
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        Selecionar Aula — {targetClass?.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {activeDayObj.label} •{' '}
                        {targetSlot?.periodLabel ? `${targetSlot.periodLabel} horário (` : ''}
                        {targetSlot?.timeLabel}
                        {targetSlot?.periodLabel ? ')' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPickerTarget(null)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-3 border-b border-slate-100 space-y-2.5">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        autoFocus
                        value={pickerSearch}
                        onChange={(e) => setPickerSearch(e.target.value)}
                        placeholder="Filtrar professor ou disciplina..."
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(['CLUBE', 'ELETIVA', 'TUTORIA'] as CollectiveActivityType[]).map((act) => (
                        <button
                          key={act}
                          type="button"
                          onClick={() => {
                            handlePlaceEntry(pickerTarget.slotId, pickerTarget.classId, {
                              kind: 'collective',
                              activity: act,
                            })
                            setPickerTarget(null)
                          }}
                          className="flex-1 py-1.5 px-2 rounded-lg text-xs font-bold bg-[#932b59]/10 text-[#932b59] hover:bg-[#932b59] hover:text-white transition cursor-pointer"
                        >
                          {COLLECTIVE_ACTIVITIES[act].cardLabel}
                        </button>
                      ))}
                      {currentEntry && (
                        <button
                          type="button"
                          onClick={() => {
                            handleClearCell(pickerTarget.slotId, pickerTarget.classId)
                            setPickerTarget(null)
                          }}
                          className="py-1.5 px-2.5 rounded-lg text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                        >
                          Limpar
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-2.5 overflow-y-auto flex-1 space-y-1">
                    {options.map((link) => {
                      const teacher = teacherMap.get(link.teacherId)!
                      const subject = subjectMap.get(link.subjectId)!
                      const conflict = checkPlacementConflict(
                        state,
                        activeDay,
                        pickerTarget.slotId,
                        pickerTarget.classId,
                        { kind: 'lesson', teacherId: teacher.id, subjectId: subject.id },
                      )

                      return (
                        <button
                          key={link.id}
                          type="button"
                          disabled={conflict.hasConflict}
                          onClick={() => {
                            const ok = handlePlaceEntry(
                              pickerTarget.slotId,
                              pickerTarget.classId,
                              { kind: 'lesson', teacherId: teacher.id, subjectId: subject.id },
                            )
                            if (ok) setPickerTarget(null)
                          }}
                          className={`w-full flex items-center gap-2.5 p-2 rounded-xl border text-left transition ${
                            conflict.hasConflict
                              ? 'border-rose-100 bg-rose-50/50 opacity-60 cursor-not-allowed'
                              : 'border-slate-200/80 hover:border-indigo-400 hover:bg-indigo-50/40 cursor-pointer'
                          }`}
                        >
                          <span
                            className="w-3 h-7 rounded-full shrink-0 border border-black/10"
                            style={{ backgroundColor: teacher.color }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-slate-800 truncate">
                              {subject.name} — {teacher.name}
                            </div>
                            {conflict.hasConflict && (
                              <div className="text-[10px] font-semibold text-rose-600 flex items-center gap-1 mt-0.5">
                                <AlertTriangle className="w-3 h-3 shrink-0" />
                                Indisponível: já está no {conflict.conflictClassName} (
                                {conflict.conflictSubjectName})
                              </div>
                            )}
                          </div>
                          {!conflict.hasConflict && (
                            <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                              Livre
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}
    </div>
  )
}
