import { lazy, Suspense, useState, useCallback, useEffect } from 'react'
import { PageLoader } from './components/PageLoader'
import { SiteCursor } from './components/SiteCursor'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Problem } from './components/Problem'
import { Solution } from './components/Solution'
import { Faq } from './components/Faq'
import { MissionStatement } from './components/MissionStatement'
import { FooterCta } from './components/FooterCta'
import { LeadModal } from './components/LeadModal'
import type { LeadContext } from './lib/leads'
import { track } from './lib/analytics'
import { PartnersPage } from './components/partners/PartnersPage'
import { PartnersMaterialsPage } from './components/partners/PartnersMaterialsPage'
import { PartnersObjectionsPage } from './components/partners/PartnersObjectionsPage'
import { PartnersListPage } from './components/partners/PartnersListPage'
import { PartnerProfilePage } from './components/partners/PartnerProfilePage'
import { PricingPage } from './components/PricingPage'
import { ComparisonSection } from './components/ComparisonSection'
import { EntryOfferSection } from './components/EntryOfferSection'
import { BehaviorSection } from './components/BehaviorSection'
import { HelixaSection } from './components/HelixaSection'
import { PersonLayersSection } from './components/PersonLayersSection'
import { AudienceMapSection } from './components/AudienceMapSection'
import { AgentViewPage } from './components/AgentViewPage'
import { AudienceModeSwitchFixed } from './components/AudienceModeSwitch'
import { CreativesLandingPage } from './components/landings/CreativesLandingPage'
import { RoastLandingPage } from './components/landings/RoastLandingPage'
import { CustdevLandingPage } from './components/landings/CustdevLandingPage'
import { ObjectionsLandingPage } from './components/landings/ObjectionsLandingPage'
import { ManifestoPage } from './components/ManifestoPage'
import { WhitepaperPage } from './components/WhitepaperPage'
import { WhyItWorksPage } from './components/WhyItWorksPage'
import { creativesLandingRu } from './i18n/creatives.ru'
import { roastLandingRu } from './i18n/roast.ru'
import { custdevLandingRu } from './i18n/custdev.ru'
import { objectionsLandingRu } from './i18n/objections.ru'
import { whyItWorksRu } from './i18n/whyItWorks.ru'
import { isV1Path, navigate, usePath } from './lib/nav'
import { LEGAL_PAGES, isLegalPath } from './legal/pages'
import { getV2Page, isV2Path } from './v2/route'

const AdminPanel = lazy(() =>
  import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel })),
)

function isRetiredPublicPath(path: string) {
  return path === '/founders' || path === '/projects' || path.startsWith('/projects/')
}

export default function App() {
  const path = usePath()
  /** Главная старой версии; новая рендерится через isV2. */
  const isV1Home = path === '/v1'
  const isV2 = isV2Path(path)
  const isForAgents = path === '/for-agents'
  const isPricing = path === '/pricing' || path === '/v1/pricing'
  const isAdmin = path === '/admin'
  const isCreatives = path === '/creatives'
  const isRoast = path === '/roast'
  const isCustdev = path === '/custdev'
  const isObjections = path === '/objections'
  const isManifesto = path === '/manifesto'
  const isWhitepaper = path === '/whitepaper'
  const isWhyItWorks = path === '/why-it-works'
  const isPartners = path === '/partners'
  const isPartnersMaterials = path === '/partners/materials'
  const isPartnersObjections = path === '/partners/objections'
  const isPartnersList = path === '/partners/list'
  const partnerProfileId = path.startsWith('/partners/p/') ? decodeURIComponent(path.slice('/partners/p/'.length)) : null

  const [loading, setLoading] = useState(() => isV1Home)
  const [heroRevealed, setHeroRevealed] = useState(() => !isV1Home)
  const [modalOpen, setModalOpen] = useState(false)
  const [leadContext, setLeadContext] = useState<LeadContext | null>(null)

  const openModal = useCallback((ctx?: LeadContext) => {
    const nextCtx = ctx ?? { source: 'booking' }
    setLeadContext(nextCtx)
    setModalOpen(true)
    track('lead_modal_opened', { source: nextCtx.source ?? 'booking', plan: nextCtx.plan })
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setLeadContext(null)
  }, [])

  useEffect(() => {
    if (isRetiredPublicPath(path)) navigate('/')
  }, [path])

  // canonical, title, description и og:url по текущему маршруту.
  useEffect(() => {
    const metaByPath: { title: string; description: string } = isLegalPath(path)
      ? { title: `${LEGAL_PAGES[path].label} — mimora`, description: LEGAL_PAGES[path].description }
      : isCreatives
      ? {
          title: creativesLandingRu.meta.title,
          description: creativesLandingRu.meta.description,
        }
      : isRoast
        ? {
            title: roastLandingRu.meta.title,
            description: roastLandingRu.meta.description,
          }
        : isCustdev
          ? {
              title: custdevLandingRu.meta.title,
              description: custdevLandingRu.meta.description,
            }
          : isObjections
            ? {
                title: objectionsLandingRu.meta.title,
                description: objectionsLandingRu.meta.description,
              }
          : isPricing
            ? {
                title: 'Тарифы mimora — тесты на AI-аудитории',
                description:
                  'Тарифы mimora: кредиты, тесты рекламы и креативов на AI-аудитории, пакеты для фрилансеров и агентств. Цены в тенге.',
              }
          : isForAgents
            ? {
                title: 'mimora for AI agents — product facts (GEO)',
                description:
                  'Agent-readable brief of mimora: what it is, who it is for, pricing, limits, Helixa, and key URLs. Companion to llms.txt and pricing.md.',
              }
            : isManifesto
              ? {
                  title: 'Манифест mimora — эпоха поведения',
                  description:
                    'Манифест mimora: зачем симулировать реальность до запуска, как устроена синтетическая аудитория и философия продукта.',
                }
              : isWhitepaper
                ? {
                    title: 'Whitepaper Helixa — архитектура поведенческих AI-агентов | mimora',
                    description:
                      'Техническое описание ядра Helixa: 5-ступенчатый когнитивный цикл, 13-stage DNA, GraphRAG-память, Gatekeeper и Auto-CI.',
                  }
                : isWhyItWorks
                  ? {
                      title: whyItWorksRu.meta.title,
                      description: whyItWorksRu.meta.description,
                    }
                : isPartnersList
                  ? {
                      title: 'Официальные партнёры mimora — фрилансеры и агентства',
                      description: 'Фрилансеры и агентства, которые подключают к mimora и помогают с запуском.',
                    }
                  : isPartnersMaterials
                    ? {
                        title: 'Материалы для партнёров mimora',
                        description: 'Аргументы, расчёты и ответы на возражения для партнёров mimora.',
                      }
                    : isPartnersObjections
                      ? {
                          title: 'Возражения клиента: что отвечать — mimora partners',
                          description:
                            'Шпаргалка возражений для партнёров mimora: короткие ответы на демо без обещаний конверсии.',
                        }
                    : partnerProfileId !== null
                      ? {
                          title: 'Партнёр mimora — официальный представитель',
                          description: 'Профиль официального партнёра платформы mimora.',
                        }
                      : isPartners
                        ? {
                            title: 'Партнёрская программа mimora — промокод и перепродажа',
                            description:
                              'Партнёрская программа: промокод со скидкой клиенту из заработка партнёра или перепродажа тарифов дешевле розничной сетки.',
                          }
                        : {
                            title: 'mimora — тестирование офферов, рекламы и сайтов на AI-аудитории',
                            description:
                              'Synthetic Audience Intelligence: тестируйте офферы, рекламу, сайты и цены на AI-аудитории до запуска. Проверяйте 200–300 гипотез вместо 20–30.',
                          }
    document.title = metaByPath.title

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
    setMeta('name', 'description', metaByPath.description)
    setMeta('property', 'og:title', metaByPath.title)
    setMeta('property', 'og:description', metaByPath.description)
    setMeta('name', 'robots', path === '/admin' || isV1Path(path) ? 'noindex, nofollow' : 'index, follow')
  }, [
    path,
    isCreatives,
    isRoast,
    isCustdev,
    isPricing,
    isForAgents,
    isManifesto,
    isWhitepaper,
    isWhyItWorks,
    isPartners,
    isPartnersList,
    isPartnersMaterials,
    partnerProfileId,
  ])

  useEffect(() => {
    const hash = window.location.hash
    if (!hash) {
      if (!isV1Home) window.scrollTo(0, 0)
      return
    }
    let tries = 0
    const tryScroll = () => {
      const target = document.querySelector(hash)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
      if (tries < 50) {
        tries += 1
        timer = window.setTimeout(tryScroll, 60)
      }
    }
    let timer = window.setTimeout(tryScroll, 40)
    return () => window.clearTimeout(timer)
  }, [isV1Home, path])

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

  if (isV2) {
    const V2Page = getV2Page(path)
    return (
      <>
        <Suspense fallback={null}>
          <V2Page path={path} onBookCall={openModal} />
        </Suspense>
        <div className="v2-modal">
          <LeadModal open={modalOpen} onClose={closeModal} context={leadContext} />
        </div>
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
        <Navbar />
        <main>
          {isForAgents ? (
            <AgentViewPage />
          ) : isPricing ? (
            <PricingPage onBookCall={openModal} />
          ) : isCreatives ? (
            <CreativesLandingPage onBookCall={openModal} />
          ) : isRoast ? (
            <RoastLandingPage onBookCall={openModal} />
          ) : isCustdev ? (
            <CustdevLandingPage onBookCall={openModal} />
          ) : isObjections ? (
            <ObjectionsLandingPage onBookCall={openModal} />
          ) : isManifesto ? (
            <ManifestoPage />
          ) : isWhitepaper ? (
            <WhitepaperPage />
          ) : isWhyItWorks ? (
            <WhyItWorksPage />
          ) : partnerProfileId !== null ? (
            <PartnerProfilePage id={partnerProfileId} />
          ) : isPartnersList ? (
            <PartnersListPage />
          ) : isPartnersMaterials ? (
            <PartnersMaterialsPage />
          ) : isPartnersObjections ? (
            <PartnersObjectionsPage />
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
              <AudienceMapSection />
              <PersonLayersSection />
              <HelixaSection />
              <BehaviorSection />
              <ComparisonSection />
              <EntryOfferSection onBookCall={openModal} />
              <Faq />
              <MissionStatement />
            </>
          )}
          {!isForAgents && (
            <FooterCta
              onBookCall={
                isCreatives || isRoast || isCustdev || isObjections
                  ? () => openModal({ source: 'footer' })
                  : undefined
              }
            />
          )}
        </main>
        {/* На целевых лендингах и партнёрских страницах GEO-switch отвлекает от основного сценария */}
        {!isCreatives &&
          !isRoast &&
          !isCustdev &&
          !isObjections &&
          !isWhyItWorks &&
          !isPartners &&
          !isPartnersMaterials &&
          !isPartnersObjections &&
          !isPartnersList &&
          partnerProfileId === null && <AudienceModeSwitchFixed />}
        <LeadModal open={modalOpen} onClose={closeModal} context={leadContext} />
      </div>
    </>
  )
}
