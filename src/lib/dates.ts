const day = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

export function formatDay(iso: string): string {
  return day.format(new Date(iso))
}

export function formatTime(iso: string): string {
  return time.format(new Date(iso))
}

const short = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

export function formatShortDay(iso: string): string {
  return short.format(new Date(iso))
}

/** "today", "yesterday", "3 days ago". */
export function formatDaysAgo(days: number): string {
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  return `${days} days ago`
}
