/**
 * Пишет public/pricing.md и обновляет блок тарифов в public/llms.txt
 * из src/lib/agentFacts.ts (цифры ← partnerPricing).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { spawnSync } from 'node:child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const publicDir = path.join(rootDir, 'public')

function loadAgentFacts() {
  const tsPath = path.join(rootDir, 'src/lib/agentFacts.ts')
  const result = spawnSync(
    process.execPath,
    [
      '--experimental-strip-types',
      '--input-type=module',
      '-e',
      `
      import { renderPricingMarkdown, renderLlmsPricingSection, renderLlmsCreditsSection } from ${JSON.stringify(pathToFileURL(tsPath).href)};
      process.stdout.write(JSON.stringify({
        pricingMd: renderPricingMarkdown(),
        llmsPricing: renderLlmsPricingSection(),
        llmsCredits: renderLlmsCreditsSection(),
      }));
    `,
    ],
    { encoding: 'utf-8', cwd: rootDir },
  )
  if (result.status !== 0) {
    console.error(result.stderr || result.stdout)
    throw new Error('[generate-agent-facts] failed to import agentFacts.ts')
  }
  return JSON.parse(result.stdout)
}

function replaceSection(src, startHeading, nextHeading, replacement) {
  const re = new RegExp(
    `## ${startHeading}[\\s\\S]*?(?=\\n## ${nextHeading}\\n)`,
  )
  if (!re.test(src)) {
    throw new Error(`[generate-agent-facts] llms.txt section «${startHeading}» not found`)
  }
  return src.replace(re, replacement)
}

function main() {
  const { pricingMd, llmsPricing, llmsCredits } = loadAgentFacts()

  const pricingPath = path.join(publicDir, 'pricing.md')
  fs.writeFileSync(pricingPath, pricingMd, 'utf-8')
  console.log(`[generate-agent-facts] ${path.relative(rootDir, pricingPath)}`)

  const llmsPath = path.join(publicDir, 'llms.txt')
  let llms = fs.readFileSync(llmsPath, 'utf-8')
  llms = replaceSection(llms, 'Тарифы', 'Ориентиры по кредитам', llmsPricing)
  llms = replaceSection(llms, 'Ориентиры по кредитам', 'Технология', llmsCredits)
  // bump last-updated line if present
  const today = new Date().toISOString().slice(0, 10)
  if (/^Last-updated: .+$/m.test(llms)) {
    llms = llms.replace(/^Last-updated: .+$/m, `Last-updated: ${today}`)
  } else {
    llms = `${llms.trimEnd()}\n\nLast-updated: ${today}\n`
  }
  fs.writeFileSync(llmsPath, llms, 'utf-8')
  console.log(`[generate-agent-facts] ${path.relative(rootDir, llmsPath)} (pricing + credits)`)

  const wellKnownDir = path.join(publicDir, '.well-known')
  fs.mkdirSync(wellKnownDir, { recursive: true })
  fs.writeFileSync(
    path.join(wellKnownDir, 'llms.txt'),
    `# Canonical agent brief

See https://mimora.io/llms.txt
Also: https://mimora.io/for-agents · https://mimora.io/pricing.md
`,
    'utf-8',
  )
  console.log('[generate-agent-facts] public/.well-known/llms.txt')
}

main()
