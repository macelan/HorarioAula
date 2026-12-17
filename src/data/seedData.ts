import type {
  AppState,
  CollectiveActivityType,
  DayId,
  ScheduleGrid,
  SchoolClass,
  Subject,
  Teacher,
  TeacherSubjectLink,
} from '../types/schedule'

export const SEED_CLASSES: SchoolClass[] = [
  { id: 'c6a', name: '6º A', segment: 'AF', cardColor: '#d85c8a', cardTextColor: '#111827' },
  { id: 'c6b', name: '6º B', segment: 'AF', cardColor: '#f5e027', cardTextColor: '#111827' },
  { id: 'c7a', name: '7º A', segment: 'AF', cardColor: '#d94b2b', cardTextColor: '#111827' },
  { id: 'c8a', name: '8º A', segment: 'AF', cardColor: '#6d8c3a', cardTextColor: '#111827' },
  { id: 'c8b', name: '8º B', segment: 'AF', cardColor: '#e6b373', cardTextColor: '#111827' },
  { id: 'c9a', name: '9º A', segment: 'AF', cardColor: '#1a73b8', cardTextColor: '#111827' },
  { id: 'c9b', name: '9º B', segment: 'AF', cardColor: '#c99c18', cardTextColor: '#111827' },
  { id: 'c1a', name: '1ª A', segment: 'EM', cardColor: '#0d9488', cardTextColor: '#ffffff' },
  { id: 'c2a', name: '2ª A', segment: 'EM', cardColor: '#7c3aed', cardTextColor: '#ffffff' },
  { id: 'c3a', name: '3ª A', segment: 'EM', cardColor: '#4338ca', cardTextColor: '#ffffff' },
]

export const SEED_TEACHERS: Teacher[] = [
  { id: 't-marco', name: 'Marco', color: '#c85a32', textColor: '#ffffff' },
  { id: 't-cicero', name: 'Cícero', color: '#7fa650', textColor: '#111827' },
  { id: 't-maria', name: 'Maria', color: '#a83244', textColor: '#ffffff' },
  { id: 't-vera', name: 'Vera', color: '#7e57c2', textColor: '#ffffff' },
  { id: 't-flor', name: 'Flor', color: '#e5989b', textColor: '#111827' },
  { id: 't-camilla', name: 'Camilla', color: '#90b4ce', textColor: '#111827' },
  { id: 't-luana', name: 'Luana', color: '#a3c940', textColor: '#111827' },
  { id: 't-dulce', name: 'Dulce', color: '#e07a5f', textColor: '#111827' },
  { id: 't-helo', name: 'Helô', color: '#d98a2b', textColor: '#111827' },
  { id: 't-adailton', name: 'Adailton', color: '#b5d99c', textColor: '#111827' },
  { id: 't-paulo', name: 'Paulo', color: '#c5d86d', textColor: '#111827' },
  { id: 't-leo', name: 'Léo', color: '#5c80bc', textColor: '#ffffff' },
  { id: 't-junior', name: 'Júnior', color: '#f4d35e', textColor: '#111827' },
  { id: 't-kelly', name: 'Kelly', color: '#c04888', textColor: '#ffffff' },
  { id: 't-kellyc', name: 'Kelly C', color: '#d96aa7', textColor: '#ffffff' },
  { id: 't-diogo', name: 'Diogo', color: '#7d8cc4', textColor: '#ffffff' },
  { id: 't-re', name: 'Rê', color: '#e2e8f0', textColor: '#111827' },
]

export const SEED_SUBJECTS: Subject[] = [
  { id: 's-ciencias', name: 'Ciências' },
  { id: 's-praticas', name: 'Práticas', isPraticas: true },
  { id: 's-mat', name: 'MAT' },
  { id: 's-oemat', name: 'OE MAT' },
  { id: 's-lp', name: 'LP' },
  { id: 's-oeport', name: 'OE PORT' },
  { id: 's-port', name: 'PORT' },
  { id: 's-redacao', name: 'Redação' },
  { id: 's-hist', name: 'História' },
  { id: 's-geo', name: 'Geo' },
  { id: 's-ingles', name: 'Inglês' },
  { id: 's-arte', name: 'Arte' },
  { id: 's-robotica', name: 'Robótica' },
  { id: 's-tec', name: 'Tecnologia' },
  { id: 's-educa', name: 'Educa' },
  { id: 's-ema', name: 'EMA' },
  { id: 's-edfinan', name: 'Ed. Finan' },
  { id: 's-fisica', name: 'Física' },
  { id: 's-quimica', name: 'Química' },
  { id: 's-bio', name: 'Biologia' },
  { id: 's-socio', name: 'Socio' },
  { id: 's-pv', name: 'PV' },
  { id: 's-lidera', name: 'Lidera' },
  { id: 's-filo', name: 'Aprof. Filo' },
  { id: 's-atual', name: 'Atualidades' },
]

export const SEED_LINKS: TeacherSubjectLink[] = [
  { id: 'l-1', teacherId: 't-marco', subjectId: 's-ciencias' },
  { id: 'l-2', teacherId: 't-marco', subjectId: 's-praticas' },
  { id: 'l-3', teacherId: 't-cicero', subjectId: 's-mat' },
  { id: 'l-4', teacherId: 't-cicero', subjectId: 's-oemat' },
  { id: 'l-5', teacherId: 't-cicero', subjectId: 's-edfinan' },
  { id: 'l-6', teacherId: 't-maria', subjectId: 's-lp' },
  { id: 'l-7', teacherId: 't-vera', subjectId: 's-lp' },
  { id: 'l-8', teacherId: 't-vera', subjectId: 's-redacao' },
  { id: 'l-9', teacherId: 't-flor', subjectId: 's-lp' },
  { id: 'l-10', teacherId: 't-flor', subjectId: 's-oeport' },
  { id: 'l-11', teacherId: 't-flor', subjectId: 's-port' },
  { id: 'l-12', teacherId: 't-flor', subjectId: 's-atual' },
  { id: 'l-13', teacherId: 't-camilla', subjectId: 's-robotica' },
  { id: 'l-14', teacherId: 't-camilla', subjectId: 's-mat' },
  { id: 'l-15', teacherId: 't-camilla', subjectId: 's-oemat' },
  { id: 'l-16', teacherId: 't-luana', subjectId: 's-robotica' },
  { id: 'l-17', teacherId: 't-luana', subjectId: 's-fisica' },
  { id: 'l-18', teacherId: 't-luana', subjectId: 's-praticas' },
  { id: 'l-19', teacherId: 't-dulce', subjectId: 's-arte' },
  { id: 'l-20', teacherId: 't-dulce', subjectId: 's-ema' },
  { id: 'l-21', teacherId: 't-helo', subjectId: 's-ingles' },
  { id: 'l-22', teacherId: 't-adailton', subjectId: 's-geo' },
  { id: 'l-23', teacherId: 't-adailton', subjectId: 's-hist' },
  { id: 'l-24', teacherId: 't-paulo', subjectId: 's-hist' },
  { id: 'l-25', teacherId: 't-paulo', subjectId: 's-fisica' },
  { id: 'l-26', teacherId: 't-paulo', subjectId: 's-socio' },
  { id: 'l-27', teacherId: 't-paulo', subjectId: 's-filo' },
  { id: 'l-28', teacherId: 't-leo', subjectId: 's-geo' },
  { id: 'l-29', teacherId: 't-leo', subjectId: 's-socio' },
  { id: 'l-30', teacherId: 't-junior', subjectId: 's-educa' },
  { id: 'l-31', teacherId: 't-junior', subjectId: 's-ema' },
  { id: 'l-32', teacherId: 't-kelly', subjectId: 's-lp' },
  { id: 'l-33', teacherId: 't-kelly', subjectId: 's-redacao' },
  { id: 'l-34', teacherId: 't-kelly', subjectId: 's-pv' },
  { id: 'l-35', teacherId: 't-kelly', subjectId: 's-lidera' },
  { id: 'l-36', teacherId: 't-kellyc', subjectId: 's-educa' },
  { id: 'l-37', teacherId: 't-kellyc', subjectId: 's-ema' },
  { id: 'l-38', teacherId: 't-diogo', subjectId: 's-mat' },
  { id: 'l-39', teacherId: 't-diogo', subjectId: 's-praticas' },
  { id: 'l-40', teacherId: 't-diogo', subjectId: 's-edfinan' },
  { id: 'l-41', teacherId: 't-re', subjectId: 's-tec' },
  { id: 'l-42', teacherId: 't-re', subjectId: 's-bio' },
  { id: 'l-43', teacherId: 't-re', subjectId: 's-quimica' },
  { id: 'l-44', teacherId: 't-re', subjectId: 's-praticas' },
]

function fillRowCollective(
  grid: ScheduleGrid,
  day: DayId,
  slotId: string,
  activity: CollectiveActivityType,
) {
  for (const cls of SEED_CLASSES) {
    grid[`${day}:${slotId}:${cls.id}`] = { kind: 'collective', activity }
  }
}

function put(
  grid: ScheduleGrid,
  day: DayId,
  slotId: string,
  classId: string,
  teacherId: string,
  subjectId: string,
) {
  grid[`${day}:${slotId}:${classId}`] = { kind: 'lesson', teacherId, subjectId }
}

function buildSeedGrid(): ScheduleGrid {
  const g: ScheduleGrid = {}

  // ==================== SEGUNDA-FEIRA ====================
  fillRowCollective(g, 'seg', 'p1', 'CLUBE')
  fillRowCollective(g, 'seg', 'p2', 'CLUBE')

  // 3º 09:00 - 09:50
  put(g, 'seg', 'p3', 'c6a', 't-camilla', 's-robotica')
  put(g, 'seg', 'p3', 'c6b', 't-helo', 's-ingles')
  put(g, 'seg', 'p3', 'c7a', 't-marco', 's-ciencias')
  put(g, 'seg', 'p3', 'c8a', 't-cicero', 's-mat')
  put(g, 'seg', 'p3', 'c8b', 't-luana', 's-robotica')
  put(g, 'seg', 'p3', 'c9a', 't-diogo', 's-praticas')
  put(g, 'seg', 'p3', 'c9b', 't-adailton', 's-hist')
  put(g, 'seg', 'p3', 'c1a', 't-kellyc', 's-educa')
  put(g, 'seg', 'p3', 'c2a', 't-leo', 's-geo')
  put(g, 'seg', 'p3', 'c3a', 't-re', 's-praticas')

  // 4º 09:50 - 10:40
  put(g, 'seg', 'p4', 'c6a', 't-camilla', 's-robotica')
  put(g, 'seg', 'p4', 'c6b', 't-helo', 's-ingles')
  put(g, 'seg', 'p4', 'c7a', 't-marco', 's-ciencias')
  put(g, 'seg', 'p4', 'c8a', 't-cicero', 's-mat')
  put(g, 'seg', 'p4', 'c8b', 't-luana', 's-robotica')
  put(g, 'seg', 'p4', 'c9a', 't-maria', 's-lp')
  put(g, 'seg', 'p4', 'c9b', 't-adailton', 's-hist')
  put(g, 'seg', 'p4', 'c1a', 't-flor', 's-lp')
  put(g, 'seg', 'p4', 'c2a', 't-dulce', 's-arte')
  put(g, 'seg', 'p4', 'c3a', 't-kellyc', 's-educa')

  // 5º 10:40 - 11:30
  put(g, 'seg', 'p5', 'c6a', 't-dulce', 's-ema')
  put(g, 'seg', 'p5', 'c6b', 't-camilla', 's-robotica')
  put(g, 'seg', 'p5', 'c7a', 't-adailton', 's-geo')
  put(g, 'seg', 'p5', 'c8a', 't-junior', 's-educa')
  put(g, 'seg', 'p5', 'c8b', 't-marco', 's-ciencias')
  put(g, 'seg', 'p5', 'c9a', 't-maria', 's-lp')
  put(g, 'seg', 'p5', 'c9b', 't-cicero', 's-oemat')
  put(g, 'seg', 'p5', 'c1a', 't-flor', 's-lp')
  put(g, 'seg', 'p5', 'c2a', 't-helo', 's-ingles')
  put(g, 'seg', 'p5', 'c3a', 't-diogo', 's-mat')

  // Almoço A.F. / 6º E.M. (11:30 - 12:20)
  put(g, 'seg', 'lunch_af', 'c1a', 't-paulo', 's-hist')
  put(g, 'seg', 'lunch_af', 'c2a', 't-helo', 's-ingles')
  put(g, 'seg', 'lunch_af', 'c3a', 't-diogo', 's-mat')

  // 6º A.F. / Almoço E.M. (12:30 - 13:20)
  put(g, 'seg', 'p6', 'c6a', 't-maria', 's-lp')
  put(g, 'seg', 'p6', 'c6b', 't-camilla', 's-robotica')
  put(g, 'seg', 'p6', 'c7a', 't-adailton', 's-geo')
  put(g, 'seg', 'p6', 'c8a', 't-vera', 's-lp')
  put(g, 'seg', 'p6', 'c8b', 't-flor', 's-oeport')
  put(g, 'seg', 'p6', 'c9a', 't-dulce', 's-arte')
  put(g, 'seg', 'p6', 'c9b', 't-cicero', 's-oemat')

  // 7º 13:20 - 14:10
  put(g, 'seg', 'p7', 'c6a', 't-maria', 's-lp')
  put(g, 'seg', 'p7', 'c6b', 't-paulo', 's-hist')
  put(g, 'seg', 'p7', 'c7a', 't-cicero', 's-oemat')
  put(g, 'seg', 'p7', 'c8a', 't-vera', 's-lp')
  put(g, 'seg', 'p7', 'c8b', 't-adailton', 's-hist')
  put(g, 'seg', 'p7', 'c9a', 't-kellyc', 's-educa')
  put(g, 'seg', 'p7', 'c9b', 't-helo', 's-ingles')
  put(g, 'seg', 'p7', 'c1a', 't-luana', 's-fisica')
  put(g, 'seg', 'p7', 'c2a', 't-re', 's-bio')
  put(g, 'seg', 'p7', 'c3a', 't-kelly', 's-lp')

  // 8º 14:10 - 15:00
  put(g, 'seg', 'p8', 'c6a', 't-cicero', 's-oemat')
  put(g, 'seg', 'p8', 'c6b', 't-dulce', 's-ema')
  put(g, 'seg', 'p8', 'c7a', 't-re', 's-tec')
  put(g, 'seg', 'p8', 'c8a', 't-kellyc', 's-ema')
  put(g, 'seg', 'p8', 'c8b', 't-adailton', 's-hist')
  put(g, 'seg', 'p8', 'c9a', 't-luana', 's-robotica')
  put(g, 'seg', 'p8', 'c9b', 't-helo', 's-ingles')
  put(g, 'seg', 'p8', 'c1a', 't-camilla', 's-oemat')
  put(g, 'seg', 'p8', 'c2a', 't-paulo', 's-socio')
  put(g, 'seg', 'p8', 'c3a', 't-kelly', 's-lp')

  // 9º 15:00 - 15:50
  put(g, 'seg', 'p9', 'c6a', 't-cicero', 's-oemat')
  put(g, 'seg', 'p9', 'c6b', 't-adailton', 's-geo')
  put(g, 'seg', 'p9', 'c7a', 't-re', 's-tec')
  put(g, 'seg', 'p9', 'c8a', 't-flor', 's-oeport')
  put(g, 'seg', 'p9', 'c8b', 't-kellyc', 's-ema')
  put(g, 'seg', 'p9', 'c9a', 't-luana', 's-robotica')
  put(g, 'seg', 'p9', 'c9b', 't-marco', 's-ciencias')
  put(g, 'seg', 'p9', 'c1a', 't-dulce', 's-arte')
  put(g, 'seg', 'p9', 'c2a', 't-paulo', 's-socio')
  put(g, 'seg', 'p9', 'c3a', 't-leo', 's-socio')

  // ==================== TERÇA-FEIRA ====================
  // 1º 07:00 - 07:50
  put(g, 'ter', 'p1', 'c6a', 't-dulce', 's-arte')
  put(g, 'ter', 'p1', 'c6b', 't-flor', 's-oeport')
  put(g, 'ter', 'p1', 'c7a', 't-camilla', 's-mat')
  put(g, 'ter', 'p1', 'c8a', 't-vera', 's-lp')
  put(g, 'ter', 'p1', 'c8b', 't-re', 's-tec')
  put(g, 'ter', 'p1', 'c9a', 't-kellyc', 's-educa')
  put(g, 'ter', 'p1', 'c9b', 't-diogo', 's-mat')
  put(g, 'ter', 'p1', 'c1a', 't-cicero', 's-mat')
  put(g, 'ter', 'p1', 'c2a', 't-kelly', 's-lp')
  put(g, 'ter', 'p1', 'c3a', 't-luana', 's-fisica')

  // 2º 07:50 - 08:40
  put(g, 'ter', 'p2', 'c6a', 't-marco', 's-ciencias')
  put(g, 'ter', 'p2', 'c6b', 't-flor', 's-oeport')
  put(g, 'ter', 'p2', 'c7a', 't-camilla', 's-mat')
  put(g, 'ter', 'p2', 'c8a', 't-vera', 's-lp')
  put(g, 'ter', 'p2', 'c8b', 't-re', 's-tec')
  put(g, 'ter', 'p2', 'c9a', 't-maria', 's-lp')
  put(g, 'ter', 'p2', 'c9b', 't-diogo', 's-mat')
  put(g, 'ter', 'p2', 'c1a', 't-cicero', 's-mat')
  put(g, 'ter', 'p2', 'c2a', 't-kelly', 's-lp')
  put(g, 'ter', 'p2', 'c3a', 't-junior', 's-ema')

  // 3º 09:00 - 09:50
  put(g, 'ter', 'p3', 'c6a', 't-flor', 's-oeport')
  put(g, 'ter', 'p3', 'c6b', 't-paulo', 's-hist')
  put(g, 'ter', 'p3', 'c7a', 't-luana', 's-robotica')
  put(g, 'ter', 'p3', 'c8a', 't-kellyc', 's-ema')
  put(g, 'ter', 'p3', 'c8b', 't-vera', 's-lp')
  put(g, 'ter', 'p3', 'c9a', 't-maria', 's-lp')
  put(g, 'ter', 'p3', 'c9b', 't-marco', 's-ciencias')
  put(g, 'ter', 'p3', 'c1a', 't-re', 's-bio')
  put(g, 'ter', 'p3', 'c2a', 't-junior', 's-ema')
  put(g, 'ter', 'p3', 'c3a', 't-diogo', 's-mat')

  // 4º 09:50 - 10:40
  put(g, 'ter', 'p4', 'c6a', 't-flor', 's-oeport')
  put(g, 'ter', 'p4', 'c6b', 't-adailton', 's-geo')
  put(g, 'ter', 'p4', 'c7a', 't-luana', 's-robotica')
  put(g, 'ter', 'p4', 'c8a', 't-leo', 's-geo')
  put(g, 'ter', 'p4', 'c8b', 't-vera', 's-lp')
  put(g, 'ter', 'p4', 'c9a', 't-kelly', 's-pv')
  put(g, 'ter', 'p4', 'c9b', 't-marco', 's-ciencias')
  put(g, 'ter', 'p4', 'c1a', 't-paulo', 's-fisica')
  put(g, 'ter', 'p4', 'c2a', 't-re', 's-quimica')
  put(g, 'ter', 'p4', 'c3a', 't-diogo', 's-mat')

  // 5º 10:40 - 11:30
  put(g, 'ter', 'p5', 'c6a', 't-camilla', 's-mat')
  put(g, 'ter', 'p5', 'c6b', 't-dulce', 's-arte')
  put(g, 'ter', 'p5', 'c7a', 't-maria', 's-lp')
  put(g, 'ter', 'p5', 'c8a', 't-adailton', 's-hist')
  put(g, 'ter', 'p5', 'c8b', 't-kellyc', 's-ema')
  put(g, 'ter', 'p5', 'c9a', 't-marco', 's-ciencias')
  put(g, 'ter', 'p5', 'c9b', 't-re', 's-tec')
  put(g, 'ter', 'p5', 'c1a', 't-luana', 's-robotica')
  put(g, 'ter', 'p5', 'c2a', 't-vera', 's-oeport')
  put(g, 'ter', 'p5', 'c3a', 't-flor', 's-oeport')

  // Almoço A.F. / 6º E.M. (11:30 - 12:20)
  put(g, 'ter', 'lunch_af', 'c1a', 't-luana', 's-robotica')
  put(g, 'ter', 'lunch_af', 'c2a', 't-paulo', 's-hist')
  put(g, 'ter', 'lunch_af', 'c3a', 't-flor', 's-oeport')

  // 6º A.F. / Almoço E.M. (12:30 - 13:20)
  put(g, 'ter', 'p6', 'c6a', 't-camilla', 's-mat')
  put(g, 'ter', 'p6', 'c6b', 't-marco', 's-ciencias')
  put(g, 'ter', 'p6', 'c7a', 't-maria', 's-lp')
  put(g, 'ter', 'p6', 'c8a', 't-diogo', 's-edfinan')
  put(g, 'ter', 'p6', 'c8b', 't-cicero', 's-mat')
  put(g, 'ter', 'p6', 'c9a', 't-leo', 's-geo')
  put(g, 'ter', 'p6', 'c9b', 't-re', 's-tec')

  // 7º 13:20 - 14:10
  put(g, 'ter', 'p7', 'c6a', 't-re', 's-tec')
  put(g, 'ter', 'p7', 'c6b', 't-camilla', 's-mat')
  put(g, 'ter', 'p7', 'c7a', 't-kellyc', 's-ema')
  put(g, 'ter', 'p7', 'c8a', 't-marco', 's-ciencias')
  put(g, 'ter', 'p7', 'c8b', 't-cicero', 's-mat')
  put(g, 'ter', 'p7', 'c9a', 't-diogo', 's-mat')
  put(g, 'ter', 'p7', 'c9b', 't-maria', 's-lp')
  put(g, 'ter', 'p7', 'c1a', 't-dulce', 's-arte')
  put(g, 'ter', 'p7', 'c2a', 't-luana', 's-robotica')
  put(g, 'ter', 'p7', 'c3a', 't-kelly', 's-redacao')

  // 8º 14:10 - 15:00
  put(g, 'ter', 'p8', 'c6a', 't-re', 's-tec')
  put(g, 'ter', 'p8', 'c6b', 't-camilla', 's-mat')
  put(g, 'ter', 'p8', 'c7a', 't-dulce', 's-arte')
  put(g, 'ter', 'p8', 'c8a', 't-helo', 's-ingles')
  put(g, 'ter', 'p8', 'c8b', 't-junior', 's-educa')
  put(g, 'ter', 'p8', 'c9a', 't-diogo', 's-mat')
  put(g, 'ter', 'p8', 'c9b', 't-maria', 's-lp')
  put(g, 'ter', 'p8', 'c1a', 't-cicero', 's-edfinan')
  put(g, 'ter', 'p8', 'c2a', 't-luana', 's-robotica')
  put(g, 'ter', 'p8', 'c3a', 't-kelly', 's-redacao')

  // 9º 15:00 - 15:50
  put(g, 'ter', 'p9', 'c6a', 't-luana', 's-praticas')
  put(g, 'ter', 'p9', 'c6b', 't-kelly', 's-pv')
  put(g, 'ter', 'p9', 'c7a', 't-dulce', 's-arte')
  put(g, 'ter', 'p9', 'c8a', 't-helo', 's-ingles')
  put(g, 'ter', 'p9', 'c8b', 't-marco', 's-ciencias')
  put(g, 'ter', 'p9', 'c9a', 't-cicero', 's-oemat')
  put(g, 'ter', 'p9', 'c9b', 't-diogo', 's-praticas')
  put(g, 'ter', 'p9', 'c1a', 't-re', 's-praticas')
  put(g, 'ter', 'p9', 'c2a', 't-junior', 's-ema')
  put(g, 'ter', 'p9', 'c3a', 't-camilla', 's-oemat')

  // ==================== QUARTA-FEIRA ====================
  // 1º 07:00 - 07:50
  put(g, 'qua', 'p1', 'c6a', 't-paulo', 's-hist')
  put(g, 'qua', 'p1', 'c6b', 't-maria', 's-lp')
  put(g, 'qua', 'p1', 'c7a', 't-vera', 's-lp')
  put(g, 'qua', 'p1', 'c8a', 't-leo', 's-geo')
  put(g, 'qua', 'p1', 'c8b', 't-helo', 's-ingles')
  put(g, 'qua', 'p1', 'c9a', 't-diogo', 's-mat')
  put(g, 'qua', 'p1', 'c9b', 't-junior', 's-ema')
  put(g, 'qua', 'p1', 'c1a', 't-re', 's-quimica')
  put(g, 'qua', 'p1', 'c2a', 't-kelly', 's-lidera')
  put(g, 'qua', 'p1', 'c3a', 't-camilla', 's-oemat')

  // 2º 07:50 - 08:40
  put(g, 'qua', 'p2', 'c6a', 't-paulo', 's-hist')
  put(g, 'qua', 'p2', 'c6b', 't-maria', 's-lp')
  put(g, 'qua', 'p2', 'c7a', 't-vera', 's-lp')
  put(g, 'qua', 'p2', 'c8a', 't-leo', 's-geo')
  put(g, 'qua', 'p2', 'c8b', 't-helo', 's-ingles')
  put(g, 'qua', 'p2', 'c9a', 't-diogo', 's-mat')
  put(g, 'qua', 'p2', 'c9b', 't-junior', 's-ema')
  put(g, 'qua', 'p2', 'c1a', 't-luana', 's-fisica')
  put(g, 'qua', 'p2', 'c2a', 't-kelly', 's-lidera')
  put(g, 'qua', 'p2', 'c3a', 't-camilla', 's-oemat')

  // 3º 09:00 - 09:50
  put(g, 'qua', 'p3', 'c6a', 't-camilla', 's-mat')
  put(g, 'qua', 'p3', 'c6b', 't-re', 's-tec')
  put(g, 'qua', 'p3', 'c7a', 't-junior', 's-educa')
  put(g, 'qua', 'p3', 'c8a', 't-marco', 's-ciencias')
  put(g, 'qua', 'p3', 'c8b', 't-cicero', 's-mat')
  put(g, 'qua', 'p3', 'c9a', 't-adailton', 's-hist')
  put(g, 'qua', 'p3', 'c9b', 't-maria', 's-lp')
  put(g, 'qua', 'p3', 'c1a', 't-flor', 's-port')
  put(g, 'qua', 'p3', 'c2a', 't-diogo', 's-mat')
  put(g, 'qua', 'p3', 'c3a', 't-kelly', 's-lp')

  // 4º 09:50 - 10:40
  put(g, 'qua', 'p4', 'c6a', 't-camilla', 's-mat')
  put(g, 'qua', 'p4', 'c6b', 't-re', 's-tec')
  put(g, 'qua', 'p4', 'c7a', 't-marco', 's-ciencias')
  put(g, 'qua', 'p4', 'c8a', 't-luana', 's-robotica')
  put(g, 'qua', 'p4', 'c8b', 't-cicero', 's-mat')
  put(g, 'qua', 'p4', 'c9a', 't-junior', 's-ema')
  put(g, 'qua', 'p4', 'c9b', 't-maria', 's-lp')
  put(g, 'qua', 'p4', 'c1a', 't-flor', 's-port')
  put(g, 'qua', 'p4', 'c2a', 't-diogo', 's-mat')
  put(g, 'qua', 'p4', 'c3a', 't-kelly', 's-lp')

  // 5º 10:40 - 11:30
  put(g, 'qua', 'p5', 'c6a', 't-helo', 's-ingles')
  put(g, 'qua', 'p5', 'c6b', 't-camilla', 's-mat')
  put(g, 'qua', 'p5', 'c7a', 't-adailton', 's-geo')
  put(g, 'qua', 'p5', 'c8a', 't-luana', 's-robotica')
  put(g, 'qua', 'p5', 'c8b', 't-marco', 's-ciencias')
  put(g, 'qua', 'p5', 'c9a', 't-re', 's-tec')
  put(g, 'qua', 'p5', 'c9b', 't-kellyc', 's-educa')
  put(g, 'qua', 'p5', 'c1a', 't-flor', 's-port')
  put(g, 'qua', 'p5', 'c2a', 't-cicero', 's-edfinan')
  put(g, 'qua', 'p5', 'c3a', 't-paulo', 's-filo')

  // Almoço A.F. / 6º E.M. (11:30 - 12:20)
  put(g, 'qua', 'lunch_af', 'c1a', 't-leo', 's-geo')
  put(g, 'qua', 'lunch_af', 'c2a', 't-luana', 's-fisica')
  put(g, 'qua', 'lunch_af', 'c3a', 't-flor', 's-atual')

  // 6º A.F. / Almoço E.M. (12:30 - 13:20)
  put(g, 'qua', 'p6', 'c6a', 't-helo', 's-ingles')
  put(g, 'qua', 'p6', 'c6b', 't-cicero', 's-oemat')
  put(g, 'qua', 'p6', 'c7a', 't-paulo', 's-hist')
  put(g, 'qua', 'p6', 'c8a', 't-camilla', 's-oemat')
  put(g, 'qua', 'p6', 'c8b', 't-marco', 's-ciencias')
  put(g, 'qua', 'p6', 'c9a', 't-re', 's-tec')
  put(g, 'qua', 'p6', 'c9b', 't-dulce', 's-arte')

  // 7º 13:20 - 14:10
  put(g, 'qua', 'p7', 'c6a', 't-adailton', 's-geo')
  put(g, 'qua', 'p7', 'c6b', 't-vera', 's-redacao')
  put(g, 'qua', 'p7', 'c7a', 't-paulo', 's-hist')
  put(g, 'qua', 'p7', 'c8a', 't-re', 's-tec')
  put(g, 'qua', 'p7', 'c8b', 't-diogo', 's-edfinan')
  put(g, 'qua', 'p7', 'c9a', 't-marco', 's-ciencias')
  put(g, 'qua', 'p7', 'c9b', 't-luana', 's-robotica')
  put(g, 'qua', 'p7', 'c1a', 't-kellyc', 's-educa')
  put(g, 'qua', 'p7', 'c2a', 't-camilla', 's-oemat')
  put(g, 'qua', 'p7', 'c3a', 't-leo', 's-socio')

  // 8º 14:10 - 15:00
  put(g, 'qua', 'p8', 'c6a', 't-junior', 's-educa')
  put(g, 'qua', 'p8', 'c6b', 't-vera', 's-redacao')
  put(g, 'qua', 'p8', 'c7a', 't-diogo', 's-edfinan')
  put(g, 'qua', 'p8', 'c8a', 't-re', 's-tec')
  put(g, 'qua', 'p8', 'c8b', 't-camilla', 's-oemat')
  put(g, 'qua', 'p8', 'c9a', 't-marco', 's-ciencias')
  put(g, 'qua', 'p8', 'c9b', 't-luana', 's-robotica')
  put(g, 'qua', 'p8', 'c1a', 't-cicero', 's-edfinan')
  put(g, 'qua', 'p8', 'c2a', 't-leo', 's-geo')
  put(g, 'qua', 'p8', 'c3a', 't-paulo', 's-hist')

  // 9º 15:00 - 15:50
  fillRowCollective(g, 'qua', 'p9', 'TUTORIA')

  // ==================== QUINTA-FEIRA ====================
  // Eletiva (1º e 2º), Tutoria (9º) + aulas do Prof. Marco do Modelo 2 para visualização imediata
  fillRowCollective(g, 'qui', 'p1', 'ELETIVA')
  fillRowCollective(g, 'qui', 'p2', 'ELETIVA')
  put(g, 'qui', 'p4', 'c8b', 't-marco', 's-praticas')
  put(g, 'qui', 'p5', 'c8a', 't-marco', 's-ciencias')
  put(g, 'qui', 'p6', 'c6a', 't-marco', 's-ciencias')
  fillRowCollective(g, 'qui', 'p9', 'TUTORIA')

  // ==================== SEXTA-FEIRA ====================
  // Tutoria (9º) + aulas do Prof. Marco do Modelo 2 para visualização imediata
  put(g, 'sex', 'p1', 'c8a', 't-marco', 's-ciencias')
  put(g, 'sex', 'p2', 'c9b', 't-marco', 's-ciencias')
  put(g, 'sex', 'p3', 'c9a', 't-marco', 's-ciencias')
  put(g, 'sex', 'p4', 'c6a', 't-marco', 's-ciencias')
  put(g, 'sex', 'p6', 'c8a', 't-marco', 's-praticas')
  put(g, 'sex', 'p7', 'c6b', 't-marco', 's-ciencias')
  put(g, 'sex', 'p8', 'c6b', 't-marco', 's-ciencias')
  fillRowCollective(g, 'sex', 'p9', 'TUTORIA')

  return g
}

export function createSeedState(): AppState {
  return {
    schoolName: 'E. E. Jardim Real II',
    classes: SEED_CLASSES,
    teachers: SEED_TEACHERS,
    subjects: SEED_SUBJECTS,
    links: SEED_LINKS,
    grid: buildSeedGrid(),
  }
}

export function createEmptyGridState(current: AppState): AppState {
  return {
    ...current,
    grid: {},
  }
}
