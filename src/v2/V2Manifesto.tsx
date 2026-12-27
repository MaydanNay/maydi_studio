import { MotionConfig } from 'framer-motion'
import artHelix from '../assets/art-helix.webp'
import artNetwork from '../assets/art-network.webp'
import { Brandify } from '../components/Brand'
import type { LeadContext } from '../lib/leads'
import { DotArt } from './DotArt'
import { A, Footer, Header, Head, R } from './shared'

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
    body: 'mimora станет главным инструментом прогнозирования. Твой личный агент прогонит тысячу вариантов грядущего дня в симуляции за доли секунды, минимизируя риски и дискомфорт. А ты сможешь надеть VR-очки и прожить сотни альтернативных жизней — для обучения, терапии, саморазвития.',
  },
] as const

const intro = [
  { text: 'Нейросети сдают экзамены лучше профессоров, пишут код быстрее целых отделов разработки и генерируют идеальные тексты за секунды. Но для них человек — это просто строчка в промпте. Набор параметров.', strong: false },
  { text: 'Алгоритмы умеют выдавать математически точное мнение, но они не умеют генерировать поведение. Они не знают, что такое выгорание после двенадцатичасового рабочего дня. Они не понимают, как страх совершить ошибку парализует перед покупкой. Они не чувствуют, что такое разбитое сердце или пустой банковский счёт.', strong: false },
] as const

const blind = [
  { text: 'Корпорации сжигают миллионы долларов на фокус-группы, CustDev и A/B-тесты. Они неделями спрашивают людей, что те хотят — и получают искажённую картину.', strong: false },
  { text: 'Не потому, что люди врут специально. Потому что мы не можем быть объективными о себе. Мы говорим, что купим, чтобы казаться умнее. Угождаем интервьюеру. Не знаем, чего хотим, пока не увидим кнопку оплаты. Мы рассказываем историю о себе, но не показываем поведение.', strong: false },
  { text: 'Строить бизнес-стратегии на словах людей в 2026 году — это не просто ошибка. Это добровольная слепота.', strong: true },
  { text: 'Мы отказываемся играть в эту лотерею. Машинам не хватает эмпатии, а бизнесу — правды.', strong: false },
] as const

const helixa = [
  { text: 'Мы не захотели мириться с тем, что технологии воспринимают людей как цифровую биомассу. Поэтому мы создали Helixa — проприетарное ядро, мост между холодным расчётом и живым человеком.', strong: false },
  { text: 'Helixa учит алгоритмы понимать человеческую уязвимость, иррациональность и чувства. Это прослойка осознанности, которая не позволит твоему AI-агенту агрессивно продавать тебе дорогой курс, если поймёт, что ты морально сломлен и не потянешь его.', strong: false },
  { text: 'Helixa делает AI не просто умным. Она делает его сочувствующим.', strong: true },
] as const

function Prose({ items }: { items: readonly { text: string; strong: boolean }[] }) {
  return (
    <div className="v2-prose">
      {items.map((p) => (
        <p key={p.text} className={p.strong ? 'is-strong' : undefined}>
          <Brandify text={p.text} />
        </p>
      ))}
    </div>
  )
}

/** Манифест (/manifesto). Текст дословно из прежней страницы. */
export function V2Manifesto({ onBookCall }: { onBookCall: (ctx?: LeadContext) => void }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="v2">
        <Header />
        <main data-testid="manifesto-page">
          <section className="v2-lhero v2-lhero--art">
            <div className="v2-wrap v2-lhero__row">
              <R className="v2-hero__text">
                <p className="v2-eyebrow">Манифест</p>
                <h1>
                  <span className="v2-h1-strong">Эпоха</span> <span className="v2-h1-light">поведения</span>
                </h1>
                <div className="v2-hero__copy">
                  <p>Искусственный интеллект победил гонку интеллектов. Но проиграл гонку эмпатии.</p>
                </div>
              </R>
              <DotArt src={artNetwork} />
            </div>
          </section>

          <section className="v2-section">
            <div className="v2-wrap">
              <R className="v2-row v2-row--2">
                {intro.map((p) => (
                  <div key={p.text} className="v2-cell">
                    <p>{p.text}</p>
                  </div>
                ))}
              </R>
            </div>
          </section>

          <section className="v2-section">
            <div className="v2-wrap">
              <div className="v2-split">
                <Head eyebrow="01" title="Классический подход к тестированию" muted="слеп к реальности" />
                <R className="v2-split__side">
                  <Prose items={blind} />
                </R>
              </div>
            </div>
          </section>

          <section className="v2-section">
            <div className="v2-wrap">
              <Head eyebrow="02 · HELIXA" title="Сердцевина" muted="человечности" art={artHelix}>
                <Prose items={helixa} />
              </Head>
            </div>
          </section>

          <section className="v2-section">
            <div className="v2-wrap">
              <Head
                eyebrow="03 · mimora"
                title="Симуляция"
                muted="реальности"
                lead="Чтобы обучить ядро Helixa, мы построили mimora — первую в мире полноценную AI-симуляцию. Это не тестовый стенд. Это живой цифровой мир с собственными социальными сетями, мессенджерами и картами, населённый синтетическими людьми. Здесь AI-агенты не просто отвечают на вопросы — они проживают ситуации: общаются, сомневаются, злятся на плохой интерфейс и принимают решения так, как это сделал бы живой человек."
              >
                <p className="v2-lead">Мы строим этот мир на трёх нерушимых принципах:</p>
              </Head>
              <div className="v2-row v2-row--3">
                {principles.map((p, i) => (
                  <R key={p.num} className="v2-cell" delay={i * 0.09}>
                    <p className="v2-index">{p.num}</p>
                    <h3>
                      <Brandify text={p.title} />
                    </h3>
                    <p>
                      <Brandify text={p.body} />
                    </p>
                  </R>
                ))}
              </div>
            </div>
          </section>

          <section className="v2-section">
            <div className="v2-wrap">
              <Head
                eyebrow="Наш план"
                title="От спасённых бюджетов"
                muted="к новой реальности"
                lead="Мы не просто стартап. Мы прокладываем маршрут в будущее, шаг за шагом."
              />
              <div className="v2-row v2-row--3">
                {roadmap.map((r, i) => (
                  <R key={r.year} className="v2-cell" delay={i * 0.09}>
                    <p className="v2-eyebrow">
                      {r.num} · {r.when}
                    </p>
                    <p className="v2-stat">{r.year}</p>
                    <h3>
                      <Brandify text={r.title} />
                    </h3>
                    <p>
                      <Brandify text={r.body} />
                    </p>
                  </R>
                ))}
              </div>
            </div>
          </section>

          <section className="v2-section">
            <div className="v2-wrap">
              <R className="v2-finale">
                <p>Мы здесь не для того, чтобы построить очередной SaaS-продукт.</p>
                <h2>Мы здесь, чтобы навсегда закрыть эпоху слепого тестирования и открыть эпоху симуляции.</h2>
                <p>
                  <Brandify text="Добро пожаловать в mimora." />
                </p>
                <div className="v2-ctas">
                  <a className="v2-btn v2-btn--red" href="https://labs.mimora.io" target="_blank" rel="noreferrer">
                    Открыть платформу
                  </a>
                  <A className="v2-btn v2-btn--line" href="/">
                    На главную
                  </A>
                </div>
              </R>
            </div>
          </section>
        </main>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
    </MotionConfig>
  )
}
