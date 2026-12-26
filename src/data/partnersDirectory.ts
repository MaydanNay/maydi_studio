/**
 * Партнёры для страницы /partners/list. Сюда добавляются только реальные партнёры, с их согласия.
 * Аватарки лежат в public/partners/ (квадрат 256×256, на странице обрезаются в круг).
 */
export type DirectoryPartner = {
  id: string
  name: string
  /** Путь к аватарке в public, например /partners/shu.webp. */
  avatar?: string
  kind?: 'freelancer' | 'agency'
  city?: string
  about?: string
  tags?: readonly string[]
  /** Ссылка на сайт или профиль партнёра. */
  link?: string
}

export const DIRECTORY_PARTNERS: ReadonlyArray<DirectoryPartner> = [
  { id: 'cooltraffic', name: 'Cool Traffic', avatar: '/partners/cooltraffic.webp' },
  { id: 'origanima-studio', name: 'Origanima Studio', avatar: '/partners/belek.webp' },
  { id: 'shustudio', name: 'ShuStudio', avatar: '/partners/shu.webp' },
]
