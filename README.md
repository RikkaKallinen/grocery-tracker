# Grocery Tracker

A mobile-first grocery list with live budget tracking while you shop. See [SPEC.md](SPEC.md) for the full plan.

Live: https://grocery-tracker-slnl.onrender.com

Built with Vite, React 19 and TypeScript. Data lives in `localStorage`; there is no backend.

## Features

- **List:** add, edit, delete and reorder items with a quantity and an optional estimated price. Names autocomplete from past trips and prefill the last price paid.
- **Categories:** each item is sorted into a category (Produce, Dairy & Eggs, Frozen, Canned & Jarred and so on) from its name as you type.
  - Tap the category pill to change it. The app remembers your choice for that name next time.
  - Tap **Store path** to plan your route through the store: a numbered path from the entrance to the checkout, one stop per section, showing what's on your list at each stop. Move stops into the order you walk the store so you don't backtrack; the list and shopping mode follow it.
- **Stores:** starting a trip asks which store you're at, with your saved stores preselected from last time, or add a new one. Each store keeps its own aisle order; plan its path from the List tab (pick the store at the top) or from the Shop tab while you're there. History shows the store for each trip.
- **Quick add:** type several items at once ("milk, eggs x2, 3 avocados"); each gets its last price filled in.
- **Budget check:** the list summary shows how much of your usual budget the list will use, with yellow/red once it's close or over.
- **Notes:** an optional note per item (brand, size), shown on the list and in shopping mode. Deleting an item can be undone for a few seconds.
- **Home tab** (plan before the list, waste less):
  - **Kitchen:** food bought on a trip lands here when you end it (household and personal items don't). It's sorted by what to use first, with *Use soon* and *Check it* flags from a rough shelf life per section. Tap ✓ when you use one or 🗑 when you toss one; using the last one offers to put it back on the list. Typing an item on the List tab tells you if you already have some at home.
  - **Waste tally:** this month's used vs tossed, what the tossed food cost, and a comparison with last month.
  - **Rooms:** checklists for the fridge, pantry, kitchen, bathroom and cleaning cupboard. Tap *Need it* to add to the list; edit each room's items.
  - **Refills:** anything bought on two or more trips is a regular. The app learns the usual gap between buys and suggests it when it's due, unless it's on the list, still at home, or snoozed with *Not now*.
  - No recipes yet: everything stays on the phone, so recipe matching would need either saved recipes or an online service.
- **Price history:** as you add an item you've bought before, its estimate fills in with the last price you paid, preferring the store your list is sorted for. You also see the average and the range over past trips. In the store, the price prompt is prefilled the same way, so you still confirm the shelf price, and it shows how today's price compares with last time.
- **Start a trip:** the budget is prefilled with the last one used (default $100). The dialog shows the projected total and warns if the list is already over budget.
- **Shopping mode:**
  - Tap an item to check it off. A large cash-register price input opens with the last price paid filled in.
  - Before you confirm, it shows whether the item would take you over budget.
  - If it would, it asks whether another bank pocket can cover the difference. It never blocks you.
  - A sticky bar shows spent, remaining, budget and projected. It turns yellow at $20 or less left and red once you're over.
  - Add off-list items, edit or uncheck items in the cart, and undo the last check-off.
- **End trip:** a summary of spent vs budget, item count and off-list items with their total. The trip is saved to history. Unchecked items stay on the list.
- **History:** past trips with their totals; tap one to see its items.
- **Settings:**
  - Default budget and warning threshold.
  - Optional sales tax: off by default, with your own rate and per-item taxable flags.
  - Theme: system, dark or light.
  - Accent colour.
- **Installable and offline:** a PWA you can add to your home screen. It works with no signal in the store.

## Run locally

Requires Node 20 or newer.

```sh
npm install
npm run dev        # dev server at http://localhost:5173
npm test           # Vitest in watch mode
npm run test:run   # Vitest, single run
npm run lint       # oxlint
npm run build      # type-check and build to dist/ (includes the service worker)
npm run preview    # serve the built dist/ locally; use this to test offline/PWA
```

## Project layout

```
src/
  lib/          pure logic, tested with Vitest
    budget.ts     totals, remaining, projected, colour state, over-budget check
    categories.ts category list, guessing from names, grouping, aisle order
    priceStats.ts last / average / low / high price per item, per store
    money.ts      integer-cents helpers and formatting
    suggest.ts    autocomplete ranking
  state/
    reducer.ts    every change to app data, as pure actions (tested)
    context.ts    useApp() hook
    selectors.ts  derived values (budget rules, last price)
  storage.ts    the only module that reads or writes localStorage (versioned)
  router.ts     tiny History API router
  components/   UI, grouped by screen (list, shop, history, settings, ui)
  pages/        one component per route
  styles/       tokens (colours, themes), base, layout, components
scripts/generate-icons.py   draws the PWA icons (stdlib Python)
render.yaml                 Render Static Site blueprint
```

Money is stored and calculated in integer cents and formatted only for display.

## Decisions not covered by the spec

- **Category guessing:** a keyword list, with no network or AI. Longer phrases win ("orange chicken" is Frozen), and otherwise the last word wins ("banana bread" is Bakery). Corrections are saved per item name.
- **Store layouts:** each store has its own aisle order. A new store starts from the default order. The List screen follows the store you shopped at last. Manage stores in Settings.
- **Price stats** are worked out from trip history rather than stored separately, so they can never disagree with it.
- **Reorder:** up/down buttons on each stop of the store path, not drag-and-drop. They're reliable one-handed, accessible by keyboard, and need no library. Items within a section keep the order you added them.
- **Price entry:** a cash-register input, so typing 3-4-9 gives $3.49. Focusing the field selects it, so typing replaces a prefilled price.
- **Off-list items:** unchecking one removes it, since it was never on the list. Undo after adding one also removes it.
- **Empty trips:** ending a trip with nothing checked off closes it without saving to history. **Discard** throws a trip away without saving, after a confirmation.
- **Tax:** rounded once on the taxable subtotal, not per item.
- **Colours:** dark is the default, with an optional light theme for reading outdoors. Yellow and red are used only for budget status; everything else uses the one accent.

## Deploy (Render)

The site is a Render Static Site defined in [render.yaml](render.yaml):

- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Rewrite `/*` → `/index.html` so client-side routes load the app

Every push to `main` redeploys. To set it up from scratch: in Render choose **New → Blueprint**, connect this repo, and apply.

## Install on your phone

Open the live URL in Safari (iPhone) or Chrome (Android):
- **iPhone:** tap Share, then **Add to Home Screen**.
- **Android:** open the menu and choose **Install app**.

Once it has loaded once, it works offline.

---

© 2026 Rikka Kallinen. All rights reserved. This code is shared so people can see my work.
Please don't copy, reuse or publish it without asking. See [LICENSE](LICENSE).
