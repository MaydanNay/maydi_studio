export type ValidationMetric = {
  kicker: string
  beta?: boolean
  stat: string
  note: string
  body: string
}

/** Три раздельные метрики валидации — единый источник для главной и страницы партнёров. */
export const VALIDATION_METRICS: readonly ValidationMetric[] = [
  {
    kicker: 'Реклама и креативы',
    stat: '1 000+',
    note: 'реальных бизнес-креативов от агентств',
    body: 'Совпадение по кликам 75–83%.',
  },
  {
    kicker: 'Опросы и решения',
    stat: '+150к',
    note: 'реальных опросов и решений, по 20–30 тестов на каждый',
    body: 'Общее совпадение 73–81%.',
  },
  {
    kicker: 'Лендинги и сайты',
    stat: '50+',
    note: 'блоки отвала и сложные места в тексте',
    body: 'Совпадение с данными веб-аналитики ~60%.',
  },
] as const

export const VALIDATION_DISCLAIMER =
  'Честно: mimora не обещает точный прогноз продаж. Это пре-тест — отсеять откровенно слабое и найти дыры в воронке до покупки трафика.'
