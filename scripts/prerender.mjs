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
      'Synthetic Audience Intelligence: тестируй офферы, рекламу, сайты и цены на AI-аудитории до запуска. Проверяй 200–300 гипотез вместо 20–30.',
    chunk: 'src/v2/V2Page.tsx',
  },
  {
    path: '/v1',
    title: 'mimora — тестирование офферов, рекламы и сайтов на AI-аудитории',
    description:
      'Synthetic Audience Intelligence: тестируй офферы, рекламу, сайты и цены на AI-аудитории до запуска. Проверяй 200–300 гипотез вместо 20–30.',
    noindex: true,
  },
  {
    path: '/v1/pricing',
    title: 'Тарифы mimora — тесты на AI-аудитории',
    description:
      'Тарифы mimora: кредиты, тесты рекламы и креативов на AI-аудитории, пакеты для фрилансеров и агентств. Цены в тенге.',
    noindex: true,
  },
  {
    path: '/terms',
    title: 'Публичная оферта — mimora',
    description:
      'Публичная оферта ТОО «Mimora»: предмет договора, цены в тенге, порядок оплаты, возврат и реквизиты.',
    chunk: 'src/v2/LegalPage.tsx',
  },
  {
    path: '/payment',
    title: 'Оплата и возврат — mimora',
    description:
      'Как оплатить mimora: карты и безнал в тенге, порядок заказа, сроки, отмена, замена и возврат, реквизиты.',
    chunk: 'src/v2/LegalPage.tsx',
  },
  {
    path: '/privacy',
    title: 'Конфиденциальность — mimora',
    description:
      'Какие данные собирает mimora, как использует и защищает, кому передаёт и какие у тебя права.',
    chunk: 'src/v2/LegalPage.tsx',
  },
  {
    path: '/pricing',
    title: 'Тарифы mimora — тесты на AI-аудитории',
    description:
      'Тарифы mimora: кредиты, тесты рекламы и креативов на AI-аудитории, пакеты для фрилансеров и агентств. Цены в тенге.',
    chunk: 'src/v2/V2Page.tsx',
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
      'Проверяй 200–300 креативов в месяц вместо 20–30 на синтетической целевой аудитории. В кабинет — только самые эффективные макеты, без слива на слабые.',
    chunk: 'src/v2/V2Landing.tsx',
  },
  {
    path: '/roast',
    title: 'AI-прожарка сайта и оффера до запуска трафика — mimora',
    description:
      'Узнай, почему посетители уходят с твоего лендинга без заявки. Симуляция реакции целевой аудитории по URL или тексту оффера за несколько минут.',
    chunk: 'src/v2/V2Landing.tsx',
  },
  {
    path: '/custdev',
    title: 'AI-кастдев: проверка идеи и гипотез до разработки — mimora',
    description:
      'Интервью с AI-людьми из твоей целевой аудитории: боли, страхи и возражения по твоей гипотезе до вложений в разработку. Ориентир перед живыми интервью.',
    chunk: 'src/v2/V2Landing.tsx',
  },
  {
    path: '/objections',
    title: 'Возражения аудитории до запуска — mimora',
    description:
      'Узнай, что останавливает клиентов: сомнения, недоверие и «почему не купят» — на AI-аудитории до рекламы и продаж.',
    chunk: 'src/v2/V2Landing.tsx',
  },
  {
    path: '/manifesto',
    title: 'Манифест mimora — эпоха поведения',
    description:
      'Манифест mimora: зачем симулировать реальность до запуска, как устроена синтетическая аудитория и философия продукта.',
    chunk: 'src/v2/V2Manifesto.tsx',
  },
  {
    path: '/whitepaper',
    title: 'Whitepaper Helixa — архитектура поведенческих AI-агентов | mimora',
    description:
      'Техническое описание ядра Helixa: 5-ступенчатый когнитивный цикл, 13-stage DNA, GraphRAG-память, Gatekeeper и Auto-CI.',
    chunk: 'src/v2/V2Whitepaper.tsx',
  },
  {
    path: '/why-it-works',
    title: 'Почему это работает — сверка с живым трафиком | mimora',
    description:
      'Сверили mimora с живым трафиком: 1 000+ креативов, 150 000+ реальных опросов и решений и 50+ лендингов. Пре-тест до покупки трафика, без обещаний прогноза продаж.',
    chunk: 'src/v2/V2WhyItWorks.tsx',
  },
  {
    path: '/partners',
    title: 'Партнёрская программа mimora — промокод и перепродажа',
    description:
      'Промокод со скидкой клиенту из заработка партнёра или перепродажа тарифов дешевле розничной сетки.',
    chunk: 'src/v2/V2Partners.tsx',
  },
  {
    path: '/partners/list',
    title: 'Официальные партнёры mimora — фрилансеры и агентства',
    description: 'Фрилансеры и агентства, которые подключают к mimora и помогают с запуском.',
    chunk: 'src/v2/V2PartnerPages.tsx',
  },
  {
    path: '/partners/materials',
    title: 'Материалы для партнёров mimora',
    description: 'Аргументы, расчёты и ответы на возражения для партнёров mimora.',
    chunk: 'src/v2/V2PartnerPages.tsx',
  },
  {
    path: '/partners/objections',
    title: 'Возражения клиента: что отвечать — mimora partners',
    description:
      'Шпаргалка возражений для партнёров mimora: короткие ответы на демо без обещаний конверсии.',
    chunk: 'src/v2/V2PartnerPages.tsx',
  },
  {
    path: '/partners/p/cooltraffic',
    title: 'Cool Traffic — официальный партнёр mimora',
    description: 'Профиль официального партнёра платформы mimora.',
    chunk: 'src/v2/V2PartnerPages.tsx',
  },
  {
    path: '/partners/p/origanima-studio',
    title: 'Origanima Studio — официальный партнёр mimora',
    description: 'Профиль официального партнёра платформы mimora.',
    chunk: 'src/v2/V2PartnerPages.tsx',
  },
  {
    path: '/partners/p/shustudio',
    title: 'ShuStudio — официальный партнёр mimora',
    description: 'Профиль официального партнёра платформы mimora.',
    chunk: 'src/v2/V2PartnerPages.tsx',
  },
]

/** Ссылки на код и стили страницы, которых ещё нет в общем шаблоне. */
function chunkLinks(entry) {
  const manifest = JSON.parse(fs.readFileSync(path.join(distDir, '.vite', 'manifest.json'), 'utf-8'))
  const js = new Set()
  const css = new Set()
  const walk = (key) => {
    const item = manifest[key]
    if (!item) throw new Error(`нет ${key} в manifest`)
    if (item.isEntry || js.has(item.file)) return
    js.add(item.file)
    for (const file of item.css ?? []) css.add(file)
    for (const dep of item.imports ?? []) walk(dep)
  }
  walk(entry)
  return [
    ...[...js].map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`),
    ...[...css].map((f) => `<link rel="stylesheet" crossorigin href="/${f}">`),
  ]
}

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

/** Старые ссылки ведут на постоянные адреса: черновик нового дизайна /v2 и переименованный партнёр. */
const MOVED = {
  '/v2': '/',
  '/v2/pricing': '/pricing',
  '/partners/p/belek-sadakbek': '/partners/p/origanima-studio',
}

function movedPage(to) {
  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <title>mimora</title>
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="${ORIGIN}${to}" />
    <script>location.replace('${to}' + location.search + location.hash)</script>
    <noscript><meta http-equiv="refresh" content="0; url=${to}" /></noscript>
  </head>
  <body><a href="${to}">mimora.io</a></body>
</html>
`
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

  // Старая версия сайта (/v1) не должна дублировать главную в поиске.
  if (route.noindex) {
    html = html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <meta name="robots" content="noindex, nofollow" />')
  }

  // Код и стили нового дизайна лежат отдельно: подключаем сразу, чтобы страница не мигала без стилей.
  if (route.chunk) {
    html = html.replace('</head>', `  ${chunkLinks(route.chunk).join('\n    ')}\n  </head>`)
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

  for (const [from, to] of Object.entries(MOVED)) {
    const outPath = path.join(distDir, from.slice(1), 'index.html')
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, movedPage(to), 'utf-8')
    console.log(`[prerender] ${from} => ${to}`)
  }

  fs.rmSync(ssrDir, { recursive: true, force: true })
  fs.rmSync(path.join(distDir, '.vite'), { recursive: true, force: true })
}

main().catch((err) => {
  console.error('[prerender] failed:', err)
  process.exit(1)
})
