import { Construction } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <>
      <header className="page-header">
        <h1>{title}</h1>
      </header>
      <EmptyState icon={Construction} title="Coming soon" />
    </>
  )
}
