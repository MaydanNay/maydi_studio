import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'
import { ProjectsProvider } from './context/ProjectsContext.tsx'
import { setSsrPath } from './lib/nav.ts'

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
