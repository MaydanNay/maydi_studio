import { lazy, Suspense, useState, useCallback, useEffect } from 'react'
import { PageLoader } from './components/PageLoader'
import { SiteCursor } from './components/SiteCursor'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Problem } from './components/Problem'
import { Solution } from './components/Solution'
import { Faq } from './components/Faq'
import { FooterCta } from './components/FooterCta'
import { LeadModal } from './components/LeadModal'
import type { LeadContext } from './lib/leads'
import { PartnersPage } from './components/partners/PartnersPage'
import { PartnersMaterialsPage } from './components/partners/PartnersMaterialsPage'
import { PartnersListPage } from './components/partners/PartnersListPage'
import { PartnerProfilePage } from './components/partners/PartnerProfilePage'
import { PricingSection } from './components/PricingSection'
import { navigate, usePath } from './lib/nav'

const AdminPanel = lazy(() =>
  import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel })),
)
const AiRoaster = lazy(() =>
  import('./components/AiRoaster').then((m) => ({ default: m.AiRoaster })),
)

function isRetiredPublicPath(path: string) {
  return path === '/founders' || path === '/projects' || path.startsWith('/projects/')
}

export default function App() {
  const path = usePath()
  const isHome = path === '/'
  const isAdmin = path === '/admin'
  const isPartners = path === '/partners'
  const isPartnersMaterials = path === '/partners/materials' || path === '/partners/objections'
  const isPartnersList = path === '/partners/list'
  const partnerProfileId = path.startsWith('/partners/p/') ? decodeURIComponent(path.slice('/partners/p/'.length)) : null

  const [loading, setLoading] = useState(() => isHome)
  const [heroRevealed, setHeroRevealed] = useState(() => !isHome)
  const [modalOpen, setModalOpen] = useState(false)
  const [roastOpen, setRoastOpen] = useState(false)
  const [leadContext, setLeadContext] = useState<LeadContext | null>(null)

  const openModal = useCallback((ctx?: LeadContext) => {
    setLeadContext(ctx ?? { source: 'booking' })
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setLeadContext(null)
  }, [])

  useEffect(() => {
    if (isRetiredPublicPath(path)) navigate('/')
  }, [path])

  // canonical и og:url по текущему адресу: статически в index.html их нет, иначе все страницы указывали бы на главную.
  useEffect(() => {
    const url = `${window.location.origin}${path === '/' ? '/' : path}`
    const setLink = (rel: string, href: string) => {
      let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
      if (!el) {
        el = document.createElement('link')
        el.rel = rel
        document.head.appendChild(el)
      }
      el.href = href
    }
    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.content = content
    }
    setLink('canonical', url)
    setMeta('property', 'og:url', url)
    setMeta('name', 'robots', path === '/admin' ? 'noindex, nofollow' : 'index, follow')
  }, [path])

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

  if (isRetiredPublicPath(path)) {
    return <SiteCursor />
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
        <Navbar onOpenRoast={() => setRoastOpen(true)} />
        <main>
          {partnerProfileId !== null ? (
            <PartnerProfilePage id={partnerProfileId} />
          ) : isPartnersList ? (
            <PartnersListPage />
          ) : isPartnersMaterials ? (
            <PartnersMaterialsPage />
          ) : isPartners ? (
            <PartnersPage />
          ) : (
            <>
          <Hero
            revealed={heroRevealed}
            onBookCall={() => openModal({ source: 'booking' })}
          />
          <Problem />
          <Solution />
          <PricingSection />
          <Suspense fallback={null}>
            <AiRoaster onBookCall={openModal} />
          </Suspense>
          <Faq />
            </>
          )}
          <FooterCta onBookCall={() => openModal({ source: 'footer' })} />
        </main>
        {roastOpen && (
          <Suspense fallback={null}>
            <AiRoaster
              modal
              onClose={() => setRoastOpen(false)}
              onBookCall={(ctx) => {
                setRoastOpen(false)
                openModal(ctx)
              }}
            />
          </Suspense>
        )}
        <LeadModal open={modalOpen} onClose={closeModal} context={leadContext} />
      </div>
    </>
  )
}
