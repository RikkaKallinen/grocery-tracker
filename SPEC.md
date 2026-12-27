# Grocery List + Budget Tracker — Project Spec

Read this whole file before writing any code. Build in the phases below, and stop after each phase so I can review and test before moving on.

## What this is

A mobile-first web app that combines my grocery list with live budget tracking while I shop. I use it on my phone in the store (mostly Trader Joe's), one-handed. The goal is to stay within a set budget per trip without doing math in my head, and to notice when I'm adding things that weren't on my list.

## Core flow

1. **Build the list (before the trip)**
   - Add items: name (required), quantity (default 1), estimated price (optional).
   - Edit, delete, and reorder items.
   - The list persists between visits, so I can add items during the week.
   - Autocomplete item names from past trips, and prefill the estimated price with the last price I paid.

2. **Start a trip**
   - Tapping "Start shopping" asks for this trip's budget, prefilled with the last budget I used (default $100).
   - Show a projected total from the estimated prices of all list items, and warn me before I start if the projection is already over budget.

3. **Shopping mode**
   - Checking off an item opens a quick price prompt with a large numeric keypad input. Quantity is editable and prefilled from the list. Price defaults to the last price paid for that item, so I can confirm with one tap if it's unchanged.
   - A sticky header always shows: spent, remaining, and budget.
   - Color states: normal → yellow when $20 or less remains → red when over budget.
   - Before I confirm the price prompt, show whether that item would push me over budget.
   - Show "projected": spent so far plus the estimates for unchecked items.
   - "Add item not on list" button. These items are tagged **off-list** and shown with a distinct badge.
   - I can tap a checked item to edit its price or uncheck it, and there's an undo for the last check-off.

4. **End trip**
   - Summary: total spent, budget, how far under or over, number of items, and off-list items with their total cost.
   - Save the trip to history.
   - Unchecked items stay on the list for next time. Checked items are cleared from the list but remembered for autocomplete and last price.

5. **History (simple)**
   - A list of past trips with date, budget, spent, and off-list total.
   - Tapping a trip shows its items.

## Settings
- Default budget.
- Yellow warning threshold (default $20).
- Optional tax: off by default. In Minnesota most groceries aren't taxed. If it's turned on, I enter the rate myself, and individual items can be marked taxable. Don't hardcode a rate.

## Technical decisions
- **Stack:** Vite + React + TypeScript.
- **Styling:** plain CSS or CSS modules (no heavy UI library). Mobile-first, large tap targets (44px minimum), readable outdoors, light and dark mode.
- **Data:** `localStorage` only for now, with no backend or accounts. Keep all storage access in one module (`src/storage.ts`) so a backend can replace it later. Version the stored data shape.
- **Money:** store and calculate in integer cents. Format only for display.
- **Tests:** Vitest for the money/budget logic (totals, remaining, projected, color state, over-budget check). Keep that logic in pure functions separate from components.
- **PWA (Phase 5):** installable to my home screen and works offline in the store.

## Deployment — Render
- Deploy as a **Render Static Site**.
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Add a rewrite rule `/*` → `/index.html` if client-side routing is used.
- Include a `render.yaml` so the setup is in the repo.
- Get a bare "hello world" deployed to Render in Phase 1, before building features.

## Phases
1. **Scaffold + deploy:** Vite/React/TS project, folder structure, Vitest set up, `render.yaml`, README with run/deploy steps. Push to GitHub and confirm the deploy works.
2. **List:** add, edit, delete, and reorder items; persistence in localStorage.
3. **Shopping mode:** budget prompt, price prompt on check-off, sticky totals, color states, off-list items, undo. Tests for the budget logic.
4. **End trip + history:** summary screen, saved trips, carry-over of unchecked items, autocomplete and last-price memory.
5. **Polish:** settings, optional tax, PWA/offline, accessibility pass, empty states.

## How I want you to work
- I'm a frontend-focused developer and this is also practice and a portfolio piece. After each change, briefly explain what you did and why. Point out any React or TypeScript pattern I might not know.
- Keep components small and readable. Don't add dependencies without telling me why.
- Commit at the end of each phase with a clear message.
- Ask me before making a decision this spec doesn't cover.
