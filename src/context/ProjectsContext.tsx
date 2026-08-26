import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  emptyProject,
  getHomeProjects,
  getNextProjectFrom,
  getProjectFrom,
  slugify,
  type Project,
} from '../lib/projects'
import { loadProjects, resetProjects, saveProjects } from '../lib/projectStore'

type ProjectsContextValue = {
  projects: Project[]
  homeProjects: Project[]
  getProject: (slug: string) => Project | null
  getNextProject: (slug: string) => Project | null
  upsertProject: (project: Project, previousSlug?: string) => { ok: true } | { ok: false; error: string }
  deleteProject: (slug: string) => void
  moveProject: (slug: string, direction: -1 | 1) => void
  resetToSeed: () => void
  createDraft: () => Project
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null)

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(() => loadProjects())

  const commit = useCallback((next: Project[]) => {
    setProjects(next)
    saveProjects(next)
  }, [])

  const upsertProject = useCallback(
    (project: Project, previousSlug?: string) => {
      const slug = slugify(project.slug || project.name)
      if (!slug) return { ok: false as const, error: 'Укажите название или slug' }
      if (!project.name.trim()) return { ok: false as const, error: 'Укажите название проекта' }
      if (!project.hero.trim()) return { ok: false as const, error: 'Нужна обложка (фото или видео)' }

      const nextProject: Project = {
        ...project,
        slug,
        headlineLines: project.headlineLines.map((l) => l.trim()).filter(Boolean),
        gallery: project.gallery.filter(Boolean),
        overlay: project.overlay?.trim() || undefined,
      }

      const list = [...projects]
      const oldSlug = previousSlug ?? slug
      const existingIndex = list.findIndex((p) => p.slug === oldSlug)
      const clash = list.find((p) => p.slug === slug && p.slug !== oldSlug)
      if (clash) return { ok: false as const, error: `Slug «${slug}» уже занят` }

      if (existingIndex >= 0) list[existingIndex] = nextProject
      else list.push(nextProject)

      commit(list)
      return { ok: true as const }
    },
    [commit, projects],
  )

  const deleteProject = useCallback(
    (slug: string) => {
      commit(projects.filter((p) => p.slug !== slug))
    },
    [commit, projects],
  )

  const moveProject = useCallback(
    (slug: string, direction: -1 | 1) => {
      const i = projects.findIndex((p) => p.slug === slug)
      const j = i + direction
      if (i < 0 || j < 0 || j >= projects.length) return
      const list = [...projects]
      const tmp = list[i]
      list[i] = list[j]
      list[j] = tmp
      commit(list)
    },
    [commit, projects],
  )

  const resetToSeed = useCallback(() => {
    commit(resetProjects())
  }, [commit])

  const value = useMemo<ProjectsContextValue>(
    () => ({
      projects,
      homeProjects: getHomeProjects(projects),
      getProject: (slug) => getProjectFrom(projects, slug),
      getNextProject: (slug) => getNextProjectFrom(projects, slug),
      upsertProject,
      deleteProject,
      moveProject,
      resetToSeed,
      createDraft: emptyProject,
    }),
    [projects, upsertProject, deleteProject, moveProject, resetToSeed],
  )

  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>
}

export function useProjects() {
  const ctx = useContext(ProjectsContext)
  if (!ctx) throw new Error('useProjects must be used within ProjectsProvider')
  return ctx
}
