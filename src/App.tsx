import { lazy, Suspense, useState, useCallback, useEffect } from 'react'
import { PageLoader } from './components/PageLoader'
import { SiteCursor } from './components/SiteCursor'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Problem } from './components/Problem'
import { Solution } from './components/Solution'
import { Founders } from './components/Founders'
import { Cases } from './components/Cases'
import { ProjectsIndex } from './components/ProjectsIndex'
import { ProjectPage } from './components/ProjectPage'
import { AiRoaster } from './components/AiRoaster'
import { Faq } from './components/Faq'
import { FooterCta } from './components/FooterCta'
import { LeadModal } from './components/LeadModal'
import type { LeadContext } from './lib/leads'
import { navigate, usePath } from './lib/nav'
import { useProjects } from './context/ProjectsContext'
import { SiteGrain } from './components/SiteGrain'

const AdminPanel = lazy(() =>
  import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel })),
)

export default function App() {
  const path = usePath()
  const { getProject } = useProjects()
  const [loading, setLoading] = useState(true)
  const [heroRevealed, setHeroRevealed] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [leadContext, setLeadContext] = useState<LeadContext | null>(null)

  const openModal = useCallback((ctx?: LeadContext) => {
    setLeadContext(ctx ?? { source: 'booking' })
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setLeadContext(null)
  }, [])

  const isHome = path === '/'
  const isFounders = path === '/founders'
  const isAdmin = path === '/admin'
  const isProjectsIndex = path === '/projects'
  const onProjectRoute = path.startsWith('/projects/')
  const projectSlug = onProjectRoute
    ? decodeURIComponent(path.slice('/projects/'.length)).replace(/\/$/, '')
    : ''
  const project = projectSlug ? getProject(projectSlug) : null

  useEffect(() => {
    if (onProjectRoute && !project) navigate('/projects')
  }, [onProjectRoute, project])

  useEffect(() => {
    if (!isHome || !window.location.hash) {
      if (!isHome) window.scrollTo(0, 0)
      return
    }
    const hash = window.location.hash
    const id = window.setTimeout(() => {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
    }, 40)
    return () => window.clearTimeout(id)
  }, [isHome, path])

  if (isAdmin) {
    return (
      <>
        <SiteCursor />
        <Suspense fallback={null}>
          <AdminPanel />
        </Suspense>
      </>
    )
  }

  return (
    <>
      <SiteCursor />
      {loading && (
        <PageLoader
          onReveal={() => setHeroRevealed(true)}
          onComplete={() => setLoading(false)}
        />
      )}
      <div className="blueprint min-h-screen text-[#111111]">
        <Navbar onBookCall={() => openModal({ source: 'booking' })} />
        <main>
          {isFounders ? (
            <Founders />
          ) : isProjectsIndex ? (
            <ProjectsIndex onBookCall={() => openModal({ source: 'footer' })} />
          ) : project ? (
            <ProjectPage key={project.slug} project={project} />
          ) : onProjectRoute ? null : (
            <>
              <Hero
                revealed={heroRevealed}
                onBookCall={() => openModal({ source: 'booking' })}
              />
              <Problem />
              <Solution />
              <Cases />
              <AiRoaster onBookCall={openModal} />
              <Faq />
              <FooterCta onBookCall={() => openModal({ source: 'footer' })} />
            </>
          )}
        </main>
        <LeadModal open={modalOpen} onClose={closeModal} context={leadContext} />
      </div>
      <SiteGrain />
    </>
  )
}
