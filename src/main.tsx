import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ProjectsProvider } from './context/ProjectsContext.tsx'
import { getPath } from './lib/nav.ts'
import { preloadV2Page } from './v2/route.ts'

const rootEl = document.getElementById('root')!
const tree = (
  <StrictMode>
    <ProjectsProvider>
      <App />
    </ProjectsProvider>
  </StrictMode>
)

function mount() {
  if (rootEl.hasChildNodes()) {
    hydrateRoot(rootEl, tree)
  } else {
    createRoot(rootEl).render(tree)
  }
}

if (getPath() === '/v2') void preloadV2Page().then(mount)
else mount()
