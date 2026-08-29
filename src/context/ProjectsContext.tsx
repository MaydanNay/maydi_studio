import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { ApiError, api } from '../lib/api'
import {
  emptyProject,
  getHomeProjects,
  getNextProjectFrom,
  getProjectFrom,
  SEED_PROJECTS,
  slugify,
  type Project,
} from '../lib/projects'

type ProjectsContextValue = {
  projects: Project[]
  homeProjects: Project[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  getProject: (slug: string) => Project | null
  getNextProject: (slug: string) => Project | null
  upsertProject: (
    project: Project,
    previousSlug?: string,
  ) => Promise<{ ok: true } | { ok: false; error: string }>
  deleteProject: (slug: string) => Promise<void>
  moveProject: (slug: string, direction: -1 | 1) => Promise<void>
  resetToSeed: () => Promise<void>
  createDraft: () => Project
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null)

function normalizeList(raw: Project[]): Project[] {
  return raw.map((p) => ({
    ...p,
    headlineLines: Array.isArray(p.headlineLines) ? p.headlineLines : [],
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
    galleryText: (p.galleryText?.length === 2
      ? p.galleryText
      : ['', '']) as [string, string],
    preview: p.preview ?? { w: 360, h: 220 },
  }))
}

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const data = await api<{ projects: Project[] }>('/api/v1/projects')
      setProjects(normalizeList(data.projects))
      setError(null)
    } catch (err) {
      console.warn('Failed to load projects from API, using seed fallback', err)
      setError(err instanceof Error ? err.message : 'Не удалось загрузить проекты')
      setProjects(SEED_PROJECTS)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const upsertProject = useCallback(
    async (project: Project, previousSlug?: string) => {
      const slug = slugify(project.slug || project.name)
      if (!slug) return { ok: false as const, error: 'Укажите название или slug' }
      if (!project.name.trim()) return { ok: false as const, error: 'Укажите название проекта' }
      if (!project.hero.trim()) return { ok: false as const, error: 'Нужна обложка (фото или видео)' }

      try {
        await api<Project>('/api/v1/admin/projects', {
          method: 'PUT',
          body: JSON.stringify({
            ...project,
            slug,
            previousSlug,
          }),
        })
        await refresh()
        return { ok: true as const }
      } catch (err) {
        const message =
          err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Ошибка сохранения'
        return { ok: false as const, error: message }
      }
    },
    [refresh],
  )

  const deleteProject = useCallback(
    async (slug: string) => {
      await api(`/api/v1/admin/projects/${encodeURIComponent(slug)}`, { method: 'DELETE' })
      await refresh()
    },
    [refresh],
  )

  const moveProject = useCallback(
    async (slug: string, direction: -1 | 1) => {
      const data = await api<{ projects: Project[] }>(
        `/api/v1/admin/projects/${encodeURIComponent(slug)}/move`,
        {
          method: 'POST',
          body: JSON.stringify({ direction }),
        },
      )
      setProjects(normalizeList(data.projects))
    },
    [],
  )

  const resetToSeed = useCallback(async () => {
    const data = await api<{ projects: Project[] }>('/api/v1/admin/projects/reset-seed', {
      method: 'POST',
    })
    setProjects(normalizeList(data.projects))
  }, [])

  const value = useMemo<ProjectsContextValue>(
    () => ({
      projects,
      homeProjects: getHomeProjects(projects),
      loading,
      error,
      refresh,
      getProject: (slug) => getProjectFrom(projects, slug),
      getNextProject: (slug) => getNextProjectFrom(projects, slug),
      upsertProject,
      deleteProject,
      moveProject,
      resetToSeed,
      createDraft: emptyProject,
    }),
    [projects, loading, error, refresh, upsertProject, deleteProject, moveProject, resetToSeed],
  )

  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>
}

export function useProjects() {
  const ctx = useContext(ProjectsContext)
  if (!ctx) throw new Error('useProjects must be used within ProjectsProvider')
  return ctx
}
