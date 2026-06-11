import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initKeycloak } from './auth/keycloak'
import { applyStoredTheme } from './components/ThemeToggle'

// Tema tercihini render'dan ONCE uygula; aksi halde dark moddaki kullanici
// her acilista bir an beyaz ekran (flash) gorur.
applyStoredTheme()

// Once Keycloak'a sor: kullanici giris yapmis mi? Yapmamissa login sayfasina
// yonlendirilir; geri dondugunde token elimizde olur ve uygulama render edilir.
initKeycloak()
  .then((authenticated) => {
    if (!authenticated) return
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
  .catch((err) => {
    document.getElementById('root')!.innerHTML =
      '<p style="font-family:sans-serif;padding:2rem">Could not reach Keycloak. Make sure the infrastructure is running (docker compose up).</p>'
    console.error('Keycloak init error', err)
  })
