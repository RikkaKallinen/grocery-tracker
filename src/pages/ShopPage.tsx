import { Flag, Plus, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { EndTripDialog } from '../components/shop/EndTripDialog'
import { CategorySection } from '../components/list/CategorySection'
import { PriceDialog, type PriceResult } from '../components/shop/PriceDialog'
import { ShopItemRow } from '../components/shop/ShopItemRow'
import { StartTripDialog } from '../components/shop/StartTripDialog'
import { TotalsHeader } from '../components/shop/TotalsHeader'
import { UndoBar } from '../components/shop/UndoBar'
import { ChipGroup } from '../components/ui/ChipGroup'
import { EmptyState } from '../components/ui/EmptyState'
import { computeTotals } from '../lib/budget'
import { groupByCategory } from '../lib/categories'
import { navigate } from '../router'
import { makeItem } from '../state/reducer'
import { useApp } from '../state/context'
import { budgetRules, lastPriceFor, layoutFor, storeById } from '../state/selectors'
import type { ListItem } from '../types'

/** Which price prompt is open, if any. */
type Prompt = { mode: 'check' | 'edit'; itemId: string } | { mode: 'offList'; item: ListItem } | null

const VIEW_MODES = [
  { value: 'shop', label: 'Shop' },
  { value: 'arrange', label: 'Arrange' },
] as const

export function ShopPage() {
  const { state, dispatch } = useApp()
  const [prompt, setPrompt] = useState<Prompt>(null)
  const [starting, setStarting] = useState(false)
  const [ending, setEnding] = useState(false)
  const [view, setView] = useState<'shop' | 'arrange'>('shop')
  const trip = state.activeTrip

  if (!trip) {
    return (
      <>
        <header className="page-header">
          <p className="label">In the store</p>
          <h1>Shop</h1>
        </header>
        <EmptyState icon={ShoppingCart} title="No trip in progress">
          <p>Start a trip to track spending against a budget as you check items off.</p>
          <button type="button" className="button-primary" onClick={() => setStarting(true)}>
            Start shopping
          </button>
        </EmptyState>
        {starting && <StartTripDialog onClose={() => setStarting(false)} />}
      </>
    )
  }

  const store = storeById(state, trip.storeId)
  const groups = groupByCategory(state.list.filter((item) => !item.purchase), layoutFor(state, trip.storeId))
  const visible = groups.map((group) => group.category)
  const arranging = view === 'arrange'
  const rules = budgetRules(state, trip.budgetCents)
  const totals = computeTotals(state.list, rules)
  const toGet = state.list.filter((item) => !item.purchase)
  const inCart = state.list.filter((item) => item.purchase)
  const undoItem = trip.undo && state.list.find((item) => item.id === trip.undo?.itemId)

  const promptItem = prompt && prompt.mode !== 'offList' ? state.list.find((item) => item.id === prompt.itemId) : null

  function confirm(result: PriceResult) {
    if (!prompt) return
    const purchase = { unitPriceCents: result.unitPriceCents, quantity: result.quantity }
    if (prompt.mode === 'offList') {
      dispatch({ type: 'addOffList', item: { ...prompt.item, name: result.name, quantity: result.quantity, taxable: result.taxable, purchase } })
    } else {
      if (result.taxable !== promptItem?.taxable && promptItem) {
        dispatch({ type: 'updateItem', id: promptItem.id, draft: { ...promptItem, taxable: result.taxable } })
      }
      dispatch({ type: prompt.mode === 'check' ? 'checkOff' : 'updatePurchase', id: prompt.itemId, purchase })
    }
    setPrompt(null)
  }

  return (
    <>
      <header className="page-header">
        <p className="label">{store ? `At ${store.name}` : 'In the store'}</p>
        <h1>Shopping</h1>
      </header>

      <TotalsHeader totals={totals} />

      <section aria-labelledby="to-get">
        <div className="section-bar">
          <h2 id="to-get">To get · {toGet.length}</h2>
          {groups.length > 1 && <ChipGroup label="View" options={VIEW_MODES} value={view} onChange={setView} variant="segmented" />}
        </div>
        {arranging && (
          <p className="field-hint arrange-hint">
            Move sections into the order you walk {store ? store.name : 'the store'}. It's saved for next time.
          </p>
        )}
        {toGet.length === 0 ? (
          <p className="muted all-done">{inCart.length > 0 ? 'Everything on your list is in the cart.' : 'Your list is empty.'}</p>
        ) : (
          <div className="category-stack">
            {groups.map((group, index) => (
              <CategorySection
                key={group.category}
                category={group.category}
                count={group.items.length}
                variant="cards"
                move={
                  arranging
                    ? {
                        onMove: (offset) =>
                          dispatch({ type: 'moveCategory', storeId: trip.storeId, category: group.category, offset, visible }),
                        isFirst: index === 0,
                        isLast: index === groups.length - 1,
                      }
                    : undefined
                }
              >
                {group.items.map((item) => (
                  <ShopItemRow key={item.id} item={item} onTap={() => setPrompt({ mode: 'check', itemId: item.id })} />
                ))}
              </CategorySection>
            ))}
          </div>
        )}
        <button
          type="button"
          className="button-special button-wide add-off-list"
          onClick={() => setPrompt({ mode: 'offList', item: makeItem({ name: '', quantity: 1, estimateCents: null, taxable: false, category: 'other' }, true) })}
        >
          <Plus size={18} aria-hidden="true" /> Add item not on list
        </button>
      </section>

      {inCart.length > 0 && (
        <section aria-labelledby="in-cart">
          <div className="section-bar">
            <h2 id="in-cart">In cart · {inCart.length}</h2>
          </div>
          <ul className="item-list">
            {inCart.map((item) => (
              <ShopItemRow key={item.id} item={item} onTap={() => setPrompt({ mode: 'edit', itemId: item.id })} />
            ))}
          </ul>
        </section>
      )}

      <button type="button" className="button-ghost button-wide" onClick={() => setEnding(true)}>
        <Flag size={18} aria-hidden="true" /> End trip
      </button>

      {ending && (
        <EndTripDialog
          totals={totals}
          onClose={() => setEnding(false)}
          onDiscard={() => {
            dispatch({ type: 'discardTrip' })
            navigate('/')
          }}
          onEnd={() => {
            const saved = totals.checkedCount > 0
            dispatch({ type: 'endTrip', endedAt: new Date().toISOString() })
            navigate(saved ? `/history/${trip.id}` : '/')
          }}
        />
      )}

      {undoItem && <UndoBar itemName={undoItem.name} onUndo={() => dispatch({ type: 'undo' })} />}

      {prompt?.mode === 'offList' && (
        <PriceDialog
          mode="offList"
          item={prompt.item}
          initialPriceCents={null}
          storeId={trip.storeId}
          list={state.list}
          rules={rules}
          onConfirm={confirm}
          onClose={() => setPrompt(null)}
        />
      )}

      {promptItem && prompt && prompt.mode !== 'offList' && (
        <PriceDialog
          key={promptItem.id}
          mode={prompt.mode}
          item={promptItem}
          initialPriceCents={
            promptItem.purchase?.unitPriceCents ?? lastPriceFor(state, promptItem.name, trip.storeId) ?? promptItem.estimateCents
          }
          storeId={trip.storeId}
          list={state.list}
          rules={rules}
          onConfirm={confirm}
          onUncheck={() => {
            dispatch({ type: 'uncheck', id: promptItem.id })
            setPrompt(null)
          }}
          onClose={() => setPrompt(null)}
        />
      )}
    </>
  )
}
