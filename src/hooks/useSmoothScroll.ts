import Lenis from 'lenis'
import { useEffect } from 'react'
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap'

/** Lenis movido pelo ticker do GSAP: um único loop de animação para a página toda. */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return

    // A barra fixa já é descontada pelo scroll-padding-top do CSS, que o Lenis respeita.
    const lenis = new Lenis({ anchors: true, lerp: 0.1 })
    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])
}
