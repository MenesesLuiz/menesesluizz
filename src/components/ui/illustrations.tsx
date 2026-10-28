import { useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

// Retícula da foto de domínio público "Red spider lily (Lycoris radiata)" (Offnfopt, Wikimedia Commons), com o caule
// prolongado, em dois SVGs (vermelho e índigo). Usados como <img>: o navegador rasteriza uma vez e só move a imagem.
// (Como máscara CSS, os ~7.800 pontos eram redesenhados a cada quadro e travavam o celular.)
const SRC = { beni: '/hero/higanbana-beni.svg', ai: '/hero/higanbana-ai.svg' }

// Profundidade: 1 = na frente (vermelha, grande, mexe mais); menor = mais longe (índigo, menor, mexe menos).
// O SVG tem 50% de caule a mais embaixo: cada flor é 1,5× mais alta e desce essa sobra para fora do hero,
// assim a cabeça fica no mesmo lugar e o parallax (que sobe a flor) nunca descola o caule da borda.
const LAYERS = [
  { depth: 0.35, color: 'ai', place: '-z-10 left-[-8%] -bottom-[21vh] h-[63vh] md:left-[10%] md:-bottom-[29vh] md:h-[87vh]', flip: true },
  { depth: 0.55, color: 'ai', place: '-z-10 right-[-8%] -bottom-[18vh] h-[54vh] md:right-[9%] md:-bottom-[24vh] md:h-[72vh]' },
  // atrás do título mas na frente das índigo (-z-[5]), com o caule (a 45,7% da largura da imagem) no centro da tela
  { depth: 1, color: 'beni', place: '-z-[5] left-1/2 -bottom-[43vh] h-[129vh] -translate-x-[45.7%] md:-bottom-[48vh] md:h-[144vh]' },
] as const

/** Higanbanas em camadas: balançam pela base e fazem parallax no scroll e com o mouse. */
export function Higanbana() {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const layers = gsap.utils.toArray<HTMLElement>('[data-depth]')
      const movers = layers.map((el) => {
        const depth = Number(el.dataset.depth)
        gsap.to(el, { yPercent: -16 * depth, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
        gsap.fromTo(el.firstElementChild, { rotate: -2 }, { rotate: 2, transformOrigin: '50% 100%', duration: 2.6 + (1 - depth) * 2, ease: 'sine.inOut', yoyo: true, repeat: -1 })
        return { depth, x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }) }
      })
      const onMove = (e: PointerEvent) => {
        const mx = e.clientX / window.innerWidth - 0.5
        const my = e.clientY / window.innerHeight - 0.5
        movers.forEach((m) => {
          m.x(-mx * 70 * m.depth)
          m.y(-my * 30 * m.depth)
        })
      }
      window.addEventListener('pointermove', onMove, { passive: true })
      return () => window.removeEventListener('pointermove', onMove)
    },
    { scope: ref },
  )

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      {LAYERS.map((l) => (
        <div key={l.depth} data-depth={l.depth} className={cn('absolute aspect-[1050/2240] will-change-transform', l.place)}>
          {/* o espelho fica num elemento que o GSAP não anima: ele lê scale do CSS e desfaria o flip */}
          <div className="size-full">
            <img src={SRC[l.color]} alt="" decoding="async" className={cn('size-full select-none', 'flip' in l && '-scale-x-100')} />
          </div>
        </div>
      ))}
    </div>
  )
}
