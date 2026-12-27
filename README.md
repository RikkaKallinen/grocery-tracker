# Grocery Tracker

A mobile-first grocery list with live budget tracking while you shop. See [SPEC.md](SPEC.md) for the full plan.

Live: https://grocery-tracker-slnl.onrender.com

Built with Vite, React and TypeScript. Data lives in `localStorage`; there is no backend.

## Run locally

Requires Node 20 or newer.

```sh
npm install
npm run dev        # dev server at http://localhost:5173
npm test           # Vitest in watch mode
npm run test:run   # Vitest, single run
npm run lint       # oxlint
npm run build      # type-check and build to dist/
npm run preview    # serve the built dist/ locally
```

## Project layout

```
src/
  components/   UI components
  lib/          pure logic (money, budget math), tested with Vitest
  storage.ts    the only module that reads or writes localStorage
  App.tsx
  main.tsx
render.yaml     Render Static Site blueprint
```

Money is stored and calculated in integer cents and formatted only for display.

## Deploy (Render)

The site is a Render Static Site defined in [render.yaml](render.yaml):

- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Rewrite `/*` → `/index.html` so client-side routes load the app

To set it up the first time: in the Render dashboard choose **New → Blueprint**, connect this GitHub repo, and apply. After that, every push to `main` redeploys.
