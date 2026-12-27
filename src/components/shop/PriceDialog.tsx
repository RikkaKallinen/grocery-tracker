import { useId, useState, type FormEvent } from 'react'
import { checkOverBudget, type BudgetRules } from '../../lib/budget'
import { formatCents, type Cents } from '../../lib/money'
import type { ListItem } from '../../types'
import { CentsInput } from '../ui/CentsInput'
import { Dialog } from '../ui/Dialog'
import { NameInput } from '../ui/NameInput'
import { QuantityStepper } from '../ui/QuantityStepper'

export interface PriceResult {
  name: string
  quantity: number
  unitPriceCents: Cents
  taxable: boolean
}

interface PriceDialogProps {
  /** check: tick off a list item · edit: change a checked item · offList: add something new */
  mode: 'check' | 'edit' | 'offList'
  /** The list item, or a fresh blank item for an off-list add. */
  item: ListItem
  initialPriceCents: Cents | null
  list: ListItem[]
  rules: BudgetRules
  onConfirm: (result: PriceResult) => void
  onUncheck?: () => void
  onClose: () => void
}

const TITLES = { check: 'Check off', edit: 'Edit price', offList: 'Add item not on list' } as const

export function PriceDialog(props: PriceDialogProps) {
  const { mode, item, initialPriceCents, list, rules, onConfirm, onUncheck, onClose } = props
  const id = useId()
  const [name, setName] = useState(item.name)
  const [quantity, setQuantity] = useState(item.purchase?.quantity ?? item.quantity)
  const [price, setPrice] = useState<Cents | null>(initialPriceCents)
  const [taxable, setTaxable] = useState(item.taxable)
  // Set when the user confirms an item that would take the trip over budget.
  const [askingCover, setAskingCover] = useState(false)

  const canConfirm = price !== null && name.trim() !== ''
  const lineTotal = (price ?? 0) * quantity
  const check =
    price === null ? null : checkOverBudget(list, { ...item, quantity, taxable, purchase: { unitPriceCents: price, quantity } }, rules)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (price === null || !canConfirm) return
    if (check?.kind === 'pushes-over' && !askingCover) {
      // Not a block: a pause to check the bank before going over.
      setAskingCover(true)
      return
    }
    onConfirm({ name: name.trim(), quantity, unitPriceCents: price, taxable })
  }

  const confirmLabel = mode === 'edit' ? 'Save' : `Add ${formatCents(lineTotal)}`

  if (askingCover && check?.kind === 'pushes-over') {
    return (
      <Dialog title="This goes over budget" onClose={onClose}>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <p className="notice notice-over">
            {name.trim()} puts this trip {formatCents(check.overByCents)} over budget.
          </p>
          <p>
            Do you have {formatCents(check.overByCents)} in another pocket to cover it without short-changing the rest
            of your budget?
          </p>
          <div className="dialog-actions">
            <button type="button" className="button-ghost" onClick={() => setAskingCover(false)}>
              Back
            </button>
            <span className="spacer" />
            <button type="button" className="button-ghost" onClick={onClose}>
              {mode === 'edit' ? 'Cancel' : 'Put it back'}
            </button>
            <button type="submit" className="button-primary button-confirm" autoFocus>
              {mode === 'edit' ? 'Yes, save' : 'Yes, add it'}
            </button>
          </div>
        </form>
      </Dialog>
    )
  }

  return (
    <Dialog title={mode === 'offList' ? TITLES.offList : `${TITLES[mode]}: ${item.name}`} onClose={onClose}>
      <form className="dialog-form" onSubmit={handleSubmit}>
        {mode === 'offList' && (
          <div className="field">
            <label htmlFor={`${id}-name`}>Item</label>
            <NameInput
              id={`${id}-name`}
              value={name}
              onChange={setName}
              onPick={(known) => {
                // Picking something bought before fills in what was paid last time.
                setName(known.name)
                setPrice(known.lastPriceCents)
                setTaxable(known.taxable)
              }}
              autoFocus
              placeholder="What did you grab?"
            />
          </div>
        )}

        <div className="field">
          <label htmlFor={`${id}-price`}>Price each</label>
          <CentsInput
            id={`${id}-price`}
            value={price}
            onChange={setPrice}
            allowEmpty
            large
            autoFocus={mode !== 'offList'}
            placeholder="$0.00"
            aria-describedby={`${id}-budget`}
          />
          {initialPriceCents !== null && mode === 'check' && (
            <span className="field-hint">Last price you paid. Tap Add if it hasn't changed.</span>
          )}
        </div>

        <div className="price-row">
          <div className="field">
            <label htmlFor={`${id}-qty`}>Qty</label>
            <QuantityStepper id={`${id}-qty`} value={quantity} onChange={setQuantity} />
          </div>
          {rules.tax.enabled && (
            <label className="check-row">
              <input type="checkbox" checked={taxable} onChange={(event) => setTaxable(event.target.checked)} />
              Taxable
            </label>
          )}
        </div>

        <BudgetCheck id={`${id}-budget`} check={check} />

        <div className="dialog-actions">
          {mode === 'edit' && onUncheck && (
            <button type="button" className="button-ghost button-danger" onClick={onUncheck}>
              {item.offList ? 'Remove' : 'Uncheck'}
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="button-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button-primary button-confirm" disabled={!canConfirm}>
            {confirmLabel}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

function BudgetCheck({ id, check }: { id: string; check: ReturnType<typeof checkOverBudget> | null }) {
  if (!check) return <p id={id} className="notice">Enter the price to see how it affects your budget.</p>
  switch (check.kind) {
    case 'fits':
      return (
        <p id={id} className="notice notice-ok">
          Leaves {formatCents(check.remainingAfterCents)} in your budget.
        </p>
      )
    case 'pushes-over':
      return (
        <p id={id} className="notice notice-over" role="alert">
          This puts you {formatCents(check.overByCents)} over budget.
        </p>
      )
    case 'already-over':
      return (
        <p id={id} className="notice notice-over">
          You're already over. This makes it {formatCents(check.overByCents)} over.
        </p>
      )
  }
}
