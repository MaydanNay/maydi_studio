/**
 * Партнёры для страницы /partners/list. Сюда добавляются только реальные партнёры, с их согласия.
 * Пока список пуст, страница показывает приглашение стать партнёром.
 */
export type DirectoryPartner = {
  id: string
  name: string
  kind: 'freelancer' | 'agency'
  city?: string
  about: string
  tags?: readonly string[]
  /** Ссылка на сайт или профиль партнёра. */
  link?: string
}

export const DIRECTORY_PARTNERS: ReadonlyArray<DirectoryPartner> = []
