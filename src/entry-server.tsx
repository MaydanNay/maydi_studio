import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'
import { ProjectsProvider } from './context/ProjectsContext.tsx'
import { setSsrPath } from './lib/nav.ts'
import { setV2Page } from './v2/route.ts'
import { V2Landing } from './v2/V2Landing.tsx'
import { LegalPage } from './v2/LegalPage.tsx'
import { V2Page } from './v2/V2Page.tsx'

setV2Page('v2', V2Page)
setV2Page('legal', LegalPage)
setV2Page('landing', V2Landing)

/** Рендерит приложение в статический HTML для заданного публичного маршрута. */
export function renderRoute(path: string): string {
  setSsrPath(path)
  return renderToString(
    <StrictMode>
      <ProjectsProvider>
        <App />
      </ProjectsProvider>
    </StrictMode>,
  )
}
