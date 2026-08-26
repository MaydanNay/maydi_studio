import { useEffect, useState, type FormEvent } from 'react'
import { useProjects } from '../../context/ProjectsContext'
import { navigate } from '../../lib/nav'
import type { Project } from '../../lib/projects'
import { ProjectMedia } from '../ProjectMedia'
import { ProjectForm } from './ProjectForm'

const ADMIN_SESSION_KEY = 'maydi.admin.ok'
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'maydi'

type Mode = { type: 'list' } | { type: 'create' } | { type: 'edit'; slug: string }

export function AdminPanel() {
  const { projects, upsertProject, deleteProject, moveProject, resetToSeed, createDraft, getProject } =
    useProjects()
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(ADMIN_SESSION_KEY) === '1')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [mode, setMode] = useState<Mode>({ type: 'list' })

  useEffect(() => {
    document.title = 'Admin · maydiStudio'
    return () => {
      document.title = 'maydiStudio'
    }
  }, [])

  const login = (e: FormEvent) => {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1')
      setAuthed(true)
      setLoginError('')
      return
    }
    setLoginError('Неверный пароль')
  }

  const logout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY)
    setAuthed(false)
    setMode({ type: 'list' })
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
            onSave={(project, prev) => {
              const result = upsertProject(project, prev)
              if (result.ok) setMode({ type: 'list' })
              return result
            }}
          />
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
              Первые 3 в списке — на главной. На /projects показываются все. Порядок меняется стрелками.
            </p>
          </div>
          <div className="admin-toolbar">
            <button type="button" className="admin-btn" onClick={() => navigate('/')}>
              ← Сайт
            </button>
            <button type="button" className="admin-btn" onClick={logout}>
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
                if (confirm(`Удалить «${project.name}»?`)) deleteProject(project.slug)
              }}
              onMove={(dir) => moveProject(project.slug, dir)}
            />
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#111111]/20 pt-6">
          <p className="admin-field__label mb-0">
            {String(projects.length).padStart(2, '0')} projects · хранится в браузере
          </p>
          <button
            type="button"
            className="admin-btn"
            onClick={() => {
              if (confirm('Сбросить все проекты к исходным?')) resetToSeed()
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
          /projects/{project.slug} · {project.blurb}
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
