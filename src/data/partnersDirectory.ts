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
  /** Контакты, которые партнёр сам опубликовал на своём сайте. */
  contacts?: readonly { label: string; href: string }[]
}

export const DIRECTORY_PARTNERS: ReadonlyArray<DirectoryPartner> = [
  {
    id: 'cooltraffic',
    name: 'Cool Traffic',
    avatar: '/partners/cooltraffic.webp',
    about: 'Таргет и маркетинг с ИИ: реклама в Instagram и Facebook и онлайн-курс Моли на русском языке.',
    link: 'https://cooltraffic.kz/',
    contacts: [
      { label: 'WhatsApp +7 708 942 06 32', href: 'https://wa.me/77089420632' },
      { label: 'Instagram @iamcoolbek', href: 'https://www.instagram.com/iamcoolbek/' },
    ],
  },
  {
    id: 'origanima-studio',
    name: 'Origanima Studio',
    avatar: '/partners/belek.webp',
    about: 'Студия, партнёр mimora.',
  },
  {
    id: 'shustudio',
    name: 'ShuStudio',
    avatar: '/partners/shu.webp',
    about: 'Игры для бизнеса, которые продают и обучают: промо-игры, игры лояльности и тренажёры для персонала. Работают в браузере и Telegram, без установки.',
    link: 'https://shustudio.kz/',
    contacts: [
      { label: 'WhatsApp +7 706 676 71 62', href: 'https://wa.me/77066767162' },
      { label: 'Instagram @shu_ustudio', href: 'https://www.instagram.com/shu_ustudio/' },
    ],
  },
]
