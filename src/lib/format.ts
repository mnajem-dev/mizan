const whole = new Intl.NumberFormat('en-US')

/** 23541 -> "23,541" */
export function formatAmount(amount: number) {
  return whole.format(amount)
}

/** The name of a budget month. offset 0 is the first month: ("2026-10-01", 1) -> "November" */
export function monthName(startMonth: string, offset: number, options: Intl.DateTimeFormatOptions = { month: 'long' }) {
  const [year, month] = startMonth.split('-').map(Number)
  return new Date(year, month - 1 + offset, 1).toLocaleDateString('en-GB', options)
}

/** The words before the big number. A positive gap means short. */
export function gapLead(gap: number) {
  if (gap > 0) return 'You are short'
  return gap < 0 ? 'You have left' : 'You break even'
}

/** "2027-03-17" -> "17 March 2027" */
export function formatDate(date: string, month: 'long' | 'short' = 'long') {
  return new Date(`${date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month, year: 'numeric' })
}

/** Today as "2027-03-17", in the student's time zone, to compare with dates from the database. */
export function today() {
  return new Date().toLocaleDateString('en-CA')
}

const regions = new Intl.DisplayNames('en', { type: 'region' })

/** "MU" -> "Mauritius". EU marks programmes that run in several European countries. */
export function countryName(code: string) {
  return code === 'EU' ? 'Europe' : regions.of(code)!
}
