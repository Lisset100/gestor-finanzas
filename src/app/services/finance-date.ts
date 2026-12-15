export type FrecuenciaMovimiento = 'unica' | 'diaria' | 'semanal' | 'quincenal' | 'mensual'

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

export function toLocalDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function fromLocalDateString(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function firstDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function formatMonthAndYear(date: Date): string {
  const month = MESES[date.getMonth()]
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`
}

export function formatDayAndDate(date: Date): string {
  const month = MESES[date.getMonth()]
  return `${date.getDate()}/${month}/${date.getFullYear()}`
}

export function formatLocalMonth(value: string): string {
  return formatMonthAndYear(fromLocalDateString(value))
}

export function formatLocalDate(value: string): string {
  const date = fromLocalDateString(value)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getFullYear()}`
}

export function formatFrequency(frecuencia: FrecuenciaMovimiento): string {
  switch (frecuencia) {
    case 'diaria':
      return 'Diario'
    case 'semanal':
      return 'Semanal'
    case 'quincenal':
      return 'Quincenal'
    case 'mensual':
      return 'Mensual'
    default:
      return 'Una vez'
  }
}

export function monthlyOccurrences(
  date: string,
  frecuencia: FrecuenciaMovimiento,
  year: number,
  month: number,
): number {
  const [dateYear, dateMonth, startDayOfMonth] = date.split('-').map(Number)
  const entryMonth = dateYear * 12 + dateMonth - 1
  const selectedMonth = year * 12 + month - 1

  if (selectedMonth < entryMonth) {
    return 0
  }

  if (frecuencia === 'unica') {
    return selectedMonth === entryMonth ? 1 : 0
  }

  if (frecuencia === 'mensual') {
    return 1
  }

  if (frecuencia === 'quincenal') {
    const diasDelMes = new Date(year, month, 0).getDate()
    return [15, diasDelMes].filter(day => (
      selectedMonth !== entryMonth || day >= startDayOfMonth
    )).length
  }

  if (frecuencia === 'semanal') {
    const startTimestamp = Date.UTC(dateYear, dateMonth - 1, startDayOfMonth)
    const daysInMonth = new Date(year, month, 0).getDate()
    let occurrences = 0

    for (let day = 1; day <= daysInMonth; day++) {
      const occurrenceTimestamp = Date.UTC(year, month - 1, day)
      const daysSinceStart = (occurrenceTimestamp - startTimestamp) / 86400000
      if (daysSinceStart >= 0 && daysSinceStart % 7 === 0) {
        occurrences += 1
      }
    }

    return occurrences
  }

  const startDay = selectedMonth === entryMonth ? startDayOfMonth : 1
  const daysInMonth = new Date(year, month, 0).getDate()
  return Math.max(daysInMonth - startDay + 1, 0)
}

export function occursOnDate(
  date: string,
  frecuencia: FrecuenciaMovimiento,
  selectedDate: Date,
  diaMensual?: number,
): boolean {
  const startDate = fromLocalDateString(date)
  const selectedDateValue = toLocalDateString(selectedDate)
  const startDateValue = toLocalDateString(startDate)

  if (selectedDateValue < startDateValue) {
    return false
  }

  if (frecuencia === 'unica') {
    return selectedDateValue === startDateValue
  }

  if (frecuencia === 'diaria') {
    return true
  }

  if (frecuencia === 'semanal') {
    const startTimestamp = Date.UTC(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate(),
    )
    const selectedTimestamp = Date.UTC(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
    )
    return (selectedTimestamp - startTimestamp) / 86400000 % 7 === 0
  }

  if (frecuencia === 'quincenal') {
    const ultimoDiaDelMes = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      0,
    ).getDate()
    return selectedDate.getDate() === 15 || selectedDate.getDate() === ultimoDiaDelMes
  }

  const startMonth = startDate.getFullYear() * 12 + startDate.getMonth()
  const selectedMonth = selectedDate.getFullYear() * 12 + selectedDate.getMonth()
  const occurrenceDay = diaMensual ?? startDate.getDate()
  const dayInSelectedMonth = Math.min(
    occurrenceDay,
    new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0).getDate(),
  )

  if (selectedMonth === startMonth && occurrenceDay < startDate.getDate()) {
    return false
  }

  return selectedDate.getDate() === dayInSelectedMonth
}
