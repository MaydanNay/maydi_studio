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
      import { renderPricingMarkdown, renderLlmsPricingSection } from ${JSON.stringify(pathToFileURL(tsPath).href)};
      process.stdout.write(JSON.stringify({
        pricingMd: renderPricingMarkdown(),
        llmsSection: renderLlmsPricingSection(),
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

function main() {
  const { pricingMd, llmsSection } = loadAgentFacts()

  const pricingPath = path.join(publicDir, 'pricing.md')
  fs.writeFileSync(pricingPath, pricingMd, 'utf-8')
  console.log(`[generate-agent-facts] ${path.relative(rootDir, pricingPath)}`)

  const llmsPath = path.join(publicDir, 'llms.txt')
  const llms = fs.readFileSync(llmsPath, 'utf-8')
  const pricingRe = /## Тарифы[\s\S]*?(?=\n## Технология\n)/
  if (!pricingRe.test(llms)) {
    throw new Error('[generate-agent-facts] llms.txt pricing section not found')
  }
  fs.writeFileSync(llmsPath, llms.replace(pricingRe, llmsSection), 'utf-8')
  console.log(`[generate-agent-facts] ${path.relative(rootDir, llmsPath)} (pricing block)`)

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
