/** Первые экраны лендингов: своя сцена у каждой аудитории. Всё на CSS, без картинок. */
import type { CSSProperties } from 'react'

// 0 — слабый макет гаснет, 1 и 2 — победители.
const ADS = [0, 0, 1, 0, 0, 0, 0, 0, 0, 2, 0, 0]

export function CreativesArt() {
  let weak = 0
  return (
    <div className="v2-scene v2-scene--ads" aria-hidden>
      {ADS.map((kind, i) => (
        <div key={i} className={`v2-ad ${kind ? 'is-win' : 'is-weak'}`} style={{ animationDelay: kind ? undefined : `${((weak++ * 7) % 10) * 0.22}s` }}>
          <i className={`v2-ad__pic v2-ad__pic--${i % 3}`} />
          <b />
          <b />
          {kind ? <span>в кабинет</span> : null}
        </div>
      ))}
    </div>
  )
}

export function RoastArt() {
  return (
    <div className="v2-scene v2-scene--site" aria-hidden>
      <div className="v2-site">
        <div className="v2-site__bar">
          <i />
          <i />
          <i />
        </div>
        <div className="v2-site__body">
          <div className="v2-site__block v2-site__hero">
            <b />
            <b />
            <em />
            <span className="v2-pin v2-pin--1">непонятно, что продаёте</span>
          </div>
          <div className="v2-site__block v2-site__cards">
            <i />
            <i />
            <i />
            <span className="v2-pin v2-pin--2">не верю обещаниям</span>
          </div>
          <div className="v2-site__block v2-site__form">
            <b />
            <em />
            <span className="v2-pin v2-pin--3">где цена?</span>
          </div>
          <div className="v2-site__scan" />
        </div>
      </div>
    </div>
  )
}

// Короткие пересказы ответов из примера ниже на странице.
const SAYS = ['А как вернуть деньги?', 'Зачем ещё одно приложение?', 'Попробую, если видно окна']

export function CustdevArt() {
  return (
    <div className="v2-scene v2-scene--talk" aria-hidden>
      {SAYS.map((say, i) => (
        <div key={say} className={`v2-talk v2-talk--${i + 1}`}>
          <p>{say}</p>
          <div className="v2-talk__man">
            <i />
            <i />
          </div>
        </div>
      ))}
    </div>
  )
}

// Возражения и правки из примера ниже на странице, коротко.
const DOUBTS = [
  ['Не верю сроку', 'Кейсы с датами'],
  ['Страх звонка ради цены', 'Вилка цены до заявки'],
  ['Не моя аудитория', 'Один сегмент'],
]

export function ObjectionsArt() {
  return (
    <div className="v2-scene v2-scene--doubts" aria-hidden>
      {DOUBTS.map(([doubt, fix], i) => (
        <div key={doubt} className="v2-doubt" style={{ '--at': i } as CSSProperties}>
          <p>
            <span>{doubt}</span>
          </p>
          <p>
            <svg viewBox="0 0 16 12" width="16" height="12" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 6l5 5 9-10" pathLength="1" />
            </svg>
            {fix}
          </p>
        </div>
      ))}
    </div>
  )
}
