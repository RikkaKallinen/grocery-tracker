import { formatCents } from './lib/money'

function App() {
  return (
    <main className="hello">
      <div className="logo-mark" aria-hidden="true" />
      <p className="label">Grocery Tracker</p>
      <h1>Hello, world</h1>
      <p className="muted">
        Phase 1 scaffold is live. Default budget: <span className="big-number">{formatCents(10000)}</span>
      </p>
    </main>
  )
}

export default App
