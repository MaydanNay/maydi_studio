/** Вкладки блока «Тест до первого клика»: что проверяем и как это выглядит по шагам. */
export type SolutionStep = { title: string; body: readonly [string, string] }
export type SolutionTab = { id: string; label: string; steps: readonly [SolutionStep, SolutionStep, SolutionStep, SolutionStep] }

const titles = { material: 'Материал', audience: 'AI-аудитория', objections: 'Возражения', result: 'Вывод' } as const

export const solutionTabs: ReadonlyArray<SolutionTab> = [
  {
    id: 'ads',
    label: 'Реклама',
    steps: [
      { title: titles.material, body: ['Объявление: текст и картинка —', 'то, что собираетесь запускать.'] },
      { title: titles.audience, body: ['100+ AI-респондентов под вашу ЦА —', 'минимум для теста рекламы.'] },
      { title: titles.objections, body: ['Что смутило, чему не поверили —', 'карта дыр до рекламы.'] },
      { title: 'Версия для трафика', body: ['Правки по сигналам аудитории.', 'В рекламу — уже проверенный вариант.'] },
    ],
  },
  {
    id: 'creatives',
    label: 'Креативы',
    steps: [
      { title: titles.material, body: ['От 2 до 15 картинок —', 'баннеры, обложки, визуалы.'] },
      { title: titles.audience, body: ['AI-люди из вашей ЦА выбирают', 'лучший вариант и объясняют выбор.'] },
      { title: titles.objections, body: ['Что в каждом креативе не зацепило —', 'и почему.'] },
      { title: 'Победитель', body: ['Лучший креатив и правки по остальным.', 'В рекламу — самый сильный.'] },
    ],
  },
  {
    id: 'sites',
    label: 'Сайты',
    steps: [
      { title: titles.material, body: ['Ссылка на лендинг и цена оффера —', 'то, что видит посетитель.'] },
      { title: titles.audience, body: ['AI-посетители читают страницу', 'как ваш покупатель, блок за блоком.'] },
      { title: titles.objections, body: ['Где потеряли доверие и что не поняли —', 'карта дыр до запуска трафика.'] },
      { title: 'Версия для трафика', body: ['Правки по блокам страницы.', 'Трафик — на проверенный лендинг.'] },
    ],
  },
  {
    id: 'offers',
    label: 'Офферы',
    steps: [
      { title: titles.material, body: ['Оффер, заголовок или идея —', 'одна формулировка или несколько.'] },
      { title: titles.audience, body: ['AI-люди из нужных сегментов', 'реагируют за несколько минут.'] },
      { title: titles.objections, body: ['Что смутило, чему не поверили —', 'и что остановит решение.'] },
      { title: 'Лучший вариант', body: ['Правки формулировки и повторная проверка.', 'В запуск — сильнейший оффер.'] },
    ],
  },
  {
    id: 'prices',
    label: 'Цены',
    steps: [
      { title: titles.material, body: ['Цена и условия предложения —', 'то, что увидит покупатель.'] },
      { title: titles.audience, body: ['AI-люди из вашей ЦА реагируют', 'на цену в контексте предложения.'] },
      { title: titles.objections, body: ['Что кажется дорогим или непонятным —', 'чему не верят.'] },
      { title: titles.result, body: ['Правки подачи цены.', 'Сравнение вариантов до запуска.'] },
    ],
  },
  {
    id: 'scripts',
    label: 'Скрипты продаж',
    steps: [
      { title: titles.material, body: ['Скрипт звонка или переписки —', 'текст, который говорит менеджер.'] },
      { title: titles.audience, body: ['AI-покупатели слушают скрипт', 'так, как его услышит ваша ЦА.'] },
      { title: titles.objections, body: ['Где скрипт давит, путает или теряет —', 'и что отвечают клиенты.'] },
      { title: titles.result, body: ['Правки скрипта по реакциям.', 'В отдел продаж — проверенная версия.'] },
    ],
  },
  {
    id: 'custdev',
    label: 'Кастдев',
    steps: [
      { title: 'Гипотеза', body: ['Гипотеза и от 3 вопросов —', 'о проблеме, а не о продукте.'] },
      { title: titles.audience, body: ['Интервью с AI-людьми из вашей ЦА —', 'диалог, а не анкета.'] },
      { title: 'Боли и страхи', body: ['Мотивы и сомнения в ответах дословно —', 'что на самом деле останавливает.'] },
      { title: titles.result, body: ['Выводы и силы выбора по итогам интервью.', 'Гипотезы — по приоритету.'] },
    ],
  },
  {
    id: 'polls',
    label: 'Опросы',
    steps: [
      { title: 'Вопрос', body: ['Вопрос и варианты ответа —', 'закрытый выбор.'] },
      { title: titles.audience, body: ['AI-люди из вашей ЦА голосуют', 'и поясняют выбор.'] },
      { title: titles.objections, body: ['Почему выбрали именно это —', 'что отвергли и почему.'] },
      { title: titles.result, body: ['Расклад по вариантам.', 'Решение — на сильнейшем.'] },
    ],
  },
]
