import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'
import { ProjectsProvider } from './context/ProjectsContext.tsx'
import { setSsrPath } from './lib/nav.ts'
import { setV2Page } from './v2/route.ts'
import { V2Landing } from './v2/V2Landing.tsx'
import { LegalPage } from './v2/LegalPage.tsx'
import { V2Page } from './v2/V2Page.tsx'
import { V2Partners } from './v2/V2Partners.tsx'
import { V2PartnerPages } from './v2/V2PartnerPages.tsx'
import { V2Whitepaper } from './v2/V2Whitepaper.tsx'
import { V2WhyItWorks } from './v2/V2WhyItWorks.tsx'
import { V2Manifesto } from './v2/V2Manifesto.tsx'

setV2Page('v2', V2Page)
setV2Page('legal', LegalPage)
setV2Page('landing', V2Landing)
setV2Page('partners', V2Partners)
setV2Page('partnerPages', V2PartnerPages)
setV2Page('whitepaper', V2Whitepaper)
setV2Page('why', V2WhyItWorks)
setV2Page('manifesto', V2Manifesto)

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
