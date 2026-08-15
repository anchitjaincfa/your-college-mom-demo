import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { OperationalWorkbench } from './ui/OperationalWorkbench'
import './styles.css'

document.title = '[DEMO] Harbor & Hall - concept walkthrough'

createRoot(document.getElementById('root')!).render(
  <StrictMode><OperationalWorkbench /></StrictMode>,
)
