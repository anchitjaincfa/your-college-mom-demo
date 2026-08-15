import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DEMO_DISCLOSURE } from './demo'
import './styles.css'

function App() {
  return (
    <main className="shell">
      <p className="eyebrow">Private concept demo</p>
      <h1>Your College Mom</h1>
      <p className="lede">A disclosure-minimizing campus support concept is being designed here.</p>
      <p className="notice">{DEMO_DISCLOSURE}</p>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
)
