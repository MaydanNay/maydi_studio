import { useRef, type CSSProperties } from 'react'
import artBurn from '../assets/art-burn.webp'
import artCreatives from '../assets/art-creatives.webp'
import artMoney from '../assets/art-money.webp'
import artHelix from '../assets/art-helix.webp'
import artNetwork from '../assets/art-network.webp'
import artPartners from '../assets/art-partners.webp'
import artRanking from '../assets/art-ranking.webp'
import artFunnel from '../assets/art-funnel.webp'
import artBuild from '../assets/art-build.webp'
import artInterview from '../assets/art-interview.webp'
import artBrain from '../assets/art-brain.webp'
import artHandshake from '../assets/art-handshake.webp'
import artSilence from '../assets/art-silence.webp'
import artPiles from '../assets/art-piles.webp'
import artMemory from '../assets/art-memory.webp'
import crowd from '../assets/crowd-walk.webp'
import { useScene } from './dots'
import { SCENES } from './scenes'
import { crowdScene } from './walkers'

/** Пропорции картинок: место занято до загрузки, иначе переходы по якорям промахиваются. */
const ART_RATIO: Record<string, string> = {
  [artBurn]: '1048 / 738',
  [artMoney]: '1200 / 725',
  [artCreatives]: '1048 / 738',
  [artHelix]: '1158 / 511',
  [artNetwork]: '1060 / 714',
  [artPartners]: '1200 / 725',
  [artHandshake]: '1420 / 690',
  [artRanking]: '1048 / 738',
  [artFunnel]: '1048 / 738',
  [artBuild]: '1048 / 738',
  [artInterview]: '1048 / 738',
  [artBrain]: '1060 / 714',
  [artSilence]: '1048 / 738',
  [artPiles]: '1048 / 738',
  [artMemory]: '1060 / 714',
}

function artStyle(src: string) {
  return { '--ratio': ART_RATIO[src] } as CSSProperties
}

/** Картинка из точек, которая оживает на экране. */
export function DotArt({ src, className = '' }: { src: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const live = useScene(ref, SCENES[src])
  return (
    <div className={`v2-art v2-dots ${className} ${live ? 'is-live' : ''}`} style={artStyle(src)}>
      <img src={src} alt="" loading="lazy" decoding="async" />
      <canvas ref={ref} aria-hidden />
    </div>
  )
}

/** Толпа под первым экраном: картинка фоном, анимация точно поверх неё. */
export function CrowdArt() {
  const ref = useRef<HTMLCanvasElement>(null)
  const live = useScene(ref, crowdScene)
  return (
    <div className={`v2-intro__image ${live ? 'is-live' : ''}`} style={{ backgroundImage: `url(${crowd})` }} aria-hidden>
      <canvas ref={ref} />
    </div>
  )
}
