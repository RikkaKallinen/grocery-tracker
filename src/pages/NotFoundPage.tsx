import { SearchX } from 'lucide-react'
import { Link } from '../components/Link'
import { EmptyState } from '../components/ui/EmptyState'

export function NotFoundPage() {
  return (
    <EmptyState icon={SearchX} title="Page not found">
      <Link to="/">Back to your list</Link>
    </EmptyState>
  )
}
