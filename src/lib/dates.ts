const day = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

export function formatDay(iso: string): string {
  return day.format(new Date(iso))
}

export function formatTime(iso: string): string {
  return time.format(new Date(iso))
}
