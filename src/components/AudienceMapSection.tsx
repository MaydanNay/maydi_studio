import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  MAP_REGIONS,
  placeById,
  placesForRegion,
  peopleForRegion,
  type MapPerson,
  type MapRegionId,
} from '../data/audienceMap'
import {
  CIS_COUNTRY_PATHS,
  CIS_DRAW_ORDER,
  CIS_MAP_VIEWBOX,
  CIS_MUTED_COUNTRIES,
  MENA_COUNTRY_PATHS,
  MENA_DRAW_ORDER,
  MENA_MAP_VIEWBOX,
  MENA_MUTED_COUNTRIES,
} from '../data/audienceMapPaths'
import { track } from '../lib/analytics'
import { FadeUp, LineReveal } from './MotionText'
import { Brandify } from './Brand'
import { plural } from '../lib/plural'

const ROTATE_MS = 4200
const DEFAULT_REGION: MapRegionId = 'cis'

function peopleInPlace(regionId: MapRegionId, placeId: string) {
  return peopleForRegion(regionId).filter((p) => p.placeId === placeId)
}

/**
 * Блок карты аудитории: СНГ по странам + регионы «скоро».
 * renderCountry рисует выбранную страну поверх карты (в v2 это красные точки).
 * compact: без шапок у карточек, страны в одну строку, ответ занимает мало места (v2).
 */
export function AudienceMapSection({
  renderCountry,
  compact = false,
}: {
  compact?: boolean
  renderCountry?: (code: string, paths: string[], center: { x: number; y: number }) => ReactNode
} = {}) {
  const [regionId, setRegionId] = useState<MapRegionId>(DEFAULT_REGION)
  const [activeId, setActiveId] = useState(peopleForRegion(DEFAULT_REGION)[0].id)
  const [paused, setPaused] = useState(false)

  const region = MAP_REGIONS.find((r) => r.id === regionId) ?? MAP_REGIONS[0]
  const people = peopleForRegion(regionId)
  const places = placesForRegion(regionId)

  const active = useMemo(
    () => people.find((p) => p.id === activeId) ?? people[0],
    [people, activeId],
  )
  const activePlace = useMemo(
    () => (active ? placeById(regionId, active.placeId) : undefined) ?? places[0],
    [active, regionId, places],
  )
  const activeCountry = activePlace?.countryCode

  useEffect(() => {
    const nextPeople = peopleForRegion(regionId)
    if (!nextPeople.length) return
    setActiveId(nextPeople[0].id)
  }, [regionId])

  useEffect(() => {
    if (paused || region.status !== 'live' || people.length === 0) return
    const t = window.setInterval(() => {
      setActiveId((prev) => {
        const list = peopleForRegion(regionId)
        const i = list.findIndex((p) => p.id === prev)
        return list[(i + 1) % list.length]?.id ?? list[0].id
      })
    }, ROTATE_MS)
    return () => window.clearInterval(t)
  }, [paused, region.status, regionId, people.length])

  // Строка стран едет за выбранной. Двигаем только её: страница не прокручивается.
  const chips = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const row = chips.current
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!compact || !row || !chip) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' })
  }, [compact, activePlace?.id])

  const selectRegion = (id: MapRegionId) => {
    const next = MAP_REGIONS.find((r) => r.id === id)
    if (!next) return
    setRegionId(id)
    track('audience_map_region_selected', { region: id, status: next.status })
  }

  const selectPerson = (person: MapPerson, source: 'card' | 'pin' | 'chip' | 'country') => {
    setActiveId(person.id)
    setPaused(true)
    track('audience_map_person_selected', {
      person: person.id,
      place: person.placeId,
      region: person.regionId,
      source,
    })
    window.setTimeout(() => setPaused(false), ROTATE_MS * 2)
  }

  const selectPlace = (placeId: string, source: 'pin' | 'chip' | 'country' = 'pin') => {
    const locals = peopleInPlace(regionId, placeId)
    const next = locals[0] ?? people.find((p) => p.placeId === placeId)
    if (!next) return
    selectPerson(next, source)
  }

  const mapViewBox = regionId === 'mena' ? MENA_MAP_VIEWBOX : CIS_MAP_VIEWBOX
  const countryPaths = regionId === 'mena' ? MENA_COUNTRY_PATHS : CIS_COUNTRY_PATHS
  const drawOrder = regionId === 'mena' ? MENA_DRAW_ORDER : CIS_DRAW_ORDER
  const muted = new Set<string>(regionId === 'mena' ? MENA_MUTED_COUNTRIES : CIS_MUTED_COUNTRIES)
  const [vbW, vbH] = mapViewBox.split(' ').slice(2).map(Number)
  const mutedTitle = regionId === 'cis' ? 'Грузия' : ''

  return (
    <section id="audience-map" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-20 md:py-28">
        <header className="mx-auto mb-8 max-w-[48rem] px-5 text-center md:mb-10 md:px-8">
          <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
            Гео · аудитория для пре-теста
          </p>
          <h2 className="font-sans text-[clamp(1.6rem,4vw,3rem)] font-medium uppercase leading-[1.06] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.05}>
              <span className="block">{compact ? 'Тестируй на AI-людях' : 'На каких рынках'}</span>
              <span className="block">{compact ? 'из Казахстана, России и других стран' : 'можно тестировать'}</span>
            </LineReveal>
          </h2>
          <FadeUp delay={0.12}>
            <p className="mx-auto mt-5 max-w-[38rem] font-sans text-[13px] leading-[1.65] text-[#111111]/75 md:text-[15px]">
              <Brandify text="Сейчас — СНГ и MENA. Далее — APAC, США и Европа, LATAM." />
            </p>
          </FadeUp>
        </header>

        <FadeUp delay={0.06}>
          <div
            role="tablist"
            aria-label="Регион аудитории"
            className="mx-auto mb-6 flex max-w-[1100px] flex-wrap justify-center gap-2.5 px-5 pt-3 md:mb-8 md:px-8"
          >
            {MAP_REGIONS.map((r) => {
              const on = r.id === regionId
              const live = r.status === 'live'
              return (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  disabled={!live}
                  onClick={() => selectRegion(r.id)}
                  className={`relative inline-flex items-center border px-3 py-2 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] transition-colors md:px-4 ${
                    on
                      ? 'border-[#111111] bg-[#111111] text-[#f2f2f2]'
                      : live
                        ? 'border-[#111111]/30 bg-transparent text-[#111111] hover:border-[#111111]'
                        : 'cursor-default border-[#111111]/30 bg-transparent text-[#6b6b6b]'
                  }`}
                >
                  {r.label}
                  {!live ? (
                    <span
                      className={`absolute right-0 top-0 z-10 -translate-y-[55%] translate-x-[35%] px-1.5 py-px text-[8px] tracking-[0.1em] ${
                        on ? 'bg-[#f2f2f2] text-[#111111]' : 'bg-[#111111] text-[#f2f2f2]'
                      }`}
                    >
                      скоро
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </FadeUp>

        <FadeUp delay={0.08}>
          <div
            className="mx-auto grid w-full max-w-[1100px] gap-4 px-5 md:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)] md:gap-5 md:px-8"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="relative overflow-hidden border border-[#111111] bg-[#ececec]">
              {compact ? null : (
              <div className="flex items-center justify-between border-b border-[#111111]/15 px-4 py-3">
                <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                  Audience map · {region.short} · {places.length} стран
                </p>
                <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#111111]">
                  {region.status === 'live' ? 'AI-панель' : region.agentsLabel}
                </p>
              </div>
              )}

              {region.status === 'live' ? (
                <>
                  <div className="relative w-full" style={{ aspectRatio: `${vbW}/${vbH}` }}>
                    <svg
                      viewBox={mapViewBox}
                      className="absolute inset-0 h-full w-full"
                      role="img"
                      aria-label={`Карта стран ${region.label}`}
                    >
                      <defs>
                        <clipPath id={`${regionId}-map-clip`}>
                          <rect x="0" y="0" width={vbW} height={vbH} />
                        </clipPath>
                      </defs>
                      <g clipPath={`url(#${regionId}-map-clip)`}>
                      {drawOrder.map((code) => {
                        const paths = countryPaths[code] ?? []
                        const isMuted = muted.has(code)
                        const selectable = !isMuted && places.some((p) => p.countryCode === code)
                        const highlight = !isMuted && activeCountry === code
                        return paths.map((d, i) => (
                          <path
                            key={`${code}-${i}`}
                            d={d}
                            fill={isMuted ? '#dddddd' : highlight ? '#f7f7f7' : '#e4e4e4'}
                            stroke="#111111"
                            strokeWidth={highlight ? 2.2 : isMuted ? 1 : 1.2}
                            strokeOpacity={isMuted ? 0.45 : highlight ? 1 : 0.7}
                            strokeLinejoin="round"
                            className={selectable ? 'cursor-pointer' : undefined}
                            onClick={selectable ? () => selectPlace(code, 'country') : undefined}
                          >
                            <title>
                              {isMuted
                                ? mutedTitle || code
                                : (places.find((p) => p.id === code)?.name ?? code)}
                            </title>
                          </path>
                        ))
                      })}

                      {renderCountry && activePlace && activeCountry
                        ? renderCountry(activeCountry, countryPaths[activeCountry] ?? [], activePlace)
                        : null}

                      {places.map((place) => {
                        const isActive = place.id === activePlace?.id
                        return (
                          <g key={place.id} transform={`translate(${place.x} ${place.y})`}>
                            {isActive ? (
                              <circle r={18} fill="none" stroke="#111111" strokeWidth={1} opacity={0.35}>
                                <animate
                                  attributeName="r"
                                  values="10;26"
                                  dur="2.2s"
                                  repeatCount="indefinite"
                                />
                                <animate
                                  attributeName="opacity"
                                  values="0.45;0"
                                  dur="2.2s"
                                  repeatCount="indefinite"
                                />
                              </circle>
                            ) : null}
                            <circle
                              r={isActive ? 7.5 : 5}
                              fill="#111111"
                              fillOpacity={isActive ? 1 : 0.8}
                              className="cursor-pointer"
                              onClick={() => selectPlace(place.id, 'pin')}
                            >
                              <title>{place.name}</title>
                            </circle>
                            {isActive ? <circle r={3} fill="#f2f2f2" pointerEvents="none" /> : null}
                          </g>
                        )
                      })}
                      </g>
                    </svg>

                    {active && activePlace ? (
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={active.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.35 }}
                          className="pointer-events-none absolute z-10 hidden w-[min(240px,46%)] border border-[#111111] bg-[#f3f3f3] p-3 shadow-[4px_4px_0_#111111] sm:block"
                          style={{
                            left: renderCountry
                              ? `min(${Math.max(4, (activePlace.x / vbW) * 100 - 8)}%, calc(100% - 252px))`
                              : `${Math.min(72, Math.max(4, (activePlace.x / vbW) * 100 - 8))}%`,
                            // С точками карточка стоит выше, чтобы не закрывать саму страну.
                            top: renderCountry
                              ? `${Math.max(3, (activePlace.y / vbH) * 100 - 30)}%`
                              : `${Math.min(68, Math.max(8, (activePlace.y / vbH) * 100 - 18))}%`,
                          }}
                        >
                          <p className="font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.16em] text-[#6b6b6b]">
                            {activePlace.name} · {active.age} {plural(active.age, 'год', 'года', 'лет')}
                          </p>
                          <p className="mt-1 font-sans text-[13px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                            {active.name}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#111111]/70">{active.role}</p>
                        </motion.div>
                      </AnimatePresence>
                    ) : null}
                  </div>

                  <div
                    ref={chips}
                    className={`flex gap-2 border-t border-[#111111]/15 px-4 py-3 ${compact ? 'v2-map-chips' : 'flex-wrap'}`}
                  >
                    {places.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        aria-pressed={compact ? place.id === activePlace?.id : undefined}
                        onClick={() => selectPlace(place.id, 'chip')}
                        className={`border px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.12em] transition-colors ${
                          place.id === activePlace?.id
                            ? 'border-[#111111] bg-[#111111] text-[#f2f2f2]'
                            : 'border-[#111111]/25 bg-transparent text-[#111111]/70 hover:border-[#111111]'
                        }`}
                      >
                        {place.name}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex min-h-[280px] flex-col justify-between px-4 py-5 md:px-5">
                  <div>
                    <p className="mb-2 font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.16em] text-[#6b6b6b]">
                      Страны блока · {region.short}
                    </p>
                    <p className="mb-4 max-w-[28rem] font-sans text-[13px] leading-[1.55] text-[#111111]/75">
                      {region.blurb ?? 'Блок в роадмапе подключения.'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {places.map((place) => (
                        <span
                          key={place.id}
                          className="border border-[#111111]/25 px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.12em] text-[#111111]/80"
                        >
                          {place.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="mt-6 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#6b6b6b]">
                    Карта и AI-люди — скоро
                  </p>
                </div>
              )}
            </div>

            <div className="flex min-h-[320px] flex-col border border-[#111111] bg-[#f3f3f3]">
              {compact ? null : (
              <div className="border-b border-[#111111]/15 px-4 py-3 md:px-5">
                <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                  {region.status === 'live'
                    ? 'Активный AI-человек'
                    : `Блок · ${region.label}`}
                </p>
              </div>
              )}

              {region.status === 'live' && active ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className={compact ? 'v2-map-answer' : 'flex flex-1 flex-col px-4 py-5 md:px-5'}
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#111111] bg-[#111111] font-[family-name:var(--font-jetbrains)] text-[12px] tracking-[0.08em] text-[#f2f2f2]"
                        aria-hidden
                      >
                        {active.initials}
                      </div>
                      <div>
                        <p className="font-sans text-[15px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                          {active.name}
                        </p>
                        <p className="font-sans text-[12px] text-[#111111]/70">
                          {active.role} · {activePlace?.name}
                        </p>
                      </div>
                    </div>

                    <p className="mb-2 font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.14em] text-[#6b6b6b]">
                      {active.segment}
                    </p>
                    <blockquote
                      className={
                        compact
                          ? 'font-sans'
                          : 'flex-1 border-l-2 border-[#111111] pl-3 font-sans text-[13px] leading-[1.6] text-[#111111]/85 md:text-[14px]'
                      }
                    >
                      «{active.quote}»
                    </blockquote>
                  </motion.div>
                </AnimatePresence>
              ) : region.status === 'soon' ? (
                <div className="flex flex-1 flex-col px-4 py-5 md:px-5">
                  <p className="mb-3 font-sans text-[15px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                    {places.length} стран в роадмапе
                  </p>
                  <p className="font-sans text-[13px] leading-[1.6] text-[#111111]/75">
                    {region.hint ? `${region.hint}. ` : ''}
                    Пока живая карта и агенты — в СНГ. Этот блок уже в плане подключения.
                  </p>
                  <ul className="mt-4 space-y-1.5 border-l-2 border-[#111111] pl-3">
                    {places.slice(0, 6).map((place) => (
                      <li
                        key={place.id}
                        className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.12em] text-[#111111]/80"
                      >
                        {place.name}
                      </li>
                    ))}
                    {places.length > 6 ? (
                      <li className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.12em] text-[#6b6b6b]">
                        + ещё {places.length - 6}
                      </li>
                    ) : null}
                  </ul>
                </div>
              ) : null}

              {region.status === 'live' ? (
                <div
                  className={`grid grid-cols-3 gap-px border-t border-[#111111] bg-[#111111] ${compact ? 'v2-map-people' : 'sm:grid-cols-4'}`}
                >
                  {people.map((person) => {
                    const on = person.id === active?.id
                    const place = placeById(regionId, person.placeId)
                    return (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => selectPerson(person, 'chip')}
                        className={`flex flex-col items-start gap-0.5 px-2.5 py-2.5 text-left transition-colors md:px-3 ${
                          on ? 'bg-[#111111] text-[#f2f2f2]' : 'bg-[#f3f3f3] text-[#111111] hover:bg-[#e8e8e8]'
                        }`}
                      >
                        <span className="font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.12em] opacity-70">
                          {place?.name}
                        </span>
                        <span className="font-sans text-[11px] font-medium leading-tight tracking-[0.02em]">
                          {person.name}
                        </span>
                      </button>
                    )
                  })}
                  {/* Пустые места в последнем ряду того же цвета, что и карточки. */}
                  {compact
                    ? Array.from({ length: (3 - (people.length % 3)) % 3 }, (_, i) => <span key={i} className="bg-[#f3f3f3]" />)
                    : null}
                </div>
              ) : null}
            </div>
          </div>
        </FadeUp>

        <FadeUp delay={0.16}>
          <p className="mx-auto mt-8 max-w-[48rem] px-5 text-center font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b] md:mt-10">
            Мы стараемся как можно быстрее оцифровывать новые страны и заселять их AI-людьми
          </p>
        </FadeUp>
      </div>
    </section>
  )
}
