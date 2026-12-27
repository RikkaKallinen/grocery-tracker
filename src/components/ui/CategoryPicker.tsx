import { ChevronDown } from 'lucide-react'
import { CATEGORIES, categoryLabel, type Category } from '../../lib/categories'
import { CATEGORY_ICONS } from '../categoryIcons'

interface CategoryPickerProps {
  id: string
  value: Category
  /** The app picked this one (shows an "auto" hint). */
  auto: boolean
  onChange: (category: Category) => void
}

/**
 * Looks like a pill, but an invisible native <select> sits on top, so phones
 * open their own picker (the wheel on iOS) and keyboards work as usual.
 */
export function CategoryPicker({ id, value, auto, onChange }: CategoryPickerProps) {
  const Icon = CATEGORY_ICONS[value]

  return (
    <div className="category-pill">
      <Icon size={16} aria-hidden="true" />
      <span className="category-pill-label">{categoryLabel(value)}</span>
      {auto && <span className="category-pill-auto">auto</span>}
      <ChevronDown size={14} aria-hidden="true" />
      <select
        id={id}
        className="category-pill-select"
        value={value}
        aria-label={`Category: ${categoryLabel(value)}${auto ? ' (guessed)' : ''}`}
        onChange={(event) => onChange(event.target.value as Category)}
      >
        {CATEGORIES.map((category) => (
          <option key={category.id} value={category.id}>
            {category.label}
          </option>
        ))}
      </select>
    </div>
  )
}
