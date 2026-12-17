import React, { useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  Building2,
  Download,
  ExternalLink,
  GraduationCap,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react'
import { COLOR_PRESETS, getContrastText } from '../data/scheduleConfig'
import type { AppState, ClassSegment, SchoolClass, Subject, Teacher } from '../types/schedule'
import { findAllGridConflicts, getTeacherWeeklyLessonCount } from '../utils/conflictEngine'
import { exportStateAsJson } from '../utils/storage'

interface ManagementPanelProps {
  state: AppState
  onUpdateState: (updater: (prev: AppState) => AppState) => void
  onResetDemo: () => void
  onClearGridOnly: () => void
  onOpenTeacherCard: (teacherId: string) => void
  onShowToast: (type: 'success' | 'error' | 'info', message: string) => void
}

type SubTab = 'teachers' | 'subjects' | 'classes' | 'school'

export const ManagementPanel: React.FC<ManagementPanelProps> = ({
  state,
  onUpdateState,
  onResetDemo,
  onClearGridOnly,
  onOpenTeacherCard,
  onShowToast,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('teachers')

  // New Teacher form
  const [newTeacherName, setNewTeacherName] = useState('')
  const [newTeacherColor, setNewTeacherColor] = useState(COLOR_PRESETS[0].bg)
  const [newTeacherSubjectId, setNewTeacherSubjectId] = useState('')

  // New Subject form
  const [newSubjectName, setNewSubjectName] = useState('')
  const [newSubjectIsPraticas, setNewSubjectIsPraticas] = useState(false)

  // New Class form
  const [newClassName, setNewClassName] = useState('')
  const [newClassSegment, setNewClassSegment] = useState<ClassSegment>('AF')
  const [newClassColor, setNewClassColor] = useState('#d85c8a')

  // Teacher link dropdown per teacher
  const [selectedSubjectToLink, setSelectedSubjectToLink] = useState<Record<string, string>>({})

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const subjectMap = useMemo(
    () => new Map(state.subjects.map((s) => [s.id, s])),
    [state.subjects],
  )

  const sortedTeachers = useMemo(
    () => [...state.teachers].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [state.teachers],
  )

  const sortedSubjects = useMemo(
    () => [...state.subjects].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [state.subjects],
  )

  // ---- TEACHERS HANDLERS ----
  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault()
    const name = newTeacherName.trim()
    if (!name) return
    if (state.teachers.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
      onShowToast('error', `Já existe um professor chamado "${name}".`)
      return
    }

    const teacher: Teacher = {
      id: `t-${Date.now()}`,
      name,
      color: newTeacherColor,
      textColor: getContrastText(newTeacherColor),
    }

    onUpdateState((prev) => ({
      ...prev,
      teachers: [...prev.teachers, teacher],
      links: newTeacherSubjectId
        ? [
            ...prev.links,
            {
              id: `l-${Date.now()}`,
              teacherId: teacher.id,
              subjectId: newTeacherSubjectId,
            },
          ]
        : prev.links,
    }))

    setNewTeacherName('')
    setNewTeacherSubjectId('')
    onShowToast('success', `Professor(a) ${name} cadastrado(a).`)
  }

  const handleUpdateTeacherColor = (teacherId: string, color: string) => {
    onUpdateState((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) =>
        t.id === teacherId ? { ...t, color, textColor: getContrastText(color) } : t,
      ),
    }))
  }

  const handleAddLinkToTeacher = (teacherId: string) => {
    const subjectId = selectedSubjectToLink[teacherId]
    if (!subjectId) return
    const exists = state.links.some(
      (l) => l.teacherId === teacherId && l.subjectId === subjectId,
    )
    if (exists) {
      onShowToast('info', 'Esta disciplina já está associada a este professor.')
      return
    }
    onUpdateState((prev) => ({
      ...prev,
      links: [
        ...prev.links,
        { id: `l-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, teacherId, subjectId },
      ],
    }))
    setSelectedSubjectToLink((prev) => ({ ...prev, [teacherId]: '' }))
    onShowToast('success', 'Disciplina associada ao professor.')
  }

  const handleRemoveLink = (linkId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== linkId),
    }))
  }

  const handleDeleteTeacher = (teacher: Teacher) => {
    const count = getTeacherWeeklyLessonCount(state.grid, teacher.id)
    const msg =
      count > 0
        ? `Remover Prof. ${teacher.name}? Isso também apagará ${count} aula(s) deste professor na grade.`
        : `Remover Prof. ${teacher.name}?`
    if (!window.confirm(msg)) return

    onUpdateState((prev) => {
      const nextGrid: AppState['grid'] = {}
      for (const [k, v] of Object.entries(prev.grid)) {
        if (v.kind === 'lesson' && v.teacherId === teacher.id) continue
        nextGrid[k] = v
      }
      return {
        ...prev,
        teachers: prev.teachers.filter((t) => t.id !== teacher.id),
        links: prev.links.filter((l) => l.teacherId !== teacher.id),
        grid: nextGrid,
      }
    })
    onShowToast('info', `Professor(a) ${teacher.name} removido(a).`)
  }

  // ---- SUBJECTS HANDLERS ----
  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault()
    const name = newSubjectName.trim()
    if (!name) return
    if (state.subjects.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      onShowToast('error', `A disciplina "${name}" já está cadastrada.`)
      return
    }
    const subject: Subject = {
      id: `s-${Date.now()}`,
      name,
      isPraticas: newSubjectIsPraticas || undefined,
    }
    onUpdateState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, subject],
    }))
    setNewSubjectName('')
    setNewSubjectIsPraticas(false)
    onShowToast('success', `Disciplina "${name}" cadastrada.`)
  }

  const handleDeleteSubject = (subject: Subject) => {
    if (
      !window.confirm(
        `Remover a disciplina "${subject.name}"? Aulas desta disciplina na grade também serão removidas.`,
      )
    ) {
      return
    }
    onUpdateState((prev) => {
      const nextGrid: AppState['grid'] = {}
      for (const [k, v] of Object.entries(prev.grid)) {
        if (v.kind === 'lesson' && v.subjectId === subject.id) continue
        nextGrid[k] = v
      }
      return {
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== subject.id),
        links: prev.links.filter((l) => l.subjectId !== subject.id),
        grid: nextGrid,
      }
    })
    onShowToast('info', `Disciplina "${subject.name}" removida.`)
  }

  // ---- CLASSES HANDLERS ----
  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault()
    const name = newClassName.trim()
    if (!name) return
    if (state.classes.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      onShowToast('error', `A turma "${name}" já existe.`)
      return
    }
    const cls: SchoolClass = {
      id: `c-${Date.now()}`,
      name,
      segment: newClassSegment,
      cardColor: newClassColor,
      cardTextColor: getContrastText(newClassColor),
    }
    onUpdateState((prev) => {
      // Keep AF classes grouped before EM classes
      const af = prev.classes.filter((c) => c.segment === 'AF')
      const em = prev.classes.filter((c) => c.segment === 'EM')
      if (cls.segment === 'AF') af.push(cls)
      else em.push(cls)
      return { ...prev, classes: [...af, ...em] }
    })
    setNewClassName('')
    onShowToast('success', `Turma "${name}" adicionada.`)
  }

  const handleUpdateClassColor = (classId: string, cardColor: string) => {
    onUpdateState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) =>
        c.id === classId
          ? { ...c, cardColor, cardTextColor: getContrastText(cardColor) }
          : c,
      ),
    }))
  }

  const handleDeleteClass = (cls: SchoolClass) => {
    if (!window.confirm(`Remover a turma "${cls.name}" e suas aulas da grade?`)) return
    onUpdateState((prev) => {
      const nextGrid: AppState['grid'] = {}
      for (const [k, v] of Object.entries(prev.grid)) {
        if (k.endsWith(`:${cls.id}`)) continue
        nextGrid[k] = v
      }
      return {
        ...prev,
        classes: prev.classes.filter((c) => c.id !== cls.id),
        grid: nextGrid,
      }
    })
    onShowToast('info', `Turma "${cls.name}" removida.`)
  }

  // ---- JSON IMPORT ----
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState
        if (
          !parsed ||
          !Array.isArray(parsed.classes) ||
          !Array.isArray(parsed.teachers) ||
          !Array.isArray(parsed.subjects) ||
          !Array.isArray(parsed.links) ||
          typeof parsed.grid !== 'object'
        ) {
          onShowToast('error', 'Arquivo JSON inválido para a grade escolar.')
          return
        }
        const conflicts = findAllGridConflicts(parsed)
        if (conflicts.length > 0) {
          onShowToast(
            'error',
            `Importação bloqueada: o arquivo contém ${conflicts.length} conflito(s) de professor no mesmo horário.`,
          )
          return
        }
        onUpdateState(() => parsed)
        onShowToast('success', 'Backup importado com sucesso (0 conflitos).')
      } catch {
        onShowToast('error', 'Não foi possível ler o arquivo JSON.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-2 flex flex-wrap gap-1.5">
        {[
          { id: 'teachers' as SubTab, label: `Professores (${state.teachers.length})`, icon: Users },
          {
            id: 'subjects' as SubTab,
            label: `Disciplinas (${state.subjects.length})`,
            icon: BookOpen,
          },
          {
            id: 'classes' as SubTab,
            label: `Turmas e Cores (${state.classes.length})`,
            icon: GraduationCap,
          },
          { id: 'school' as SubTab, label: 'Escola e Backup', icon: Building2 },
        ].map((item) => {
          const Icon = item.icon
          const active = subTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          )
        })}
      </div>

      {/* TAB 1: TEACHERS */}
      {subTab === 'teachers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          {/* Add Teacher Form */}
          <form
            onSubmit={handleAddTeacher}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Cadastrar Novo Professor
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nome do Professor
              </label>
              <input
                type="text"
                value={newTeacherName}
                onChange={(e) => setNewTeacherName(e.target.value)}
                placeholder="Ex: Marco, Ana Paula, Roberto"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Disciplina inicial (opcional)
              </label>
              <select
                value={newTeacherSubjectId}
                onChange={(e) => setNewTeacherSubjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option value="">Selecionar depois...</option>
                {sortedSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Cor na Grade Geral (Modelo 1)
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c.bg}
                    type="button"
                    onClick={() => setNewTeacherColor(c.bg)}
                    style={{ backgroundColor: c.bg }}
                    className={`w-6 h-6 rounded-lg border border-black/10 cursor-pointer transition ${
                      newTeacherColor === c.bg ? 'ring-2 ring-offset-1 ring-slate-900 scale-110' : ''
                    }`}
                    title={c.name}
                  />
                ))}
                <input
                  type="color"
                  value={newTeacherColor}
                  onChange={(e) => setNewTeacherColor(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer border border-slate-300"
                  title="Escolher cor personalizada"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition cursor-pointer"
            >
              Cadastrar Professor
            </button>
          </form>

          {/* Teachers List */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-3">
            {sortedTeachers.map((teacher) => {
              const teacherLinks = state.links.filter((l) => l.teacherId === teacher.id)
              const weeklyLessons = getTeacherWeeklyLessonCount(state.grid, teacher.id)
              const linkedSubjectIds = new Set(teacherLinks.map((l) => l.subjectId))
              const availableSubjects = sortedSubjects.filter((s) => !linkedSubjectIds.has(s.id))

              return (
                <div
                  key={teacher.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3.5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <label
                        className="w-9 h-9 rounded-xl border border-black/15 shrink-0 cursor-pointer relative overflow-hidden flex items-center justify-center font-extrabold text-xs shadow-sm"
                        style={{ backgroundColor: teacher.color, color: teacher.textColor }}
                        title="Clique para trocar a cor deste professor"
                      >
                        {teacher.name.slice(0, 2).toUpperCase()}
                        <input
                          type="color"
                          value={teacher.color}
                          onChange={(e) => handleUpdateTeacherColor(teacher.id, e.target.value)}
                          className="opacity-0 absolute inset-0 cursor-pointer"
                        />
                      </label>
                      <div>
                        <div className="text-sm font-bold text-slate-800">{teacher.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {weeklyLessons} aula(s) na semana
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenTeacherCard(teacher.id)}
                        className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                        title="Abrir Cartão Individual (Modelo 2)"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTeacher(teacher)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Remover professor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Associated Subjects */}
                  <div className="space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Disciplinas Associadas
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {teacherLinks.length === 0 ? (
                        <span className="text-[11px] text-slate-400 italic">
                          Nenhuma disciplina vinculada
                        </span>
                      ) : (
                        teacherLinks.map((link) => {
                          const subj = subjectMap.get(link.subjectId)
                          if (!subj) return null
                          return (
                            <span
                              key={link.id}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700"
                            >
                              {subj.name}
                              <button
                                type="button"
                                onClick={() => handleRemoveLink(link.id)}
                                className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                title="Desassociar disciplina"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          )
                        })
                      )}
                    </div>

                    {availableSubjects.length > 0 && (
                      <div className="flex gap-1.5 pt-1">
                        <select
                          value={selectedSubjectToLink[teacher.id] ?? ''}
                          onChange={(e) =>
                            setSelectedSubjectToLink((prev) => ({
                              ...prev,
                              [teacher.id]: e.target.value,
                            }))
                          }
                          className="flex-1 text-[11px] px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
                        >
                          <option value="">+ Associar disciplina...</option>
                          {availableSubjects.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleAddLinkToTeacher(teacher.id)}
                          disabled={!selectedSubjectToLink[teacher.id]}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 cursor-pointer"
                        >
                          Vincular
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 2: SUBJECTS */}
      {subTab === 'subjects' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          <form
            onSubmit={handleAddSubject}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Nova Disciplina
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nome / Sigla da Disciplina
              </label>
              <input
                type="text"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                placeholder="Ex: Ciências, MAT, LP, Biologia"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={newSubjectIsPraticas}
                onChange={(e) => setNewSubjectIsPraticas(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-indigo-600"
              />
              <span>
                <strong>Estilo Práticas</strong> — destaca em cinza escuro (ex:{' '}
                <em>&ldquo;8º B Práticas&rdquo;</em>) no cartão do professor (Modelo 2)
              </span>
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition cursor-pointer"
            >
              Cadastrar Disciplina
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-3">
              Disciplinas Cadastradas ({sortedSubjects.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {sortedSubjects.map((subject) => {
                const teachersCount = state.links.filter((l) => l.subjectId === subject.id).length
                return (
                  <div
                    key={subject.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate flex items-center gap-1.5">
                        {subject.name}
                        {subject.isPraticas && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-white">
                            Práticas
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {teachersCount} professor(es)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubject(subject)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                      title="Remover disciplina"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CLASSES */}
      {subTab === 'classes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          <form
            onSubmit={handleAddClass}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Adicionar Turma
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nome da Turma
              </label>
              <input
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="Ex: 7º B, 1ª B"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Segmento (define o horário do almoço)
              </label>
              <select
                value={newClassSegment}
                onChange={(e) => setNewClassSegment(e.target.value as ClassSegment)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="AF">Anos Finais (6º ao 9º — Almoço 11:30–12:20)</option>
                <option value="EM">Ensino Médio (1ª à 3ª — Almoço 12:20–13:20)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Cor no Cartão do Professor (Modelo 2)
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                {COLOR_PRESETS.slice(12).map((c) => (
                  <button
                    key={c.bg}
                    type="button"
                    onClick={() => setNewClassColor(c.bg)}
                    style={{ backgroundColor: c.bg }}
                    className={`w-6 h-6 rounded-lg border border-black/15 cursor-pointer ${
                      newClassColor === c.bg ? 'ring-2 ring-offset-1 ring-slate-900' : ''
                    }`}
                  />
                ))}
                <input
                  type="color"
                  value={newClassColor}
                  onChange={(e) => setNewClassColor(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer border border-slate-300"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition cursor-pointer"
            >
              Adicionar Turma
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-1">
              Turmas e Cores do Cartão Individual (Modelo 2)
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Clique na cor de qualquer turma para personalizar como ela aparece no cartão impresso
              do professor.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {state.classes.map((cls) => (
                <div
                  key={cls.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200"
                >
                  <div className="flex items-center gap-2.5">
                    <label
                      className="w-14 h-9 rounded-lg border border-black/15 flex items-center justify-center text-xs font-extrabold cursor-pointer relative overflow-hidden shadow-sm"
                      style={{ backgroundColor: cls.cardColor, color: cls.cardTextColor }}
                      title="Clique para trocar a cor no Modelo 2"
                    >
                      {cls.name}
                      <input
                        type="color"
                        value={cls.cardColor}
                        onChange={(e) => handleUpdateClassColor(cls.id, e.target.value)}
                        className="opacity-0 absolute inset-0 cursor-pointer"
                      />
                    </label>
                    <div>
                      <div className="text-xs font-bold text-slate-800">{cls.name}</div>
                      <div className="text-[10px] text-slate-500">
                        {cls.segment === 'AF'
                          ? 'Anos Finais • Almoço 11:30'
                          : 'Ensino Médio • Almoço 12:20'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteClass(cls)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                    title="Remover turma"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SCHOOL & BACKUP */}
      {subTab === 'school' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Dados da Escola</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nome da Escola (exibido no cabeçalho das grades)
              </label>
              <input
                type="text"
                value={state.schoolName}
                onChange={(e) =>
                  onUpdateState((prev) => ({ ...prev, schoolName: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-700">Ações na Grade</div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        'Limpar TODAS as aulas de Segunda a Sexta? Os professores, disciplinas e turmas serão mantidos.',
                      )
                    ) {
                      onClearGridOnly()
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Limpar Grade (Começar do Zero)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        'Restaurar os dados iniciais de exemplo da E. E. Jardim Real II? Alterações atuais serão substituídas.',
                      )
                    ) {
                      onResetDemo()
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restaurar Exemplo Inicial
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Backup e Restauração (JSON)</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Todas as alterações são salvas automaticamente no navegador. Você também pode baixar
              um arquivo de backup para guardar ou transferir para outro computador da secretaria.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  exportStateAsJson(state)
                  onShowToast('success', 'Arquivo de backup baixado.')
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Exportar Backup (.json)
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Importar Backup (.json)
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportJson}
                className="hidden"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
