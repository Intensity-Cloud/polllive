import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { ensureSeedData } from './lib/seed'

async function bootstrap() {
  // Make sure IndexedDB is open and demo data exists before any route
  // tries to read from it — avoids a first-load race on a fresh browser.
  await ensureSeedData().catch(() => {});

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
}

bootstrap()
