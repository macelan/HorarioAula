import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CalendarRange,
  CheckCircle2,
  IdCard,
  Info,
  Settings2,
  ShieldCheck,
  X,
} from 'lucide-react'
import { ManagementPanel } from './components/ManagementPanel'
import { MasterPrintView } from './components/MasterPrintView'
import { MasterScheduleEditor } from './components/MasterScheduleEditor'
import { TeacherCardGenerator } from './components/TeacherCardGenerator'
import { COLOR_PRESETS, getContrastText } from './data/scheduleConfig'
import { createEmptyGridState, createSeedState } from './data/seedData'
import type { AppState, DayId } from './types/schedule'
import { findAllGridConflicts } from './utils/conflictEngine'
import { loadAppState, saveAppState } from './utils/storage'

type MainTab = 'master' | 'teacher-card' | 'management' | 'master-print'

interface ToastMessage {
  id: number
  type: 'success' | 'error' | 'info'
  message: string
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState())
  const [activeTab, setActiveTab] = useState<MainTab>('master')
  const [activeDay, setActiveDay] = useState<DayId>('seg')
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(
    () => state.teachers.find((t) => t.name === 'Marco')?.id ?? state.teachers[0]?.id ?? '',
  )
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  // Persist automatically on every state change
  useEffect(() => {
    saveAppState(state)
  }, [state])

  // Ensure selectedTeacherId always points to a valid teacher
  useEffect(() => {
    if (
      state.teachers.length > 0 &&
      !state.teachers.some((t) => t.id === selectedTeacherId)
    ) {
      setSelectedTeacherId(state.teachers[0].id)
    }
  }, [state.teachers, selectedTeacherId])

  const showToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev.slice(-2), { id, type, message }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4500)
  }, [])

  const handleUpdateGrid = useCallback(
    (updater: (prev: AppState['grid']) => AppState['grid']) => {
      setState((prev) => ({
        ...prev,
        grid: updater(prev.grid),
      }))
    },
    [],
  )

  const handleQuickAddLink = useCallback(
    (teacherName: string, subjectName: string, teacherColor?: string) => {
      setState((prev) => {
        // Find or create teacher
        let teacher = prev.teachers.find(
          (t) => t.name.toLowerCase() === teacherName.toLowerCase(),
        )
        const nextTeachers = [...prev.teachers]
        if (!teacher) {
          const bg = teacherColor ?? COLOR_PRESETS[nextTeachers.length % COLOR_PRESETS.length].bg
          teacher = {
            id: `t-${Date.now()}`,
            name: teacherName,
            color: bg,
            textColor: getContrastText(bg),
          }
          nextTeachers.push(teacher)
        }

        // Find or create subject
        let subject = prev.subjects.find(
          (s) => s.name.toLowerCase() === subjectName.toLowerCase(),
        )
        const nextSubjects = [...prev.subjects]
        if (!subject) {
          subject = {
            id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: subjectName,
            isPraticas: subjectName.toLowerCase().includes('prática') || undefined,
          }
          nextSubjects.push(subject)
        }

        // Find or create link
        const linkExists = prev.links.some(
          (l) => l.teacherId === teacher!.id && l.subjectId === subject!.id,
        )
        const nextLinks = linkExists
          ? prev.links
          : [
              ...prev.links,
              {
                id: `l-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                teacherId: teacher.id,
                subjectId: subject.id,
              },
            ]

        return {
          ...prev,
          teachers: nextTeachers,
          subjects: nextSubjects,
          links: nextLinks,
        }
      })

      showToast('success', `"${subjectName} - ${teacherName}" disponível para arrastar!`)
    },
    [showToast],
  )

  const handleResetDemo = useCallback(() => {
    const seed = createSeedState()
    setState(seed)
    setSelectedTeacherId(seed.teachers[0]?.id ?? '')
    showToast('success', 'Dados iniciais da E. E. Jardim Real II restaurados.')
  }, [showToast])

  const handleClearGridOnly = useCallback(() => {
    setState((prev) => createEmptyGridState(prev))
    showToast('info', 'Grade limpa. Professores, disciplinas e turmas mantidos.')
  }, [showToast])

  const handleOpenTeacherCard = useCallback((teacherId: string) => {
    setSelectedTeacherId(teacherId)
    setActiveTab('teacher-card')
  }, [])

  const conflictCount = useMemo(() => findAllGridConflicts(state).length, [state])

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/70">
      {/* TOP NAVIGATION HEADER (Hidden during printing) */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="max-w-[1600px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <CalendarRange className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-none">
                  {state.schoolName}
                </h1>
                <span className="hidden sm:inline-flex text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                  Gestão
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Montagem de Grade Escolar &amp; Cartão Individual do Professor
              </p>
            </div>
          </div>

          {/* Main Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('master')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'master' || activeTab === 'master-print'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarRange className="w-4 h-4" />
              <span>Grade Geral (Modelo 1)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('teacher-card')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'teacher-card'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <IdCard className="w-4 h-4" />
              <span>Horário do Professor (Modelo 2)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('management')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'management'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Settings2 className="w-4 h-4" />
              <span>Cadastros</span>
            </button>
          </nav>

          {/* Conflict-free status badge */}
          <div className="hidden xl:flex items-center gap-2">
            {conflictCount === 0 ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                <ShieldCheck className="w-3.5 h-3.5" />
                Sem conflitos • Salvo
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                <AlertCircle className="w-3.5 h-3.5" />
                {conflictCount} conflito(s)
              </span>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 print:p-0 print:max-w-none">
        {activeTab === 'master' && (
          <MasterScheduleEditor
            state={state}
            activeDay={activeDay}
            onChangeDay={setActiveDay}
            onUpdateGrid={handleUpdateGrid}
            onQuickAddLink={handleQuickAddLink}
            onShowToast={showToast}
            onOpenMasterPrint={() => setActiveTab('master-print')}
          />
        )}

        {activeTab === 'master-print' && (
          <MasterPrintView
            state={state}
            initialDay={activeDay}
            onBack={() => setActiveTab('master')}
          />
        )}

        {activeTab === 'teacher-card' && (
          <TeacherCardGenerator
            state={state}
            selectedTeacherId={selectedTeacherId}
            onSelectTeacher={setSelectedTeacherId}
          />
        )}

        {activeTab === 'management' && (
          <ManagementPanel
            state={state}
            onUpdateState={setState}
            onResetDemo={handleResetDemo}
            onClearGridOnly={handleClearGridOnly}
            onOpenTeacherCard={handleOpenTeacherCard}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* TOAST NOTIFICATIONS */}
      {toasts.length > 0 && (
        <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-md w-[calc(100%-2rem)]">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`flex items-start gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold ${
                t.type === 'error'
                  ? 'bg-rose-600 text-white border-rose-700'
                  : t.type === 'success'
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-slate-800 text-white border-slate-900'
              }`}
            >
              {t.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : t.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="flex-1 leading-snug">{t.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="opacity-75 hover:opacity-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default App
