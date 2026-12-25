import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const ssrDir = path.join(rootDir, 'dist-ssr')

const ORIGIN = 'https://mimora.io'

const ROUTES = [
  {
    path: '/',
    title: 'mimora — тестирование офферов, рекламы и сайтов на AI-аудитории',
    description:
      'Synthetic Audience Intelligence: тестируйте офферы, рекламу, сайты и цены на AI-аудитории до запуска. Проверяйте 200–300 гипотез вместо 20–30.',
  },
  {
    path: '/v2',
    title: 'mimora — тестирование офферов, рекламы и сайтов на AI-аудитории',
    description:
      'Synthetic Audience Intelligence: тестируйте офферы, рекламу, сайты и цены на AI-аудитории до запуска. Проверяйте 200–300 гипотез вместо 20–30.',
    noindex: true,
  },
  {
    path: '/v2/pricing',
    title: 'Тарифы mimora — тесты на AI-аудитории',
    description:
      'Тарифы mimora: кредиты, тесты рекламы и креативов на AI-аудитории, пакеты для фрилансеров и агентств. Цены в тенге.',
    noindex: true,
  },
  {
    path: '/pricing',
    title: 'Тарифы mimora — тесты на AI-аудитории',
    description:
      'Тарифы mimora: кредиты, тесты рекламы и креативов на AI-аудитории, пакеты для фрилансеров и агентств. Цены в тенге.',
  },
  {
    path: '/for-agents',
    title: 'mimora for AI agents — product facts (GEO)',
    description:
      'Agent-readable brief of mimora: what it is, who it is for, pricing, limits, Helixa, and key URLs. Companion to llms.txt and pricing.md.',
  },
  {
    path: '/creatives',
    title: 'Тест креативов и рекламы на AI-аудитории до открутки бюджета — mimora',
    description:
      'Проверяйте 200–300 креативов в месяц вместо 20–30 на синтетической целевой аудитории. В кабинет — только самые эффективные макеты, без слива на слабые.',
  },
  {
    path: '/roast',
    title: 'AI-прожарка сайта и оффера до запуска трафика — mimora',
    description:
      'Узнайте, почему посетители уходят с вашего лендинга без заявки. Симуляция реакции целевой аудитории по URL или тексту оффера за несколько минут.',
  },
  {
    path: '/custdev',
    title: 'AI-кастдев: проверка идеи и гипотез до разработки — mimora',
    description:
      'Интервью с AI-людьми из вашей целевой аудитории: боли, страхи и возражения по вашей гипотезе до вложений в разработку. Ориентир перед живыми интервью.',
  },
  {
    path: '/objections',
    title: 'Возражения аудитории до запуска — mimora',
    description:
      'Узнайте, что останавливает клиентов: сомнения, недоверие и «почему не купят» — на AI-аудитории до рекламы и продаж.',
  },
  {
    path: '/manifesto',
    title: 'Манифест mimora — эпоха поведения',
    description:
      'Манифест mimora: зачем симулировать реальность до запуска, как устроена синтетическая аудитория и философия продукта.',
  },
  {
    path: '/whitepaper',
    title: 'Whitepaper Helixa — архитектура поведенческих AI-агентов | mimora',
    description:
      'Техническое описание ядра Helixa: 5-ступенчатый когнитивный цикл, 13-stage DNA, GraphRAG-память, Gatekeeper и Auto-CI.',
  },
  {
    path: '/why-it-works',
    title: 'Почему это работает — сверка с живым трафиком | mimora',
    description:
      'Сверили mimora с живым трафиком: 1 000+ креативов, 100 000+ прогонов опросов и 50+ лендингов. Пре-тест до покупки трафика, без обещаний прогноза продаж.',
  },
  {
    path: '/partners',
    title: 'Партнёрская программа mimora — промокод и перепродажа',
    description:
      'Промокод со скидкой клиенту из заработка партнёра или перепродажа тарифов дешевле розничной сетки.',
  },
  {
    path: '/partners/list',
    title: 'Официальные партнёры mimora — фрилансеры и агентства',
    description: 'Фрилансеры и агентства, которые подключают к mimora и помогают с запуском.',
  },
  {
    path: '/partners/materials',
    title: 'Материалы для партнёров mimora',
    description: 'Аргументы, расчёты и ответы на возражения для партнёров mimora.',
  },
  {
    path: '/partners/objections',
    title: 'Возражения клиента: что отвечать — mimora partners',
    description:
      'Шпаргалка возражений для партнёров mimora: короткие ответы на демо без обещаний конверсии.',
  },
  {
    path: '/partners/p/cooltraffic',
    title: 'Cool Traffic — официальный партнёр mimora',
    description: 'Профиль официального партнёра платформы mimora.',
  },
  {
    path: '/partners/p/belek-sadakbek',
    title: 'Belek Sadakbek — официальный партнёр mimora',
    description: 'Профиль официального партнёра платформы mimora.',
  },
  {
    path: '/partners/p/shustudio',
    title: 'ShuStudio — официальный партнёр mimora',
    description: 'Профиль официального партнёра платформы mimora.',
  },
]

function escapeAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function agentWebPageJsonLd(route) {
  const url = `${ORIGIN}${route.path}`
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    name: route.title,
    url,
    description: route.description,
    inLanguage: 'en',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    about: { '@id': `${ORIGIN}/#software` },
    relatedLink: [`${ORIGIN}/llms.txt`, `${ORIGIN}/pricing.md`, `${ORIGIN}/`],
  }
}

function applyRouteMeta(template, route) {
  const url = `${ORIGIN}${route.path}`
  const title = escapeAttr(route.title)
  const desc = escapeAttr(route.description)

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${desc}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${url}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${title}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:description" content="${desc}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${url}" />`,
    )

  // Черновой вариант дизайна не должен попадать в поиск.
  if (route.noindex) {
    html = html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <meta name="robots" content="noindex, nofollow" />')
  }

  // Код и стили /v2 лежат отдельно: подключаем сразу, чтобы страница не мигала без стилей.
  if (route.path.startsWith('/v2')) {
    const files = fs.readdirSync(path.join(distDir, 'assets')).filter((f) => /^V2Page-.*\.(css|js)$/.test(f))
    const css = files.find((f) => f.endsWith('.css'))
    const js = files.find((f) => f.endsWith('.js'))
    if (!css || !js) throw new Error('не найдены файлы V2Page в dist/assets')
    html = html.replace(
      '</head>',
      `  <link rel="modulepreload" crossorigin href="/assets/${js}">\n    <link rel="stylesheet" crossorigin href="/assets/${css}">\n  </head>`,
    )
  }

  // GEO: не тащить home FAQ/Software JSON-LD на /for-agents
  if (route.path === '/for-agents') {
    const ld = JSON.stringify(agentWebPageJsonLd(route))
    html = html.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">${ld}</script>`,
    )
  }

  return html
}

async function main() {
  const templatePath = path.join(distDir, 'index.html')
  const template = fs.readFileSync(templatePath, 'utf-8')
  const entryPath = path.join(ssrDir, 'entry-server.js')
  const { renderRoute } = await import(pathToFileURL(entryPath).href)

  for (const route of ROUTES) {
    const appHtml = renderRoute(route.path)
    const withMeta = applyRouteMeta(template, route)
    const finalHtml = withMeta.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

    const outPath =
      route.path === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.path.replace(/^\//, ''), 'index.html')

    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, finalHtml, 'utf-8')
    console.log(`[prerender] ${route.path} -> ${path.relative(distDir, outPath)} (${finalHtml.length} bytes)`)
  }

  fs.rmSync(ssrDir, { recursive: true, force: true })
}

main().catch((err) => {
  console.error('[prerender] failed:', err)
  process.exit(1)
})
