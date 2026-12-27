export const PARTNERS_PATH = '/partners'
export const PARTNERS_LIST_PATH = '/partners/list'
export const MATERIALS_PATH = '/partners/materials'
export const OBJECTIONS_PATH = '/partners/objections'

const PROFILE = '/partners/p/'
export const partnerPath = (id: string) => `${PROFILE}${id}`
/** Партнёр из адреса его страницы; для остальных адресов null. */
export const partnerIdOf = (path: string) => (path.startsWith(PROFILE) ? decodeURIComponent(path.slice(PROFILE.length)) : null)
