import type { CollectiveActivityType, DayId, SchoolClass, TimeSlot } from '../types/schedule'

export interface DayConfig {
  id: DayId
  label: string
  shortLabel: string
  uppercaseLabel: string
}

export const DAYS: DayConfig[] = [
  { id: 'seg', label: 'Segunda-feira', shortLabel: 'Segunda', uppercaseLabel: 'SEGUNDA FEIRA' },
  { id: 'ter', label: 'Terça-feira', shortLabel: 'Terça', uppercaseLabel: 'TERÇA FEIRA' },
  { id: 'qua', label: 'Quarta-feira', shortLabel: 'Quarta', uppercaseLabel: 'QUARTA FEIRA' },
  { id: 'qui', label: 'Quinta-feira', shortLabel: 'Quinta', uppercaseLabel: 'QUINTA FEIRA' },
  { id: 'sex', label: 'Sexta-feira', shortLabel: 'Sexta', uppercaseLabel: 'SEXTA FEIRA' },
]

/**
 * Exact time slots from "Horário E. E. Jardim Real II" (Modelo 1 & Modelo 2)
 */
export const TIME_SLOTS: TimeSlot[] = [
  { id: 'p1', periodLabel: '1º', timeLabel: '07:00 - 07:50', kind: 'regular' },
  { id: 'p2', periodLabel: '2º', timeLabel: '07:50 - 08:40', kind: 'regular' },
  {
    id: 'int1',
    periodLabel: '',
    timeLabel: '08:40 - 09:00',
    kind: 'interval',
    intervalTitle: 'Intervalo (20 minutos)',
  },
  { id: 'p3', periodLabel: '3º', timeLabel: '09:00 - 09:50', kind: 'regular' },
  { id: 'p4', periodLabel: '4º', timeLabel: '09:50 - 10:40', kind: 'regular' },
  { id: 'p5', periodLabel: '5º', timeLabel: '10:40 - 11:30', kind: 'regular' },
  {
    id: 'lunch_af',
    periodLabel: '',
    timeLabel: '11:30 - 12:20',
    kind: 'lunch_af_class_em',
    intervalTitle: 'Almoço A. F. 11:30 - 12:20',
  },
  {
    id: 'p6',
    periodLabel: '6º',
    timeLabel: '12:30 - 13:20',
    kind: 'class_af_lunch_em',
    intervalTitle: 'Almoço E. M. 12:20 - 13:20',
  },
  { id: 'p7', periodLabel: '7º', timeLabel: '13:20 - 14:10', kind: 'regular' },
  { id: 'p8', periodLabel: '8º', timeLabel: '14:10 - 15:00', kind: 'regular' },
  { id: 'p9', periodLabel: '9º', timeLabel: '15:00 - 15:50', kind: 'regular' },
  {
    id: 'int2',
    periodLabel: '',
    timeLabel: '15:50 - 16:00',
    kind: 'end_interval',
    intervalTitle: 'Intervalo (10 minutos)',
  },
]

export const EDITABLE_SLOT_IDS = TIME_SLOTS.filter(
  (s) => s.kind === 'regular' || s.kind === 'lunch_af_class_em' || s.kind === 'class_af_lunch_em',
).map((s) => s.id)

export function isCellLunch(slot: TimeSlot, schoolClass: SchoolClass): boolean {
  if (slot.kind === 'lunch_af_class_em' && schoolClass.segment === 'AF') return true
  if (slot.kind === 'class_af_lunch_em' && schoolClass.segment === 'EM') return true
  return false
}

export function isSlotEditableForClass(slot: TimeSlot, schoolClass: SchoolClass): boolean {
  if (slot.kind === 'interval' || slot.kind === 'end_interval') return false
  return !isCellLunch(slot, schoolClass)
}

export const COLLECTIVE_ACTIVITIES: Record<
  CollectiveActivityType,
  {
    masterLabel: string
    cardLabel: string
    masterBg: string
    masterText: string
    cardBg: string
    cardText: string
    description: string
  }
> = {
  CLUBE: {
    masterLabel: 'CLUBE',
    cardLabel: 'Clube',
    masterBg: '#f8fafc',
    masterText: '#0f172a',
    cardBg: '#932b59',
    cardText: '#ffffff',
    description: 'Clube Juvenil (atividade coletiva)',
  },
  ELETIVA: {
    masterLabel: 'ELETIVA',
    cardLabel: 'Eletiva',
    masterBg: '#fdf2f8',
    masterText: '#831843',
    cardBg: '#932b59',
    cardText: '#ffffff',
    description: 'Disciplina Eletiva (atividade coletiva)',
  },
  TUTORIA: {
    masterLabel: 'TUTORIA COL.',
    cardLabel: 'Tutoria',
    masterBg: '#f8fafc',
    masterText: '#0f172a',
    cardBg: '#932b59',
    cardText: '#ffffff',
    description: 'Tutoria Coletiva',
  },
}

export const PRATICAS_CARD_STYLE = {
  bg: '#383838',
  text: '#ffffff',
}

export const COLOR_PRESETS = [
  { bg: '#c85a32', text: '#ffffff', name: 'Terracota' },
  { bg: '#7fa650', text: '#111827', name: 'Verde Oliva' },
  { bg: '#a83244', text: '#ffffff', name: 'Vinho' },
  { bg: '#7e57c2', text: '#ffffff', name: 'Roxo' },
  { bg: '#e5989b', text: '#111827', name: 'Rosa Claro' },
  { bg: '#90b4ce', text: '#111827', name: 'Azul Celeste' },
  { bg: '#a3c940', text: '#111827', name: 'Verde Limão' },
  { bg: '#e07a5f', text: '#111827', name: 'Salmão' },
  { bg: '#d98a2b', text: '#111827', name: 'Âmbar' },
  { bg: '#b5d99c', text: '#111827', name: 'Menta' },
  { bg: '#c5d86d', text: '#111827', name: 'Amarelo Limão' },
  { bg: '#5c80bc', text: '#ffffff', name: 'Azul Aço' },
  { bg: '#f4d35e', text: '#111827', name: 'Amarelo' },
  { bg: '#c04888', text: '#ffffff', name: 'Magenta' },
  { bg: '#7d8cc4', text: '#ffffff', name: 'Lavanda' },
  { bg: '#e2e8f0', text: '#111827', name: 'Cinza Claro' },
  { bg: '#1a73b8', text: '#ffffff', name: 'Azul Royal' },
  { bg: '#d85c8a', text: '#111827', name: 'Rosa Forte' },
  { bg: '#c99c18', text: '#111827', name: 'Ocre' },
  { bg: '#e6b373', text: '#111827', name: 'Areia' },
  { bg: '#0d9488', text: '#ffffff', name: 'Turquesa' },
  { bg: '#4f46e5', text: '#ffffff', name: 'Índigo' },
]

export function getContrastText(hex: string): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return '#111827'
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.57 ? '#111827' : '#ffffff'
}
