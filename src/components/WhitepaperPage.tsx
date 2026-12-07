import { Brandify } from './Brand'
import { FadeUp, LineReveal } from './MotionText'
import { appHref, navigate } from '../lib/nav'

const memoryLayers = [
  {
    layer: 'Meta & Status',
    db: 'PostgreSQL',
    stores: 'Ключи, системные настройки, статусы стадий генерации, сырой JSON-слепок DNA.',
    role: 'Оркестрация бэкенда и воспроизводимость профиля.',
  },
  {
    layer: 'Semantic & Logic',
    db: 'Neo4j (Graph)',
    stores: 'Жёсткие факты, социальные связи, организации, локации, владение объектами.',
    role: 'Multi-hop логический вывод за миллисекунды и нулевые галлюцинации по фактам.',
  },
  {
    layer: 'Episodic & Emotion',
    db: 'Qdrant (Vector)',
    stores: 'Воспоминания, впечатления, прошлые диалоги, эмоциональные эпизоды и стиль речи.',
    role: 'Ассоциативное мышление и сохранение индивидуальной манеры реакции.',
  },
] as const

const lifecycleStages = [
  {
    num: '01',
    title: 'Soul Generation',
    body: 'Закладывается психологическое ядро: имя, возраст, демография, роль, MBTI, модель Big Five (OCEAN), Dark Triad и профиль когнитивных искажений (Cognitive Bias Engine).',
  },
  {
    num: '02',
    title: 'Vessel Manifestation',
    body: 'Формируется внешнее проявление и стиль агента для отображения в среде симуляции, а текстовое описание образа индексируется в векторную память.',
  },
  {
    num: '03',
    title: 'Lifecycle & Knowledge Graph',
    body: 'Генерируется развёрнутая биография, ключевые события прошлого и распорядок дня. Knowledge Extractor превращает биографию в эпизоды (Qdrant) и связи в графе (Neo4j).',
  },
  {
    num: '04',
    title: 'Goal-Driven Planning',
    body: 'Агент получает дерево целей (Life Goal и текущие мотивы). Любая реакция фильтруется не только через внешний стимул, но и через то, чего агент хочет достичь.',
  },
] as const

const cognitiveSteps = [
  {
    num: '01',
    name: 'Context Assembly',
    desc: 'Гибридный retrieval: Cypher-запрос к Neo4j (соседи 1–2 уровня, факты) + семантический поиск по прошлым эпизодам и эмоциям в Qdrant.',
  },
  {
    num: '02',
    name: 'Rational Proposal',
    desc: 'Формирование идеально логичного ответа — так, как в этой ситуации «должна» была бы поступить обычная модель.',
  },
  {
    num: '03',
    name: 'Bias & Friction Filter',
    desc: 'Модификация решения через призму когнитивных искажений, отношения к деньгам, уровня энергии и предубеждений агента.',
  },
  {
    num: '04',
    name: 'Inner Monologue',
    desc: 'Генерация скрытых размышлений, где агент взвешивает сомнения, риски и оправдывает свои слабости до публичного действия.',
  },
  {
    num: '05',
    name: 'Final Action',
    desc: 'Итоговая публичная реакция в ленте симуляции или решение промолчать, если стимул не прошёл порог интереса (Gatekeeper).',
  },
] as const

const autoCiModules = [
  {
    num: '01',
    name: 'Psychological Audit',
    desc: 'Проверка соответствия ответов психологическому профилю Big Five (OCEAN).',
    metric: 'consistency_score',
  },
  {
    num: '02',
    name: 'Knowledge Exam',
    desc: 'Тест на точное знание фактов собственной биографии и жизненного контекста.',
    metric: 'exam_score',
  },
  {
    num: '03',
    name: 'Stress Test',
    desc: 'Атака на психологические триггеры для проверки устойчивости и реалистичности реакций.',
    metric: 'resilience_score',
  },
  {
    num: '04',
    name: 'Behavioral Economics',
    desc: 'Симуляция игры «Ультиматум» ($900/$100) для калибровки реакции на цену, выгоду и справедливость.',
    metric: 'fairness_sensitivity',
  },
  {
    num: '05',
    name: 'Theory of Mind (ToM)',
    desc: 'Тест на информационную асимметрию («Корпоративная Салли-Энн») и понимание намерений других.',
    metric: 'tom_awareness',
  },
] as const

const modelTiers = [
  {
    tier: 'Tier 1 · Генератор',
    role: 'Массовая генерация психологии, биографии, распорядка дня и планов.',
  },
  {
    tier: 'Tier 2 · Аудитор',
    role: 'Глубокое интервью, психологический аудит и стресс-тестирование агента.',
  },
  {
    tier: 'Tier 3 · Судья',
    role: 'Консенсус-синтез: анализ 3 параллельных генераций и сборка эталонной версии.',
  },
  {
    tier: 'Tier 4 · Failsafe',
    role: 'Резервный контур для гарантированного извлечения валидного JSON.',
  },
] as const

const apiEndpoints = [
  {
    method: 'POST',
    path: '/api/v1/agents/{agent_id}/action',
    desc: 'Brain API: принимает стимул и контекст, возвращает реакцию со ссылками на узлы графа и эпизоды памяти.',
  },
  {
    method: 'POST',
    path: '/agents/{agent_id}/memory/stream',
    desc: 'Memory Stream: потоковая запись событий симуляции в Qdrant и обновление связей в Neo4j.',
  },
  {
    method: 'GET',
    path: '/api/v1/agents/{agent_id}/export',
    desc: 'DNA Export: возвращает полный JSON-профиль ДНК агента для внешних систем.',
  },
  {
    method: 'GET',
    path: '/api/v1/agents/{agent_id}/graph',
    desc: 'Graph Visualization: отдаёт подграф знаний и социальных связей для визуализации в симуляции.',
  },
] as const

const domains = [
  {
    title: 'Маркетинг и реклама',
    body: 'Проверка креативов, заголовков и лендингов до запуска трафика: где теряется доверие и почему баннер пролистывают.',
  },
  {
    title: 'E-commerce и прайсинг',
    body: 'Тест карточек товара, ценовых вилок и условий оффера глазами сегмента с реальным отношением к деньгам.',
  },
  {
    title: 'Product и UX',
    body: 'Прогон сценариев, онбординга и новых концептов до разработки на агентах с разным уровнем цифровой грамотности.',
  },
  {
    title: 'HR, Email и CRM',
    body: 'Оценка текстов вакансий, рассылок и скриптов продаж: где коммуникация давит, путает или игнорируется Gatekeeper.',
  },
] as const

/** Страница /whitepaper: техническая архитектура ядра Helixa на сайте mimora.io. */
export function WhitepaperPage() {
  return (
    <div className="pt-20 md:pt-24">
      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[58rem] px-5 py-16 md:px-8 md:py-24">
          <FadeUp delay={0.04}>
            <p className="mb-5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.24em] text-[#6b6b6b]">
              [ Whitepaper · Helixa Core · Neuro-Symbolic Engine ]
            </p>
          </FadeUp>

          <h1 className="mb-6 font-sans text-[clamp(1.9rem,4.6vw,3.6rem)] font-medium uppercase leading-[1.04] tracking-[0.03em] text-[#111111]">
            <LineReveal delay={0.06}>Архитектура поведенческих AI-агентов</LineReveal>
          </h1>

          <FadeUp delay={0.12}>
            <div className="max-w-[46rem] space-y-4 font-sans text-[14px] font-medium leading-[1.7] text-[#111111]/85 md:text-[16px]">
              <p>
                <strong>Helixa</strong> — проприетарное AI-ядро генерации и верификации цифровых
                личностей внутри <Brandify text="mimora" />.
              </p>
              <p className="font-normal text-[#111111]/75">
                Обычная LLM по промпту «представь, что ты клиент» даёт усреднённое вежливое мнение и
                не помнит связей. Helixa строит нейро-символьного агента: жёсткие факты и социальные
                связи лежат в графе знаний, эмоциональный опыт — в векторной памяти, а каждая реакция
                проходит 5-ступенчатый когнитивный цикл и 5-модульную верификацию качества.
              </p>
            </div>
          </FadeUp>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
          <header className="mb-10 max-w-[46rem]">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              01 · Гибридная память (Hybrid GraphRAG)
            </p>
            <h2 className="mb-4 font-sans text-[clamp(1.4rem,3.2vw,2.4rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              Почему одного вектора недостаточно
            </h2>
            <p className="font-sans text-[14px] leading-[1.65] text-[#111111]/80">
              Чистая векторная БД хорошо находит похожие эмоции и тексты, но не умеет делать точный
              многошаговый логический вывод (multi-hop reasoning) и часто теряет факты. Helixa
              разделяет память на три слоя и объединяет их в каждом запросе.
            </p>
          </header>

          <div className="overflow-x-auto border border-[#111111] bg-[#f3f3f3]">
            <table className="w-full min-w-[640px] border-collapse text-left font-sans text-[12px] md:text-[13px]">
              <thead>
                <tr className="border-b border-[#111111] bg-[#111111] text-[#f2f2f2]">
                  <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">Слой</th>
                  <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">Хранилище</th>
                  <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">Что хранит</th>
                  <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">Задача</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d6d6d6] text-[#111111]">
                {memoryLayers.map((m) => (
                  <tr key={m.layer}>
                    <td className="px-4 py-3.5 font-medium">{m.layer}</td>
                    <td className="px-4 py-3.5 font-[family-name:var(--font-jetbrains)] text-[11px]">
                      {m.db}
                    </td>
                    <td className="px-4 py-3.5 text-[#111111]/80">{m.stores}</td>
                    <td className="px-4 py-3.5 text-[#111111]/80">{m.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
          <header className="mb-10 max-w-[46rem]">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              02 · Создание личности (13-stage DNA)
            </p>
            <h2 className="mb-4 font-sans text-[clamp(1.4rem,3.2vw,2.4rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              От психологического ядра до дерева целей
            </h2>
            <p className="font-sans text-[14px] leading-[1.65] text-[#111111]/80">
              Каждый агент проходит многоступенчатый пайплайн инициализации, где психология,
              внешность, биография и социальный граф связываются в единый профиль.
            </p>
          </header>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
            {lifecycleStages.map((s) => (
              <article
                key={s.num}
                className="flex min-h-[230px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5"
              >
                <div>
                  <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
                    {s.num}
                  </p>
                  <h3 className="mb-3 font-sans text-[14px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                    {s.title}
                  </h3>
                </div>
                <p className="font-sans text-[12px] leading-[1.6] text-[#111111]/80 md:text-[13px]">
                  {s.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
          <header className="mb-10 max-w-[46rem]">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              03 · Когнитивный цикл
            </p>
            <h2 className="mb-4 font-sans text-[clamp(1.4rem,3.2vw,2.4rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              5 шагов до каждой реакции
            </h2>
            <p className="font-sans text-[14px] leading-[1.65] text-[#111111]/80">
              Любой стимул — баннер, оффер, цена или реакция другого участника — проходит через
              5-ступенчатый цикл рассуждений, а не генерируется «в один проход».
            </p>
          </header>

          <div className="grid gap-3 md:grid-cols-5">
            {cognitiveSteps.map((step) => (
              <article
                key={step.num}
                className="flex flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5"
              >
                <div>
                  <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
                    {step.num}
                  </p>
                  <h3 className="mb-3 font-sans text-[13px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                    {step.name}
                  </h3>
                </div>
                <p className="font-sans text-[12px] leading-[1.6] text-[#111111]/80">{step.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="page-grid relative z-10 py-16 md:py-24">
          <div className="mb-8 px-5 md:col-span-2 md:mb-0 md:px-8">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              04 · Динамика симуляции
            </p>
            <h2 className="max-w-[18ch] font-sans text-[clamp(1.4rem,3vw,2.2rem)] font-medium uppercase leading-[1.1] tracking-[0.04em] text-[#111111]">
              Синхронизация памяти, Gatekeeper и Brand DNA
            </h2>
          </div>

          <div className="space-y-4 px-5 md:col-span-2 md:px-6 md:pr-8">
            <div className="border border-[#111111] bg-[#f3f3f3] p-5 md:p-6">
              <h3 className="mb-2 font-sans text-[14px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                Обновление памяти в реальном времени (Qdrant → Neo4j)
              </h3>
              <p className="font-sans text-[13px] leading-[1.65] text-[#111111]/80">
                Каждое событие симуляции через <code>Episodic Flash</code> мгновенно записывается в
                Qdrant, а <code>Knowledge Extractor</code> (Structured Output) извлекает новые
                сущности и обновляет связи в Neo4j. В симуляции агенты помнят прошлое и реагируют
                на комментарии других участников как социальная толпа.
              </p>
            </div>

            <div className="border border-[#111111] bg-[#f3f3f3] p-5 md:p-6">
              <h3 className="mb-2 font-sans text-[14px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                Gatekeeper и Brand DNA
              </h3>
              <p className="font-sans text-[13px] leading-[1.65] text-[#111111]/80">
                Алгоритм Gatekeeper отсеивает агентов, которым стимул неинтересен: нерелевантный
                респондент может просто пролистнуть или промолчать. Контекст бренда (ЦА, тон,
                оффер) хранится отдельно в <strong>Brand DNA</strong> и не смешивается с
                психологией самих агентов.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
          <header className="mb-10 max-w-[46rem]">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              05 · Continuous Intelligence (Auto-CI)
            </p>
            <h2 className="mb-4 font-sans text-[clamp(1.4rem,3.2vw,2.4rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              5-модульная верификация личности
            </h2>
            <p className="font-sans text-[14px] leading-[1.65] text-[#111111]/80">
              Перед допуском в симуляцию каждый агент проходит автоматический «полиграф» из 5
              модулей (по 20% веса в итоговом <code>ci_score</code>). Порог допуска —{' '}
              <code>ci_score ≥ 80</code> при лимите до 3 итераций доработки (
              <code>max_refinements = 3</code>).
            </p>
          </header>

          <div className="overflow-x-auto border border-[#111111] bg-[#f3f3f3]">
            <table className="w-full min-w-[600px] border-collapse text-left font-sans text-[12px] md:text-[13px]">
              <thead>
                <tr className="border-b border-[#111111] bg-[#111111] text-[#f2f2f2]">
                  <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">#</th>
                  <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">Модуль</th>
                  <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">Что проверяет</th>
                  <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">Метрика</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d6d6d6] text-[#111111]">
                {autoCiModules.map((m) => (
                  <tr key={m.num}>
                    <td className="px-4 py-3 font-[family-name:var(--font-jetbrains)] text-[11px] text-[#6b6b6b]">
                      {m.num}
                    </td>
                    <td className="px-4 py-3 font-medium">{m.name}</td>
                    <td className="px-4 py-3 text-[#111111]/80">{m.desc}</td>
                    <td className="px-4 py-3 font-[family-name:var(--font-jetbrains)] text-[11px]">
                      {m.metric}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
          <header className="mb-10 max-w-[46rem]">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              06 · Multi-LLM Оркестрация и обслуживание
            </p>
            <h2 className="mb-4 font-sans text-[clamp(1.4rem,3.2vw,2.4rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              4-уровневый роутинг моделей и консенсус
            </h2>
            <p className="font-sans text-[14px] leading-[1.65] text-[#111111]/80">
              Разные задачи в пайплайне решаются моделями разных классов. Для критичных этапов
              включается режим консенсуса: 3 параллельные генерации оцениваются моделью-судьёй.
            </p>
          </header>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
            {modelTiers.map((t) => (
              <article key={t.tier} className="border border-[#111111] bg-[#f3f3f3] p-5">
                <h3 className="mb-3 font-[family-name:var(--font-jetbrains)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#111111]">
                  {t.tier}
                </h3>
                <p className="font-sans text-[12px] leading-[1.6] text-[#111111]/80 md:text-[13px]">
                  {t.role}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-6 border border-[#111111] bg-[#f3f3f3] p-5 md:p-6">
            <h3 className="mb-2 font-sans text-[14px] font-medium uppercase tracking-[0.04em] text-[#111111]">
              Фоновый цикл обслуживания (<code>run_maintenance_cycle</code>)
            </h3>
            <p className="font-sans text-[13px] leading-[1.65] text-[#111111]/80">
              Воркер периодически сканирует граф знаний в Neo4j на целостность связей и выполняет
              дедупликацию эпизодических воспоминаний в Qdrant, чтобы память агента не деградировала
              при длительных симуляциях.
            </p>
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
          <header className="mb-10 max-w-[46rem]">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              07 · API и экспорт
            </p>
            <h2 className="mb-4 font-sans text-[clamp(1.4rem,3.2vw,2.4rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              Интерфейс интеграции с симуляцией
            </h2>
          </header>

          <div className="space-y-3">
            {apiEndpoints.map((ep) => (
              <div
                key={ep.path}
                className="grid gap-2 border border-[#111111] bg-[#f3f3f3] p-5 md:grid-cols-[22rem_1fr] md:items-center md:gap-8"
              >
                <p className="font-[family-name:var(--font-jetbrains)] text-[11px] text-[#111111]">
                  <span className="mr-2 bg-[#111111] px-1.5 py-0.5 text-[10px] text-[#f2f2f2]">
                    {ep.method}
                  </span>
                  {ep.path}
                </p>
                <p className="font-sans text-[13px] leading-[1.6] text-[#111111]/80">{ep.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
          <header className="mb-10 max-w-[46rem]">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              08 · Применение и стек
            </p>
            <h2 className="mb-4 font-sans text-[clamp(1.4rem,3.2vw,2.4rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              Где используется ядро
            </h2>
          </header>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
            {domains.map((d) => (
              <article key={d.title} className="border border-[#111111] bg-[#f3f3f3] p-5">
                <h3 className="mb-3 font-sans text-[14px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                  {d.title}
                </h3>
                <p className="font-sans text-[12px] leading-[1.6] text-[#111111]/80 md:text-[13px]">
                  {d.body}
                </p>
              </article>
            ))}
          </div>

          <p className="mt-6 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.14em] text-[#6b6b6b]">
            Стек: FastAPI · Arq (Redis) · PostgreSQL · Qdrant · Neo4j · Multi-LLM Orchestration
          </p>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[48rem] px-5 py-20 text-center md:px-8 md:py-24">
          <h2 className="font-[family-name:var(--font-brand)] text-[clamp(1.4rem,3vw,2.2rem)] font-medium leading-[1.2] tracking-[-0.02em] text-[#111111]">
            Проверьте, как AI-аудитория отреагирует на ваш оффер
          </h2>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={appHref('/roast#ai-roaster')}
              onClick={(e) => {
                e.preventDefault()
                navigate('/roast#ai-roaster')
              }}
              className="inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85"
            >
              Запустить AI-прожарку
            </a>
            <a
              href={appHref('/manifesto')}
              onClick={(e) => {
                e.preventDefault()
                navigate('/manifesto')
              }}
              className="inline-flex items-center justify-center border border-[#111111] bg-transparent px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]"
            >
              Читать манифест
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
