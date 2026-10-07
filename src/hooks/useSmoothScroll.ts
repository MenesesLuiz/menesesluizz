import Lenis from 'lenis'
import { useEffect } from 'react'
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap'

/** Lenis movido pelo ticker do GSAP: um único loop de animação para a página toda. */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return

    // offset: desconta a barra fixa do topo ao navegar pelos links do menu.
    const lenis = new Lenis({ anchors: { offset: -64 }, lerp: 0.1 })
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
