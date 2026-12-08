import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  KZ_MAP_PATH,
  KZ_MAP_VIEWBOX,
  MAP_CITIES,
  MAP_PEOPLE,
  MAP_TOTAL_AGENTS,
  type MapPerson,
} from '../data/audienceMap'
import { track } from '../lib/analytics'
import { FadeUp, LineReveal } from './MotionText'
import { Brandify } from './Brand'

const ROTATE_MS = 4200

function cityName(cityId: MapPerson['cityId']) {
  return MAP_CITIES.find((c) => c.id === cityId)?.name ?? cityId
}

function peopleInCity(cityId: string) {
  return MAP_PEOPLE.filter((p) => p.cityId === cityId)
}

/** Блок «карта Казахстана + ИИ-люди» на главной. */
export function AudienceMapSection() {
  const [activeId, setActiveId] = useState(MAP_PEOPLE[0].id)
  const [paused, setPaused] = useState(false)

  const active = useMemo(
    () => MAP_PEOPLE.find((p) => p.id === activeId) ?? MAP_PEOPLE[0],
    [activeId],
  )
  const activeCity = useMemo(
    () => MAP_CITIES.find((c) => c.id === active.cityId) ?? MAP_CITIES[0],
    [active],
  )

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => {
      setActiveId((prev) => {
        const i = MAP_PEOPLE.findIndex((p) => p.id === prev)
        return MAP_PEOPLE[(i + 1) % MAP_PEOPLE.length].id
      })
    }, ROTATE_MS)
    return () => window.clearInterval(t)
  }, [paused])

  const selectPerson = (person: MapPerson, source: 'card' | 'pin' | 'chip') => {
    setActiveId(person.id)
    setPaused(true)
    track('audience_map_person_selected', { person: person.id, city: person.cityId, source })
    window.setTimeout(() => setPaused(false), ROTATE_MS * 2)
  }

  const selectCity = (cityId: string) => {
    const locals = peopleInCity(cityId)
    const next = locals[0] ?? MAP_PEOPLE.find((p) => p.cityId === cityId)
    if (!next) return
    selectPerson(next, 'pin')
  }

  return (
    <section id="audience-map" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-20 md:py-28">
        <header className="mx-auto mb-10 max-w-[48rem] px-5 text-center md:mb-14 md:px-8">
          <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
            Гео · Синтетическая аудитория
          </p>
          <h2 className="font-sans text-[clamp(1.6rem,4vw,3rem)] font-medium uppercase leading-[1.06] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.05}>
              <span className="block">ИИ-люди живут</span>
              <span className="block">в Казахстане.</span>
            </LineReveal>
          </h2>
          <FadeUp delay={0.12}>
            <p className="mx-auto mt-5 max-w-[36rem] font-sans text-[13px] leading-[1.65] text-[#111111]/75 md:text-[15px]">
              <Brandify text="Не абстрактный ChatGPT. Аудитория с городами, ролями и возражениями — как ваши реальные покупатели." />
            </p>
          </FadeUp>
        </header>

        <FadeUp delay={0.08}>
          <div
            className="mx-auto grid w-full max-w-[1100px] gap-4 px-5 md:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)] md:gap-5 md:px-8"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Map */}
            <div className="relative overflow-hidden border border-[#111111] bg-[#ececec]">
              <div className="flex items-center justify-between border-b border-[#111111]/15 px-4 py-3">
                <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                  Audience map · KZ
                </p>
                <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#111111]">
                  {MAP_TOTAL_AGENTS}+ агентов
                </p>
              </div>

              <div className="relative aspect-[1000/560] w-full">
                <svg
                  viewBox={KZ_MAP_VIEWBOX}
                  className="absolute inset-0 h-full w-full"
                  role="img"
                  aria-label="Карта Казахстана с ИИ-аудиторией"
                >
                  <path
                    d={KZ_MAP_PATH}
                    fill="#f7f7f7"
                    stroke="#111111"
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                  />

                  {MAP_CITIES.map((city) => {
                    const isActive = city.id === activeCity.id
                    const hasPeople = peopleInCity(city.id).length > 0
                    return (
                      <g key={city.id} transform={`translate(${city.x} ${city.y})`}>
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
                          r={isActive ? 7.5 : hasPeople ? 5.5 : 3.5}
                          fill={isActive ? '#111111' : hasPeople ? '#111111' : '#9a9a9a'}
                          fillOpacity={isActive ? 1 : hasPeople ? 0.85 : 0.45}
                          className="cursor-pointer"
                          onClick={() => selectCity(city.id)}
                        >
                          <title>
                            {city.name} · {city.agents} агентов
                          </title>
                        </circle>
                        {isActive ? (
                          <circle r={3} fill="#f2f2f2" pointerEvents="none" />
                        ) : null}
                      </g>
                    )
                  })}
                </svg>

                {/* Floating card near active city */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.35 }}
                    className="pointer-events-none absolute z-10 hidden w-[min(240px,46%)] border border-[#111111] bg-[#f3f3f3] p-3 shadow-[4px_4px_0_#111111] sm:block"
                    style={{
                      left: `${Math.min(72, Math.max(4, (activeCity.x / 1000) * 100 - 8))}%`,
                      top: `${Math.min(68, Math.max(8, (activeCity.y / 560) * 100 - 18))}%`,
                    }}
                  >
                    <p className="font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.16em] text-[#6b6b6b]">
                      {cityName(active.cityId)} · {active.age} лет
                    </p>
                    <p className="mt-1 font-sans text-[13px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                      {active.name}
                    </p>
                    <p className="mt-0.5 font-sans text-[11px] text-[#111111]/70">{active.role}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-[#111111]/15 px-4 py-3">
                {MAP_CITIES.filter((c) => peopleInCity(c.id).length > 0).map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => selectCity(city.id)}
                    className={`border px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.12em] transition-colors ${
                      city.id === activeCity.id
                        ? 'border-[#111111] bg-[#111111] text-[#f2f2f2]'
                        : 'border-[#111111]/25 bg-transparent text-[#111111]/70 hover:border-[#111111]'
                    }`}
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Active person + roster */}
            <div className="flex min-h-[320px] flex-col border border-[#111111] bg-[#f3f3f3]">
              <div className="border-b border-[#111111]/15 px-4 py-3 md:px-5">
                <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                  Активный агент
                </p>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-1 flex-col px-4 py-5 md:px-5"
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
                        {active.role} · {cityName(active.cityId)}
                      </p>
                    </div>
                  </div>

                  <p className="mb-2 font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.14em] text-[#6b6b6b]">
                    {active.segment}
                  </p>
                  <blockquote className="flex-1 border-l-2 border-[#111111] pl-3 font-sans text-[13px] leading-[1.6] text-[#111111]/85 md:text-[14px]">
                    «{active.quote}»
                  </blockquote>
                </motion.div>
              </AnimatePresence>

              <div className="grid grid-cols-3 gap-px border-t border-[#111111] bg-[#111111]">
                {MAP_PEOPLE.map((person) => {
                  const on = person.id === active.id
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
                        {cityName(person.cityId)}
                      </span>
                      <span className="font-sans text-[11px] font-medium leading-tight tracking-[0.02em]">
                        {person.name}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </FadeUp>

        <FadeUp delay={0.16}>
          <p className="mx-auto mt-8 max-w-[40rem] px-5 text-center font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b] md:mt-10">
            {MAP_CITIES.length} городов · {MAP_PEOPLE.length} профилей на карте · выборка из пула агентов
          </p>
        </FadeUp>
      </div>
    </section>
  )
}
