import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, api } from '../../lib/api'
import { useProjects } from '../../context/ProjectsContext'
import { navigate, appHref } from '../../lib/nav'
import type { Project } from '../../lib/projects'
import { ProjectMedia } from '../ProjectMedia'
import { ProjectForm } from './ProjectForm'

type Mode =
  | { type: 'list' }
  | { type: 'create' }
  | { type: 'edit'; slug: string }
  | { type: 'leads' }

type Lead = {
  id: string
  createdAt: string
  name: string
  contact: string
  source: string
  roastSource?: string | null
  objectionTitles?: string[]
  niche?: string | null
  buyerRole?: string | null
}

export function AdminPanel() {
  const { projects, upsertProject, deleteProject, moveProject, resetToSeed, createDraft, getProject } =
    useProjects()
  const [authed, setAuthed] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [mode, setMode] = useState<Mode>({ type: 'list' })
  const [leads, setLeads] = useState<Lead[]>([])
  const [leadsError, setLeadsError] = useState('')

  useEffect(() => {
    document.title = 'Admin · maydiStudio'
    return () => {
      document.title = 'maydiStudio'
    }
  }, [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        await api('/api/v1/admin/me')
        if (alive) setAuthed(true)
      } catch {
        if (alive) setAuthed(false)
      } finally {
        if (alive) setAuthChecked(true)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const login = async (e: FormEvent) => {
    e.preventDefault()
    setLoginError('')
    try {
      await api('/api/v1/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      })
      setAuthed(true)
      setPassword('')
    } catch (err) {
      setLoginError(err instanceof ApiError ? err.message : 'Неверный пароль')
    }
  }

  const logout = async () => {
    try {
      await api('/api/v1/admin/logout', { method: 'POST' })
    } catch {
      /* ignore */
    }
    setAuthed(false)
    setMode({ type: 'list' })
  }

  const openLeads = async () => {
    setMode({ type: 'leads' })
    setLeadsError('')
    try {
      const data = await api<{ leads: Lead[] }>('/api/v1/admin/leads')
      setLeads(data.leads)
    } catch (err) {
      setLeadsError(err instanceof Error ? err.message : 'Не удалось загрузить заявки')
    }
  }

  if (!authChecked) {
    return (
      <div className="admin-page">
        <p className="admin-field__label">Проверка сессии…</p>
      </div>
    )
  }

  if (!authed) {
    return (
      <div className="admin-page">
        <div className="mx-auto w-full max-w-md border border-[#111111] bg-white p-6 md:p-8">
          <p className="admin-field__label">maydiStudio</p>
          <h1 className="mt-2 font-sans text-2xl font-medium uppercase tracking-[0.04em]">Admin</h1>
          <form onSubmit={login} className="mt-8 flex flex-col gap-4">
            <label className="admin-field">
              <span className="admin-field__label">Пароль</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="admin-input"
                autoFocus
              />
            </label>
            {loginError ? (
              <p className="font-[family-name:var(--font-jetbrains)] text-[11px] text-red-700">{loginError}</p>
            ) : null}
            <button type="submit" className="admin-btn admin-btn--solid w-full">
              Войти
            </button>
          </form>
          <button type="button" className="admin-btn mt-6 w-full" onClick={() => navigate('/')}>
            ← На сайт
          </button>
        </div>
      </div>
    )
  }

  if (mode.type === 'create' || mode.type === 'edit') {
    const initial =
      mode.type === 'edit' ? (getProject(mode.slug) ?? createDraft()) : createDraft()
    const previousSlug = mode.type === 'edit' ? mode.slug : undefined

    return (
      <div className="admin-page">
        <div className="admin-shell max-w-4xl">
          <ProjectForm
            key={previousSlug ?? 'new'}
            initial={initial}
            previousSlug={previousSlug}
            onCancel={() => setMode({ type: 'list' })}
            onSave={async (project, prev) => {
              const result = await upsertProject(project, prev)
              if (result.ok) setMode({ type: 'list' })
              return result
            }}
          />
        </div>
      </div>
    )
  }

  if (mode.type === 'leads') {
    return (
      <div className="admin-page">
        <div className="admin-shell">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#111111] pb-6">
            <div>
              <p className="admin-field__label">maydiStudio · admin</p>
              <h1 className="mt-2 font-sans text-[clamp(1.6rem,3.5vw,2.4rem)] font-medium uppercase tracking-[0.04em]">
                Заявки
              </h1>
            </div>
            <div className="admin-toolbar">
              <button type="button" className="admin-btn" onClick={() => setMode({ type: 'list' })}>
                ← Проекты
              </button>
              <button type="button" className="admin-btn" onClick={() => void openLeads()}>
                Обновить
              </button>
            </div>
          </header>
          {leadsError ? (
            <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[11px] text-red-700">
              {leadsError}
            </p>
          ) : null}
          {leads.length === 0 ? (
            <p className="admin-field__label">Пока пусто</p>
          ) : (
            <ul className="border-t border-[#111111]">
              {leads.map((lead) => (
                <li key={lead.id} className="border-b border-[#111111] px-0 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-sans text-lg font-medium uppercase tracking-[0.04em]">
                      {lead.name}
                    </p>
                    <span className="admin-field__label mb-0">{lead.createdAt}</span>
                  </div>
                  <p className="mt-1 font-[family-name:var(--font-jetbrains)] text-[12px]">
                    {lead.contact} · {lead.source}
                  </p>
                  {lead.niche || lead.buyerRole ? (
                    <p className="mt-1 font-[family-name:var(--font-jetbrains)] text-[11px] text-[#6b6b6b]">
                      {[lead.niche, lead.buyerRole].filter(Boolean).join(' · ')}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <header className="mb-8 grid gap-6 border-b border-[#111111] pb-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="min-w-0">
            <p className="admin-field__label">maydiStudio · admin</p>
            <h1 className="mt-2 font-sans text-[clamp(1.6rem,3.5vw,2.4rem)] font-medium uppercase tracking-[0.04em]">
              Проекты
            </h1>
            <p className="mt-2 max-w-xl font-[family-name:var(--font-jetbrains)] text-[11px] leading-relaxed text-[#6b6b6b]">
              Первые 3 в списке — на главной. Данные в SQLite на сервере. Пароль — в `.env` бэка.
            </p>
          </div>
          <div className="admin-toolbar">
            <button type="button" className="admin-btn" onClick={() => navigate('/')}>
              ← Сайт
            </button>
            <button type="button" className="admin-btn" onClick={() => void openLeads()}>
              Заявки
            </button>
            <button type="button" className="admin-btn" onClick={() => void logout()}>
              Выйти
            </button>
            <button type="button" className="admin-btn admin-btn--solid" onClick={() => setMode({ type: 'create' })}>
              + Новый проект
            </button>
          </div>
        </header>

        <ul className="border-t border-[#111111]">
          {projects.map((project, i) => (
            <ProjectRow
              key={project.slug}
              project={project}
              index={i}
              total={projects.length}
              onEdit={() => setMode({ type: 'edit', slug: project.slug })}
              onDelete={() => {
                if (confirm(`Удалить «${project.name}»?`)) void deleteProject(project.slug)
              }}
              onMove={(dir) => void moveProject(project.slug, dir)}
            />
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#111111]/20 pt-6">
          <p className="admin-field__label mb-0">
            {String(projects.length).padStart(2, '0')} projects · SQLite
          </p>
          <button
            type="button"
            className="admin-btn"
            onClick={() => {
              if (confirm('Сбросить все проекты к исходным?')) void resetToSeed()
            }}
          >
            Сбросить к seed
          </button>
        </div>
      </div>
    </div>
  )
}

function ProjectRow({
  project,
  index,
  total,
  onEdit,
  onDelete,
  onMove,
}: {
  project: Project
  index: number
  total: number
  onEdit: () => void
  onDelete: () => void
  onMove: (dir: -1 | 1) => void
}) {
  const onHome = index < 3

  return (
    <li className="admin-row">
      <div className="admin-row__thumb">
        {project.hero ? (
          <ProjectMedia
            src={project.hero}
            className="h-full w-full"
            mediaClassName="h-full w-full object-cover"
            controllable={false}
            autoPlay={false}
          />
        ) : null}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="font-sans text-[clamp(1.1rem,2vw,1.35rem)] font-medium uppercase tracking-[0.04em]">
            {project.name}
          </p>
          <span className="admin-field__label mb-0">{project.tag}</span>
          {onHome ? <span className="admin-field__label mb-0 text-[#111111]">· главная</span> : null}
        </div>
        <p className="mt-1 truncate font-[family-name:var(--font-jetbrains)] text-[11px] text-[#6b6b6b]">
          {appHref(`/projects/${project.slug}`)} · {project.blurb}
        </p>
      </div>

      <div className="admin-row__actions">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onMove(-1)}
          className="admin-btn admin-btn--icon"
          aria-label="Выше"
        >
          ↑
        </button>
        <button
          type="button"
          disabled={index >= total - 1}
          onClick={() => onMove(1)}
          className="admin-btn admin-btn--icon"
          aria-label="Ниже"
        >
          ↓
        </button>
        <button type="button" onClick={onEdit} className="admin-btn admin-btn--solid">
          Edit
        </button>
        <button type="button" onClick={onDelete} className="admin-btn">
          Del
        </button>
      </div>
    </li>
  )
}
