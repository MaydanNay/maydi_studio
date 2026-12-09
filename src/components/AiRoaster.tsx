import { useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, X, Plus } from 'lucide-react'
import { type LeadContext } from '../lib/leads'
import { track } from '../lib/analytics'
import { loadRoastSession, saveRoastSession } from '../lib/roastStorage'
import { RoastResultModal } from './RoastResultModal'
import { WordReveal, Reveal } from './MotionText'

type RoastObjection = {
  id: string
  title: string
  severity: 'HIGH' | 'MED' | 'LOW'
  detail: string
}

type RoastResponse = {
  objections: RoastObjection[]
  source: string
  mode?: 'standard' | 'wow'
  engine?: string
}

type BuyerRole =
  | 'CEO'
  | 'CFO'
  | 'CTO'
  | 'CMO'
  | 'Head of Sales'
  | 'Head of Marketing'
  | 'Founder'
  | 'Other'

type IcpContext = {
  niche?: string
  buyer_role?: BuyerRole
  avg_check?: string
}

type AiRoasterProps = {
  /** Показать блок в модальном окне (кнопка «AI-прожарка» в шапке). */
  modal?: boolean
  onClose?: () => void
  onBookCall: (ctx?: LeadContext) => void
}

const BUYER_ROLES: Array<BuyerRole | ''> = [
  '',
  'CEO',
  'CFO',
  'CTO',
  'CMO',
  'Head of Sales',
  'Head of Marketing',
  'Founder',
  'Other',
]

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''
const ROAST_URL = API_BASE
  ? `${API_BASE}/api/v1/tools/roast`
  : '/api/v1/tools/roast'
const CLIENT_TIMEOUT_MS = 90_000

const CONNECTION_ERROR = 'Нет соединения с сервером. Проверьте интернет и попробуйте ещё раз.'
const UPSTREAM_ERROR = 'Не получилось запустить прожарку. Попробуйте ещё раз через минуту.'
const GENERIC_ERROR = 'Не получилось запустить прожарку. Попробуйте ещё раз.'
const ABORTED_ERROR = 'Запрос отменён.'
const TOO_LARGE_ERROR = 'Файл слишком большой. Загрузите картинку до 20 МБ.'
const RATE_LIMIT_ERROR = 'Слишком много запусков за короткое время. Попробуйте позже.'

const ROAST_IMAGE_MAX_SIDE = 2000
const ROAST_IMAGE_MAX_UPLOAD_BYTES = 20 * 1024 * 1024

const SCAN_URL = [
  '> mimora_roast_engine // initializing...',
  '> url_normalize // validating target & SSRF guards...',
  '> jina_reader // fetching DOM structure for target...',
  '> facts_pass // extracting offer / price / proof / CTA...',
  '> icp_matrix // locking buyer persona...',
  '> roast_pass // scoring conversion blockers...',
  '> quality_gate // quotes + axis diversity check...',
] as const

const SCAN_COPY = [
  '> mimora_roast_engine // initializing...',
  '> offer_parser // ingesting direct offer copy...',
  '> facts_pass // extracting offer / price / proof / CTA...',
  '> icp_matrix // locking buyer persona...',
  '> roast_pass // scoring conversion blockers...',
  '> quality_gate // quotes + axis diversity check...',
] as const

const URL_LIKE_RE =
  /^(https?:\/\/|(?:www\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+(?:[/:?#].*)?)$/i

class RoastRequestError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RoastRequestError'
  }
}

function looksLikeUrl(value: string): boolean {
  return URL_LIKE_RE.test(value.trim())
}

function normalizeObjection(raw: unknown, index: number): RoastObjection | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const title = String(item.title ?? '').trim()
  const detail = String(item.detail ?? '').trim()
  if (!title || !detail) return null

  const severityRaw = String(item.severity ?? 'MED').trim().toUpperCase()
  const severity: RoastObjection['severity'] =
    severityRaw === 'HIGH' ? 'HIGH' : severityRaw === 'LOW' ? 'LOW' : 'MED'

  const idNum = Number(item.id)
  const id =
    Number.isFinite(idNum) && idNum > 0
      ? String(idNum).padStart(2, '0')
      : String(item.id ?? '').trim() || String(index + 1).padStart(2, '0')

  return { id, title, severity, detail }
}

async function roastOffer(
  input: string,
  signal: AbortSignal,
  icp?: IcpContext,
  mode: 'standard' | 'wow' = 'standard',
  imageDataUrl?: string | null,
): Promise<RoastResponse> {
  const body: {
    input: string
    icp?: IcpContext
    mode: 'standard' | 'wow'
    image?: string
  } = { input, mode }
  if (icp && (icp.niche || icp.buyer_role || icp.avg_check)) {
    body.icp = icp
  }
  if (imageDataUrl) {
    body.image = imageDataUrl
  }

  let res: Response
  try {
    res = await fetch(ROAST_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new RoastRequestError(ABORTED_ERROR)
    }
    throw new RoastRequestError(CONNECTION_ERROR)
  }

  if (!res.ok) {
    if (res.status === 413) {
      throw new RoastRequestError(TOO_LARGE_ERROR)
    }
    if (res.status === 429) {
      throw new RoastRequestError(RATE_LIMIT_ERROR)
    }
    if (res.status === 502 || res.status === 503 || res.status === 504) {
      throw new RoastRequestError(UPSTREAM_ERROR)
    }
    throw new RoastRequestError(GENERIC_ERROR)
  }

  const data = (await res.json()) as Partial<RoastResponse>
  const objections = (data.objections ?? [])
    .map((obj, i) => normalizeObjection(obj, i))
    .filter((obj): obj is RoastObjection => obj !== null)

  if (!objections.length) {
    throw new RoastRequestError('Прожарка не вернула возражения. Попробуйте ещё раз.')
  }

  return {
    source: String(data.source ?? (input || 'Прикреплённый креатив')),
    objections,
    mode: data.mode === 'wow' ? 'wow' : 'standard',
    engine: data.engine ? String(data.engine) : undefined,
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error ?? new Error('Не удалось прочитать файл'))
    reader.readAsDataURL(file)
  })
}

/**
 * Уменьшает картинку перед отправкой: длинная сторона до 2000 px, WebP (или JPEG),
 * белая подложка вместо прозрачности. Если браузер не умеет декодировать файл,
 * отправляем оригинал.
 */
async function prepareCreativeForRoast(file: File): Promise<string> {
  if (typeof createImageBitmap !== 'function') return readFileAsDataUrl(file)
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    return readFileAsDataUrl(file)
  }
  try {
    const scale = Math.min(1, ROAST_IMAGE_MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) return readFileAsDataUrl(file)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const webp = canvas.toDataURL('image/webp', 0.85)
    if (webp.startsWith('data:image/webp')) return webp
    return canvas.toDataURL('image/jpeg', 0.88)
  } finally {
    bitmap.close()
  }
}

function slugFromSource(source: string): string {
  try {
    if (/^https?:\/\//i.test(source)) {
      const host = new URL(source).hostname.replace(/^www\./, '')
      return host.replace(/[^a-z0-9.-]+/gi, '-').toLowerCase() || 'offer'
    }
  } catch {
    // fall through
  }
  return (
    source
      .slice(0, 40)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'offer'
  )
}

function buildMarkdownReport(
  result: RoastResponse,
  originalInput: string,
  icp?: IcpContext,
): string {
  const date = new Date().toISOString().slice(0, 10)
  const lines = [
    `# AI-Аудит лендинга: ${result.source}`,
    '',
    `**Дата:** ${date}`,
    '**Engine:** Generated by mimora 100-ICP Engine (mimora.io)',
    '',
  ]

  if (icp && (icp.niche || icp.buyer_role || icp.avg_check)) {
    lines.push('## ICP Context')
    lines.push('')
    if (icp.niche) lines.push(`- **Niche:** ${icp.niche}`)
    if (icp.buyer_role) lines.push(`- **Buyer:** ${icp.buyer_role}`)
    if (icp.avg_check) lines.push(`- **Avg check:** ${icp.avg_check}`)
    lines.push('')
  }

  if (result.source === 'Direct Offer Copy' && originalInput.trim()) {
    lines.push('## Исходный оффер')
    lines.push('')
    lines.push('```')
    lines.push(originalInput.trim().slice(0, 2000))
    lines.push('```')
    lines.push('')
  }

  lines.push('## Критические возражения клиента', '')

  for (const obj of result.objections) {
    lines.push(`### ${obj.id}. [${obj.severity}] ${obj.title}`)
    lines.push('')
    lines.push(obj.detail)
    lines.push('')
  }

  lines.push('---', '')
  lines.push('Устраните 95% возражений ДО запуска трафика: https://mimora.io')
  lines.push('')

  return lines.join('\n')
}

function downloadMarkdown(
  result: RoastResponse,
  originalInput: string,
  icp?: IcpContext,
) {
  const markdown = buildMarkdownReport(result, originalInput, icp)
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `mimora-audit-${slugFromSource(result.source)}.md`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** Кастомный дропдаун для выбора роли ЛПР в стиле сайта */
function BuyerRoleSelect({
  value,
  onChange,
  disabled,
}: {
  value: BuyerRole | ''
  onChange: (v: BuyerRole | '') => void
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Закрываем по клику вне компонента
  useEffect(() => {
    if (!open) return
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  const label = value || 'Клиент (buyer)'

  return (
    <div ref={containerRef} className="relative">
      {/* Триггер */}
      <button
        type="button"
        onClick={() => !disabled && setOpen((v) => !v)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 border-b border-[#111111]/35 bg-transparent pb-2 font-sans text-[13px] text-[#111111] focus:border-[#111111] focus:outline-none disabled:opacity-50"
      >
        <span className={value ? 'text-[#111111]' : 'text-[#111111]/35'}>{label}</span>
        <span
          className="shrink-0 font-[family-name:var(--font-jetbrains)] text-[9px] text-[#6b6b6b] transition-transform duration-200"
          style={{ display: 'inline-block', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          ▾
        </span>
      </button>

      {/* Список- открывается ВВЕРХ */}
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -4, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -4, scaleY: 0.95 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            style={{ originY: 0 }}
            className="absolute top-[calc(100%+4px)] left-0 z-50 w-full max-h-[200px] overflow-y-auto border border-[#111111] bg-[#f2f2f2] py-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          >
            {/* Сброс */}
            <li
              role="option"
              aria-selected={value === ''}
              onClick={() => { onChange(''); setOpen(false) }}
              className="cursor-pointer px-3.5 py-2 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.1em] text-[#6b6b6b] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]"
            >
              Клиент (buyer)
            </li>
            {BUYER_ROLES.filter(Boolean).map((role) => (
              <li
                key={role}
                role="option"
                aria-selected={value === role}
                onClick={() => { onChange(role as BuyerRole); setOpen(false) }}
                className={[
                  'cursor-pointer px-3.5 py-2 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.1em] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]',
                  value === role ? 'bg-[#111111] text-[#f2f2f2]' : 'text-[#111111]',
                ].join(' ')}
              >
                {role}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

function RoastFileAttachRow({
  id,
  disabled,
  file,
  dragOver,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  onPick,
  onClear,
  children,
}: {
  children: ReactNode
  id: string
  disabled?: boolean
  file: File | null
  dragOver: boolean
  onDragEnter: (e: DragEvent) => void
  onDragOver: (e: DragEvent) => void
  onDragLeave: (e: DragEvent) => void
  onDrop: (e: DragEvent) => void
  onPick: (file: File) => void
  onClear: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const clearFile = () => {
    onClear()
    if (inputRef.current) inputRef.current.value = ''
  }

  const sizeLabel = file
    ? file.size >= 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(file.size / 1024))} KB`
    : ''

  const shortName = file
    ? file.name.length > 28
      ? `${file.name.slice(0, 18)}…${file.name.slice(-6)}`
      : file.name
    : ''

  return (
    <div
      className={`roast-attach-row${dragOver ? ' roast-attach-row--drag' : ''}${file ? ' roast-attach-row--filled' : ''}`}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        id={id}
        className="sr-only"
        disabled={disabled}
        accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
        onChange={(e) => {
          const picked = e.target.files?.[0]
          if (picked) onPick(picked)
        }}
      />

      <div className="roast-field">
        <label
          htmlFor={id}
          className={`roast-field__plus${disabled ? ' roast-attach-row__trigger--disabled' : ''}`}
          aria-label="Прикрепить фото или креатив"
          title="Прикрепить фото или креатив"
        >
          <span className="roast-attach roast-attach--inline shrink-0">
            <span className="roast-attach__corners" aria-hidden />
            <span className="roast-attach__icon">
              <Plus size={14} strokeWidth={1.5} className="roast-attach__plus" />
            </span>
          </span>
        </label>
        <div className="min-w-0 flex-1">{children}</div>
      </div>

      {file && previewUrl && (
        <div className="roast-attach-preview">
          <div className="roast-attach-preview__thumb">
            <img src={previewUrl} alt="" />
          </div>
          <div className="roast-attach-preview__meta min-w-0 flex-1">
            <p className="truncate font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.12em] text-[#111111]">
              {shortName}
            </p>
            <p className="mt-1 font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.14em] text-[#6b6b6b]">
              креатив · {sizeLabel}
            </p>
          </div>
          <div className="roast-attach-preview__actions">
            <label
              htmlFor={id}
              className={`roast-attach-preview__swap${disabled ? ' opacity-40 pointer-events-none' : ''}`}
            >
              заменить
            </label>
            <button
              type="button"
              onClick={clearFile}
              disabled={disabled}
              className="roast-attach-preview__remove"
              aria-label="Убрать фото"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function AiRoaster({ onBookCall, modal = false, onClose }: AiRoasterProps) {
  const uid = useId()
  const inputId = `roast-input-${uid}`
  const fileId = `roast-file-${uid}`
  const [input, setInput] = useState('')
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [showIcp, setShowIcp] = useState(false)
  const [niche, setNiche] = useState('')
  const [buyerRole, setBuyerRole] = useState<BuyerRole | ''>('')
  const [avgCheck, setAvgCheck] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<RoastResponse | null>(null)
  const [resultOpen, setResultOpen] = useState(false)
  const [scanMode, setScanMode] = useState<'url' | 'copy'>('url')
  const [visibleScanLines, setVisibleScanLines] = useState(0)
  const [downloadSaved, setDownloadSaved] = useState(false)
  const [copySaved, setCopySaved] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const lastInputRef = useRef('')
  const lastIcpRef = useRef<IcpContext | undefined>(undefined)

  const scanLines = scanMode === 'url' ? SCAN_URL : SCAN_COPY

  const buildIcp = (): IcpContext | undefined => {
    const icp: IcpContext = {}
    if (niche.trim()) icp.niche = niche.trim()
    if (buyerRole) icp.buyer_role = buyerRole
    if (avgCheck.trim()) icp.avg_check = avgCheck.trim()
    return icp.niche || icp.buyer_role || icp.avg_check ? icp : undefined
  }

  useEffect(() => {
    if (!loading) {
      setVisibleScanLines(0)
      return
    }

    setVisibleScanLines(1)
    let i = 1
    const timer = window.setInterval(() => {
      i += 1
      setVisibleScanLines((prev) => Math.min(prev + 1, scanLines.length))
      if (i >= scanLines.length) window.clearInterval(timer)
    }, 900)

    return () => window.clearInterval(timer)
  }, [loading, scanLines.length])

  useEffect(() => {
    if (!downloadSaved) return
    const t = window.setTimeout(() => setDownloadSaved(false), 2000)
    return () => window.clearTimeout(t)
  }, [downloadSaved])

  useEffect(() => {
    if (!copySaved) return
    const t = window.setTimeout(() => setCopySaved(false), 2000)
    return () => window.clearTimeout(t)
  }, [copySaved])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    const saved = loadRoastSession()
    if (!saved) return
    setResult(saved.result)
    lastInputRef.current = saved.originalInput
    lastIcpRef.current = saved.icp as IcpContext | undefined
    if (saved.originalInput) setInput(saved.originalInput)
    if (saved.icp?.niche) {
      setNiche(saved.icp.niche)
      setShowIcp(true)
    }
    if (saved.icp?.buyer_role) {
      setBuyerRole(saved.icp.buyer_role as BuyerRole)
      setShowIcp(true)
    }
    if (saved.icp?.avg_check) {
      setAvgCheck(saved.icp.avg_check)
      setShowIcp(true)
    }
  }, [])

  useEffect(() => {
    if (!modal) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [modal, onClose])

  const handleCancel = () => {
    abortRef.current?.abort()
  }

  const pickAttachedFile = (file: File) => {
    setAttachedFile(file)
    setError(null)
  }

  const clearAttachedFile = () => {
    setAttachedFile(null)
  }

  const runRoast = async () => {
    const trimmed = input.trim()
    const file = attachedFile

    if (!trimmed && !file) {
      setError('Введите ссылку или оффер, либо прикрепите картинку.')
      return
    }

    if (file && !file.type.startsWith('image/')) {
      setError('Сейчас поддерживаются картинки JPG, PNG и WebP.')
      return
    }

    if (file && file.size > ROAST_IMAGE_MAX_UPLOAD_BYTES) {
      setError(TOO_LARGE_ERROR)
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const timeoutId = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS)

    lastInputRef.current = trimmed || (file ? `[creative] ${file.name}` : '')
    const icp = buildIcp()
    lastIcpRef.current = icp

    setScanMode(file && !trimmed ? 'copy' : looksLikeUrl(trimmed) ? 'url' : 'copy')
    setError(null)
    setLoading(true)
    setResult(null)
    setResultOpen(false)
    setDownloadSaved(false)
    setCopySaved(false)

    try {
      let imageDataUrl: string | null = null
      if (file) {
        imageDataUrl = await prepareCreativeForRoast(file)
        if (!imageDataUrl.startsWith('data:image/')) {
          throw new RoastRequestError('Не получилось прочитать картинку. Попробуйте другой файл.')
        }
      }

      const data = await roastOffer(
        trimmed,
        controller.signal,
        icp,
        'standard',
        imageDataUrl,
      )
      setResult(data)
      setResultOpen(true)
      saveRoastSession({
        result: data,
        originalInput: trimmed || data.source,
        icp,
      })
      track('roast_completed', {
        mode: data.mode ?? 'standard',
        objections_count: data.objections.length,
      })
    } catch (err) {
      if (controller.signal.aborted) {
        setError(
          err instanceof RoastRequestError && err.message === ABORTED_ERROR
            ? ABORTED_ERROR
            : 'Прожарка заняла слишком много времени. Попробуйте ещё раз.',
        )
      } else {
        const message = err instanceof RoastRequestError ? err.message : GENERIC_ERROR
        setError(message)
      }
    } finally {
      window.clearTimeout(timeoutId)
      if (abortRef.current === controller) abortRef.current = null
      setLoading(false)
    }
  }

  /** Запускаем AI-прожарку сразу без барьера; контакт просим после показа первого возражения. */
  const handleRoast = async () => {
    const trimmed = input.trim()
    if (!trimmed && !attachedFile) {
      setError('Введите ссылку или оффер, либо прикрепите картинку.')
      return
    }
    track('roast_started', {
      input_type: attachedFile ? 'image' : looksLikeUrl(trimmed) ? 'url' : 'copy',
      has_icp: Boolean(niche.trim() || buyerRole || avgCheck.trim()),
    })
    await runRoast()
  }

  const handleDownload = () => {
    if (!result) return
    downloadMarkdown(result, lastInputRef.current, lastIcpRef.current)
    setDownloadSaved(true)
  }

  const handleCopy = async () => {
    if (!result) return
    try {
      await navigator.clipboard.writeText(
        buildMarkdownReport(result, lastInputRef.current, lastIcpRef.current),
      )
      setCopySaved(true)
    } catch {
      setError('Не получилось скопировать отчёт.')
    }
  }

  const section = (
    <section id={modal ? undefined : 'ai-roaster'} className={`section-shell relative overflow-x-clip${modal ? ' roast-in-modal' : ''}`}>
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-16 md:py-24">
        <div className="page-grid items-start">
          <h2 className="px-5 font-sans text-[clamp(1.85rem,4.6vw,3.4rem)] font-medium uppercase leading-[1.02] tracking-[0.04em] text-[#111111] md:col-span-2 md:row-start-1 md:px-8">
            <WordReveal text="Сомневаетесь в конверсии?" delay={0.05} stagger={0.045} />
          </h2>

          <Reveal delay={0.05} y={24} className="mt-8 flex flex-col md:col-span-2 md:row-start-2 md:mt-10 md:px-8 md:pl-8 md:pr-8">

            <div className="mb-4 px-5 md:px-0">
              <label
                htmlFor={inputId}
                className="mb-3 block font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-[#6b6b6b] md:text-[12px]"
              >
                Вставьте ссылку, оффер или прикрепите фото — можно всё вместе
              </label>

              <RoastFileAttachRow
                id={fileId}
                disabled={loading}
                file={attachedFile}
                dragOver={dragOver}
                onDragEnter={(e) => {
                  e.preventDefault()
                  if (!loading) setDragOver(true)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (!loading) setDragOver(true)
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(false)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragOver(false)
                  if (loading) return
                  const dropped = e.dataTransfer.files?.[0]
                  if (dropped) pickAttachedFile(dropped)
                }}
                onPick={pickAttachedFile}
                onClear={clearAttachedFile}
              >
                <textarea
                  id={inputId}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !loading) {
                      e.preventDefault()
                      void handleRoast()
                    }
                  }}
                  placeholder="https://mimora.io/ · оффер · или только фото через +"
                  disabled={loading}
                  rows={input.includes('\n') || input.length > 50 ? 3 : 1}
                  className="w-full resize-none bg-transparent pt-2.5 font-sans text-[14px] leading-relaxed text-[#111111] placeholder:text-[#111111]/35 focus:outline-none disabled:opacity-50"
                />
              </RoastFileAttachRow>
            </div>

            <div className="mt-6 flex flex-col gap-4 px-5 md:px-0">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button
                  type="button"
                  onClick={() => setShowIcp((v) => !v)}
                  disabled={loading}
                  className="font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-[#6b6b6b] transition-colors hover:text-[#111111] disabled:opacity-50 md:text-[12px]"
                >
                  {showIcp ? '▾' : '▸'} Уточнить целевую аудиторию
                </button>
              </div>

              <AnimatePresence initial={false}>
                {showIcp && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="relative z-10"
                  >
                    <div className="grid gap-3 pt-1 pb-2 sm:grid-cols-3">
                      <input
                        type="text"
                        value={niche}
                        onChange={(e) => setNiche(e.target.value)}
                        disabled={loading}
                        placeholder="ниша: EdTech (бизнес со сложным циклом продажи и чеком от 1 млн ₸)"
                        className="border-b border-[#111111]/35 bg-transparent pb-2 font-sans text-[13px] text-[#111111] placeholder:text-[#111111]/35 focus:border-[#111111] focus:outline-none disabled:opacity-50"
                      />
                      <BuyerRoleSelect
                        value={buyerRole}
                        onChange={setBuyerRole}
                        disabled={loading}
                      />
                      <input
                        type="text"
                        value={avgCheck}
                        onChange={(e) => setAvgCheck(e.target.value)}
                        disabled={loading}
                        placeholder="чек: 1 млн ₸"
                        className="border-b border-[#111111]/35 bg-transparent pb-2 font-sans text-[13px] text-[#111111] placeholder:text-[#111111]/35 focus:border-[#111111] focus:outline-none disabled:opacity-50"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {loading ? (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="relative z-0 inline-flex w-full items-center justify-center gap-2 border border-[#111111] bg-transparent px-4 py-3.5 text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111] transition-opacity hover:opacity-55 focus:outline-none"
                >
                  <X size={15} className="shrink-0" strokeWidth={1.5} />
                  Отмена
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleRoast()}
                  className="relative z-0 inline-flex w-full items-center justify-center bg-[#111111] px-4 py-3.5 text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-80 focus:outline-none"
                >
                  Запустить прожарку за 15 сек
                </button>
              )}
            </div>

            {error && (
              <p
                className="mt-5 px-5 font-[family-name:var(--font-jetbrains)] text-[11px] leading-relaxed text-[#8a3a3a] md:px-0"
                role="alert"
              >
                {error}
              </p>
            )}

            <AnimatePresence mode="wait">
              {loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0 }}
                  className="mt-6 overflow-hidden font-[family-name:var(--font-jetbrains)] text-[11px] text-[#6b6b6b]"
                >
                  <p className="mb-2 flex items-center gap-2">
                    <Loader2 size={12} className="animate-spin" />
                    running…
                  </p>
                  {scanLines.slice(0, visibleScanLines).map((line, i) => {
                    const isLast = i === visibleScanLines - 1
                    return (
                      <motion.p
                        key={line}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: isLast ? 1 : 0.45, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className={isLast ? 'cursor-blink mt-1 first:mt-0' : 'mt-1 first:mt-0'}
                      >
                        {line}
                      </motion.p>
                    )
                  })}
                </motion.div>
              )}

              {result && !loading && !resultOpen && (
                <motion.div
                  key="result-ready"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 flex flex-col gap-3"
                >
                  <p className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.1em] text-[#6b6b6b]">
                    ready · {result.objections.length} · {result.mode || 'standard'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setResultOpen(true)}
                    className="inline-flex items-center justify-center border border-[#111111] bg-transparent px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.06em] text-[#111111] transition-opacity hover:opacity-55 focus:outline-none"
                  >
                    Открыть отчёт
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </Reveal>

          <Reveal delay={0.12} y={22} className="mt-8 px-5 font-sans text-[13px] font-normal leading-[1.75] tracking-[0.01em] text-[#111111] md:col-start-3 md:row-start-2 md:mt-10 md:px-6 md:text-[14px] md:leading-[1.8]">
            <p>
              Ссылка, оффер или креатив — за ~15 секунд три причины, почему клиент уходит без заявки.
            </p>
            <p className="mt-6">
              Тот же движок mimora, что гоняет офферы и креативы через AI-аудиторию до трафика.
            </p>
          </Reveal>

          <Reveal delay={0.18} y={22} className="mt-8 px-5 font-sans text-[13px] font-normal leading-[1.75] tracking-[0.01em] text-[#111111] md:col-start-4 md:row-start-2 md:mt-[4.5rem] md:px-6 md:pr-8 md:text-[14px] md:leading-[1.8]">
            <p>
              Без регистрации. Первый срез — сразу в интерфейсе. Полный разбор — в Telegram или
              на почту.
            </p>
          </Reveal>
        </div>
      </div>

      <RoastResultModal
        open={resultOpen && !!result}
        onClose={() => setResultOpen(false)}
        result={result}
        niche={lastIcpRef.current?.niche}
        buyerRole={lastIcpRef.current?.buyer_role}
        onDownload={handleDownload}
        onCopy={() => void handleCopy()}
        downloadSaved={downloadSaved}
        copySaved={copySaved}
        onBookCall={onBookCall}
      />
    </section>
  )

  if (!modal) {
    return section
  }

  return (
    <div className="roast-modal fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-3 md:p-8">
      <div className="absolute inset-0 bg-[#111111]/45" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="AI-прожарка"
        className="relative my-auto w-full max-w-5xl border border-[#111111] bg-[#f2f2f2]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-3 top-3 z-20 inline-flex h-8 w-8 items-center justify-center border border-[#111111] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
        {section}
      </div>
    </div>
  )
}
