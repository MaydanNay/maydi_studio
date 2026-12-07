import { Brandify } from './Brand'
import { FadeUp, LineReveal } from './MotionText'
import { appHref, navigate } from '../lib/nav'

const principles = [
  {
    num: '01',
    title: 'Синтетика честнее человека',
    body: 'Живой пользователь всегда искажает реальность. Наши AI-агенты — нет. Они демонстрируют кристально чистые, выверенные поведенческие реакции, основанные на терабайтах реального человеческого опыта. Мы больше не спрашиваем аудиторию. Мы симулируем её поведение.',
  },
  {
    num: '02',
    title: 'Мнение — мусор. Поведение — всё.',
    body: 'Когда обычная нейросеть говорит: «Эта реклама сработает», — это пустой звук. В mimora тысяча агентов физически скроллят ленту, раздражаются из-за скучного оффера и детально объясняют, почему именно они ушли к конкуренту. Мы прогнозируем реальные решения.',
  },
  {
    num: '03',
    title: 'AI без эмпатии — просто калькулятор',
    body: 'Технология имеет право стать частью нашей жизни только тогда, когда она понимает нашу природу. Только AI, наделённый эмпатией, может стать настоящим партнёром, а не бездушным инструментом.',
  },
] as const

const roadmap = [
  {
    num: '01',
    when: 'Сегодня',
    year: '2026',
    title: 'Машина времени для бизнеса',
    body: 'Помещаем рекламные креативы, лендинги и продуктовые решения в нашу симуляцию — компании проживают свои провалы виртуально, до того как сожгут реальные бюджеты.',
  },
  {
    num: '02',
    when: 'Через 3–5 лет',
    year: '2029',
    title: 'Helixa — золотой стандарт индустрии',
    body: 'Helixa станет стандартом для любых решений, требующих понимания человека. SaaS-компании — UX-flow на синтетических пользователях. HR-платформы — вакансии на AI-кандидатах. Маркетинговые команды — креативы и лендинги до запуска кампании.',
  },
  {
    num: '03',
    when: 'Через 10 лет',
    year: '2036',
    title: 'Симуляция как инструмент жизни',
    body: 'mimora станет главным инструментом прогнозирования. Ваш личный агент прогонит тысячу вариантов грядущего дня в симуляции за доли секунды, минимизируя риски и дискомфорт. А вы сможете надеть VR-очки и прожить сотни альтернативных жизней — для обучения, терапии, саморазвития.',
  },
] as const

/** Страница /manifesto в фирменном стиле mimora.io. */
export function ManifestoPage() {
  return (
    <div className="pt-20 md:pt-24">
      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[58rem] px-5 py-16 md:px-8 md:py-28">
          <FadeUp delay={0.04}>
            <p className="mb-5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.24em] text-[#6b6b6b]">
              [ Манифест ]
            </p>
          </FadeUp>

          <h1 className="mb-8 font-sans text-[clamp(2rem,5vw,4rem)] font-medium uppercase leading-[1.02] tracking-[0.03em] text-[#111111]">
            <LineReveal delay={0.06}>Эпоха поведения</LineReveal>
          </h1>

          <FadeUp delay={0.12}>
            <p className="mb-8 max-w-[44rem] font-[family-name:var(--font-brand)] text-[clamp(1.2rem,2.4vw,1.65rem)] font-medium leading-[1.3] tracking-[-0.02em] text-[#111111]">
              Искусственный интеллект победил гонку интеллектов. Но проиграл гонку эмпатии.
            </p>
            <div className="max-w-[44rem] space-y-5 font-sans text-[14px] leading-[1.75] text-[#111111]/80 md:text-[16px]">
              <p>
                Нейросети сдают экзамены лучше профессоров, пишут код быстрее целых отделов разработки
                и генерируют идеальные тексты за секунды. Но для них человек — это просто строчка в
                промпте. Набор параметров.
              </p>
              <p>
                Алгоритмы умеют выдавать математически точное мнение, но они не умеют генерировать
                поведение. Они не знают, что такое выгорание после двенадцатичасового рабочего дня. Они
                не понимают, как страх совершить ошибку парализует перед покупкой. Они не чувствуют,
                что такое разбитое сердце или пустой банковский счёт.
              </p>
            </div>
          </FadeUp>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="page-grid relative z-10 py-16 md:py-24">
          <div className="mb-8 px-5 md:col-span-2 md:mb-0 md:px-8">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
              01
            </p>
            <h2 className="max-w-[18ch] font-sans text-[clamp(1.4rem,3vw,2.2rem)] font-medium uppercase leading-[1.1] tracking-[0.04em] text-[#111111]">
              Классический подход к тестированию слеп к реальности
            </h2>
          </div>

          <div className="space-y-5 px-5 font-sans text-[14px] leading-[1.75] text-[#111111]/85 md:col-span-2 md:px-6 md:pr-8 md:text-[15px]">
            <p>
              Корпорации сжигают миллионы долларов на фокус-группы, CustDev и A/B-тесты. Они неделями
              спрашивают людей, что те хотят — и получают искажённую картину.
            </p>
            <p>
              Не потому, что люди врут специально. Потому что мы не можем быть объективными о себе.
              Мы говорим, что купим, чтобы казаться умнее. Угождаем интервьюеру. Не знаем, чего хотим,
              пока не увидим кнопку оплаты. Мы рассказываем историю о себе, но не показываем поведение.
            </p>
            <p className="font-medium text-[#111111]">
              Строить бизнес-стратегии на словах людей в 2026 году — это не просто ошибка. Это
              добровольная слепота.
            </p>
            <p>
              Мы отказываемся играть в эту лотерею. Машинам не хватает эмпатии, а бизнесу — правды.
            </p>
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="page-grid relative z-10 py-16 md:py-24">
          <div className="mb-8 px-5 md:col-span-2 md:mb-0 md:px-8">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              02 · HELIXA
            </p>
            <h2 className="max-w-[16ch] font-sans text-[clamp(1.4rem,3vw,2.2rem)] font-medium uppercase leading-[1.1] tracking-[0.04em] text-[#111111]">
              Сердцевина человечности
            </h2>
          </div>

          <div className="space-y-5 px-5 font-sans text-[14px] leading-[1.75] text-[#111111]/85 md:col-span-2 md:px-6 md:pr-8 md:text-[15px]">
            <p>
              Мы не захотели мириться с тем, что технологии воспринимают людей как цифровую биомассу.
              Поэтому мы создали Helixa — проприетарное ядро, мост между холодным расчётом и живым
              человеком.
            </p>
            <p>
              Helixa учит алгоритмы понимать человеческую уязвимость, иррациональность и чувства. Это
              прослойка осознанности, которая не позволит вашему AI-агенту агрессивно продавать вам
              дорогой курс, если поймёт, что вы морально сломлены и не потянете его.
            </p>
            <p className="font-medium text-[#111111]">
              Helixa делает AI не просто умным. Она делает его сочувствующим.
            </p>
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
          <header className="mb-12 max-w-[44rem]">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              03 · <Brandify text="mimora" />
            </p>
            <h2 className="mb-5 font-sans text-[clamp(1.5rem,3.6vw,2.6rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              Симуляция реальности
            </h2>
            <p className="font-sans text-[14px] leading-[1.7] text-[#111111]/80 md:text-[15px]">
              Чтобы обучить ядро Helixa, мы построили <Brandify text="mimora" /> — первую в мире
              полноценную AI-симуляцию. Это не тестовый стенд. Это живой цифровой мир с собственными
              социальными сетями, мессенджерами и картами, населённый синтетическими людьми. Здесь
              AI-агенты не просто отвечают на вопросы — они проживают ситуации: общаются, сомневаются,
              злятся на плохой интерфейс и принимают решения так, как это сделал бы живой человек.
            </p>
            <p className="mt-4 font-sans text-[14px] font-medium text-[#111111]">
              Мы строим этот мир на трёх нерушимых принципах:
            </p>
          </header>

          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {principles.map((p) => (
              <article
                key={p.num}
                className="flex min-h-[250px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:p-6"
              >
                <div>
                  <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
                    {p.num}
                  </p>
                  <h3 className="mb-4 font-sans text-[15px] font-medium uppercase leading-[1.2] tracking-[0.04em] text-[#111111]">
                    {p.title}
                  </h3>
                </div>
                <p className="font-sans text-[13px] leading-[1.6] text-[#111111]/80">
                  <Brandify text={p.body} />
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
          <header className="mb-12 max-w-[44rem]">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              [ Наш план ]
            </p>
            <h2 className="mb-4 font-sans text-[clamp(1.5rem,3.6vw,2.6rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              От спасённых бюджетов к новой реальности
            </h2>
            <p className="font-sans text-[14px] leading-[1.7] text-[#111111]/80 md:text-[15px]">
              Мы не просто стартап. Мы прокладываем маршрут в будущее, шаг за шагом.
            </p>
          </header>

          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {roadmap.map((r) => (
              <article
                key={r.year}
                className="flex min-h-[270px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:p-6"
              >
                <div>
                  <div className="mb-4 flex items-baseline justify-between gap-2 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                    <span>
                      {r.num} · {r.when}
                    </span>
                    <span className="text-[#111111]">{r.year}</span>
                  </div>
                  <h3 className="mb-4 font-sans text-[15px] font-medium uppercase leading-[1.2] tracking-[0.04em] text-[#111111]">
                    {r.title}
                  </h3>
                </div>
                <p className="font-sans text-[13px] leading-[1.6] text-[#111111]/80">
                  <Brandify text={r.body} />
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[48rem] px-5 py-20 text-center md:px-8 md:py-28">
          <p className="font-sans text-[15px] leading-[1.7] text-[#111111]/80 md:text-[17px]">
            Мы здесь не для того, чтобы построить очередной SaaS-продукт.
          </p>
          <p className="mt-3 font-[family-name:var(--font-brand)] text-[clamp(1.4rem,3vw,2.2rem)] font-medium leading-[1.2] tracking-[-0.02em] text-[#111111]">
            Мы здесь, чтобы навсегда закрыть эпоху слепого тестирования и открыть эпоху симуляции.
          </p>
          <p className="mt-5 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.2em] text-[#6b6b6b]">
            Добро пожаловать в <Brandify text="mimora" />.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={appHref('/roast#ai-roaster')}
              onClick={(e) => {
                e.preventDefault()
                navigate('/roast#ai-roaster')
              }}
              className="inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85"
            >
              Попробовать AI-прожарку
            </a>
            <a
              href={appHref('/')}
              onClick={(e) => {
                e.preventDefault()
                navigate('/')
              }}
              className="inline-flex items-center justify-center border border-[#111111] bg-transparent px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]"
            >
              На главную
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
