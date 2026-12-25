import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ProjectsProvider } from './context/ProjectsContext.tsx'
import { getPath } from './lib/nav.ts'
import { isV2Path, preloadV2Page } from './v2/route.ts'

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

if (isV2Path(getPath())) void preloadV2Page(getPath()).then(mount)
else mount()
