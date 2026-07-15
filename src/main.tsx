import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { loadRuntimeConfig } from './lib/praxsuite'

// Resolve this app's runtime config (workspace, gateway key, table ids) before the first
// render, so a single generic build connects to whatever workspace it was deployed for.
// Falls back to build-time env / demo data if unavailable (e.g. local dev).
loadRuntimeConfig().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
