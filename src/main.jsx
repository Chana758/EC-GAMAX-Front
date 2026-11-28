import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
  import './index.css'
import App from './App.jsx'
import { startTranslation } from './i18n'

// Khmer chosen: translate the shop's text as it appears
startTranslation()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
