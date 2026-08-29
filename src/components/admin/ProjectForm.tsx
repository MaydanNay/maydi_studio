import { useId, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import type { Project } from '../../lib/projects'
import { isVideoSrc, mediaLabel } from '../../lib/media'
import { uploadMedia } from '../../lib/api'
import { ProjectMedia } from '../ProjectMedia'

type ProjectFormProps = {
  initial: Project
  previousSlug?: string
  onCancel: () => void
  onSave: (
    project: Project,
    previousSlug?: string,
  ) => Promise<{ ok: true } | { ok: false; error: string }>
}

function Field({
  label,
  children,
  className = '',
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={`admin-field ${className}`.trim()}>
      <span className="admin-field__label">{label}</span>
      {children}
    </label>
  )
}

export function ProjectForm({ initial, previousSlug, onCancel, onSave }: ProjectFormProps) {
  const formId = useId()
  const [draft, setDraft] = useState<Project>(() => structuredClone(initial))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof Project>(key: K, value: Project[K]) => {
    setDraft((d) => ({ ...d, [key]: value }))
  }

  const onHeroFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const url = await uploadMedia(file)
      set('hero', url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить файл')
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  const onOverlayFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const url = await uploadMedia(file)
      set('overlay', url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить файл')
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  const onGalleryFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return
    setBusy(true)
    setError('')
    try {
      const urls = await Promise.all(files.map(uploadMedia))
      set('gallery', [...draft.gallery, ...urls])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить файлы')
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await onSave(draft, previousSlug)
      if (!result.ok) setError(result.error)
    } finally {
      setBusy(false)
    }
  }

  const lines = [...draft.headlineLines, '', '', ''].slice(0, 3)

  return (
    <form onSubmit={submit} className="border border-[#111111] bg-[#fafafa] p-5 md:p-8">
      <header className="mb-8 grid gap-4 border-b border-[#111111]/15 pb-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="min-w-0">
          <p className="admin-field__label">
            {previousSlug ? 'Редактирование' : 'Новый проект'}
          </p>
          <h2 className="mt-1 truncate font-sans text-[clamp(1.25rem,2.5vw,1.75rem)] font-medium uppercase tracking-[0.04em]">
            {draft.name || 'Без названия'}
          </h2>
        </div>
        <div className="admin-toolbar">
          <button type="button" onClick={onCancel} className="admin-btn">
            Отмена
          </button>
          <button type="submit" disabled={busy} className="admin-btn admin-btn--solid">
            {busy ? 'Загрузка…' : 'Сохранить'}
          </button>
        </div>
      </header>

      {error ? (
        <p className="mb-6 border border-red-700/40 bg-red-50 px-3 py-2 font-[family-name:var(--font-jetbrains)] text-[11px] text-red-800">
          {error}
        </p>
      ) : null}

      <section className="admin-form-grid">
        <Field label="Название">
          <input
            className="admin-input"
            value={draft.name}
            onChange={(e) => set('name', e.target.value)}
            required
          />
        </Field>
        <Field label="Slug (URL)">
          <input
            className="admin-input"
            value={draft.slug}
            onChange={(e) => set('slug', e.target.value)}
            placeholder="auto из названия"
          />
        </Field>
        <Field label="Категория / тег">
          <input className="admin-input" value={draft.tag} onChange={(e) => set('tag', e.target.value)} />
        </Field>
        <Field label="Год">
          <input className="admin-input" value={draft.year} onChange={(e) => set('year', e.target.value)} />
        </Field>
        <Field label="Короткое описание (список)" className="admin-span-2">
          <input className="admin-input" value={draft.blurb} onChange={(e) => set('blurb', e.target.value)} />
        </Field>
        <Field label="Роль">
          <input className="admin-input" value={draft.role} onChange={(e) => set('role', e.target.value)} />
        </Field>
        <Field label="Ссылка на сайт">
          <input
            className="admin-input"
            value={draft.url}
            onChange={(e) => set('url', e.target.value)}
            placeholder="https://"
          />
        </Field>
        <Field label="Note (overview)" className="admin-span-2">
          <textarea
            className="admin-input"
            value={draft.note}
            onChange={(e) => set('note', e.target.value)}
          />
        </Field>
      </section>

      <section className="mt-8 border-t border-[#111111]/15 pt-6">
        <p className="admin-field__label mb-3">Заголовок на фото (по строкам)</p>
        <div className="flex flex-col gap-3">
          {lines.map((line, i) => (
            <input
              key={`${formId}-line-${i}`}
              className="admin-input"
              value={line}
              placeholder={`Строка ${i + 1}`}
              onChange={(e) => {
                const next = [...lines]
                next[i] = e.target.value
                set('headlineLines', next)
              }}
            />
          ))}
        </div>
      </section>

      <section className="mt-8 border-t border-[#111111]/15 pt-6">
        <p className="admin-field__label mb-3">Тексты галереи</p>
        <div className="flex flex-col gap-4">
          <Field label="Текст 1">
            <textarea
              className="admin-input"
              value={draft.galleryText[0]}
              onChange={(e) => set('galleryText', [e.target.value, draft.galleryText[1]])}
            />
          </Field>
          <Field label="Текст 2">
            <textarea
              className="admin-input"
              value={draft.galleryText[1]}
              onChange={(e) => set('galleryText', [draft.galleryText[0], e.target.value])}
            />
          </Field>
        </div>
      </section>

      <section className="mt-8 border-t border-[#111111]/15 pt-6">
        <p className="admin-field__label mb-3">Обложка страницы проекта (hero)</p>
        <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] leading-relaxed text-[#6b6b6b]">
          Фото или видео (.mp4 / .webm). Файлы сохраняются на сервер в `data/uploads`.
        </p>

        <div className="admin-inline">
          <Field label="URL или загруженный файл">
            <input
              className="admin-input"
              value={draft.hero.startsWith('data:') ? '(файл загружен)' : draft.hero}
              onChange={(e) => {
                if (!e.target.value.startsWith('(')) set('hero', e.target.value)
              }}
              placeholder="/projects/cover.jpg или /api/v1/media/..."
            />
          </Field>
          <label className="admin-btn admin-btn--file">
            Загрузить
            <input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={onHeroFile} />
          </label>
        </div>

        {draft.hero ? (
          <div className="mt-4 max-h-48 w-full max-w-md overflow-hidden border border-[#111111]/15">
            <ProjectMedia
              src={draft.hero}
              className="group h-full max-h-48 w-full"
              mediaClassName="max-h-48 w-full object-cover"
            />
            {isVideoSrc(draft.hero) ? (
              <p className="border-t border-[#111111]/10 px-2 py-1.5 font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.12em] text-[#6b6b6b]">
                видео · клик = пауза
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Field label="Hero size (CSS)">
            <input
              className="admin-input"
              value={draft.heroSize}
              onChange={(e) => set('heroSize', e.target.value)}
              placeholder="14vw"
            />
          </Field>
          <Field label="Тон hero">
            <select
              className="admin-input"
              value={draft.heroTone ?? 'dark'}
              onChange={(e) => set('heroTone', e.target.value as 'dark' | 'light')}
            >
              <option value="dark">dark</option>
              <option value="light">light</option>
            </select>
          </Field>
          <Field label="Превью W × H">
            <div className="grid grid-cols-2 gap-2">
              <input
                className="admin-input"
                type="number"
                value={draft.preview.w}
                onChange={(e) => set('preview', { ...draft.preview, w: Number(e.target.value) || 0 })}
              />
              <input
                className="admin-input"
                type="number"
                value={draft.preview.h}
                onChange={(e) => set('preview', { ...draft.preview, h: Number(e.target.value) || 0 })}
              />
            </div>
          </Field>
        </div>

        <div className={`admin-inline mt-5 ${draft.overlay ? 'admin-inline--actions' : ''}`}>
          <Field label="Overlay (опционально)">
            <input
              className="admin-input"
              value={draft.overlay?.startsWith('data:') ? '(файл загружен)' : (draft.overlay ?? '')}
              onChange={(e) => {
                if (!e.target.value.startsWith('(')) set('overlay', e.target.value || undefined)
              }}
            />
          </Field>
          <label className="admin-btn admin-btn--file">
            Файл
            <input type="file" accept="image/*" onChange={onOverlayFile} />
          </label>
          {draft.overlay ? (
            <button type="button" className="admin-btn" onClick={() => set('overlay', undefined)}>
              Убрать
            </button>
          ) : null}
        </div>
      </section>

      <section className="mt-8 border-t border-[#111111]/15 pt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="admin-field__label mb-0">Галерея · фото и видео</p>
          <label className="admin-btn admin-btn--file">
            + медиа
            <input
              type="file"
              accept="image/*,video/mp4,video/webm,video/quicktime"
              multiple
              onChange={onGalleryFiles}
            />
          </label>
        </div>

        <div className="admin-inline">
          <Field label="Или добавить по URL">
            <input
              id={`${formId}-gallery-url`}
              className="admin-input"
              placeholder="/projects/shot.jpg или /projects/clip.mp4"
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return
                e.preventDefault()
                const input = e.currentTarget
                const v = input.value.trim()
                if (!v) return
                set('gallery', [...draft.gallery, v])
                input.value = ''
              }}
            />
          </Field>
          <button
            type="button"
            className="admin-btn"
            onClick={() => {
              const input = document.getElementById(`${formId}-gallery-url`) as HTMLInputElement | null
              const v = input?.value.trim()
              if (!v || !input) return
              set('gallery', [...draft.gallery, v])
              input.value = ''
            }}
          >
            Добавить
          </button>
        </div>

        {draft.gallery.length === 0 ? (
          <p className="mt-4 font-[family-name:var(--font-jetbrains)] text-[11px] text-[#6b6b6b]">Пока пусто</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {draft.gallery.map((src, i) => (
              <li key={`${src.slice(0, 32)}-${i}`} className="border border-[#111111]/15 bg-white p-2">
                <ProjectMedia
                  src={src}
                  className="group w-full"
                  mediaClassName="aspect-[16/10] w-full object-cover"
                />
                <div className="mt-2 flex h-8 items-center justify-between gap-2">
                  <span className="truncate font-[family-name:var(--font-jetbrains)] text-[9px] text-[#6b6b6b]">
                    {mediaLabel(src, i)}
                    {isVideoSrc(src) ? ' · video' : ''}
                  </span>
                  <button
                    type="button"
                    className="admin-btn shrink-0"
                    onClick={() => set('gallery', draft.gallery.filter((_, j) => j !== i))}
                  >
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </form>
  )
}
