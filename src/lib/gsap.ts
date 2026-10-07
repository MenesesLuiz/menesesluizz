import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export { gsap, ScrollTrigger, useGSAP }

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Aparelho fraco ou em modo economia: sem WebGL, só o fundo estático.
 * deviceMemory e saveData não existem em todos os navegadores, por isso o fallback.
 * O Chrome arredonda deviceMemory para baixo (8 GB reais costumam virar 4), então o corte é 2 GB.
 */
export function isLowEndDevice() {
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  return (
    (nav.hardwareConcurrency ?? 8) <= 4 ||
    (nav.deviceMemory ?? 8) <= 2 ||
    nav.connection?.saveData === true
  )
}
