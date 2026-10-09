import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDownIcon } from 'lucide-react'
import { isLowEndDevice } from '@/lib/device'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

const HeroCanvas = lazy(() => import('./HeroCanvas'))

// No celular o nome quebra em duas linhas; no desktop fica em uma só.
const LINES = ['Meneses', 'Luiz.dev']
const DOT_INDEX = 'MenesesLuiz'.length

export function Hero() {
  const rootRef = useRef<HTMLElement>(null)
  const charsRef = useRef<HTMLSpanElement[]>([])
  const [showCanvas, setShowCanvas] = useState(false)

  // O three.js só é baixado depois da primeira pintura, e nunca em aparelho fraco.
  useEffect(() => {
    if (prefersReducedMotion() || isLowEndDevice()) return
    const id = window.setTimeout(() => setShowCanvas(true), 600)
    return () => window.clearTimeout(id)
  }, [])

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        // Entrada sem fade: as letras crescem a partir da base e os textos abrem por recorte.
        .from(charsRef.current, { scaleY: 0, rotate: () => gsap.utils.random(-12, 12), duration: 1, ease: 'back.out(2)', stagger: 0.035 }, 0.15)
        .from('[data-hero-in]', { y: 24, clipPath: 'inset(0% 0% 100% 0%)', duration: 1, stagger: 0.08, clearProps: 'clipPath' }, 0.6)
    },
    { scope: rootRef },
  )

  // Pulo em onda: a letra sob o cursor (ou o dedo) pula mais alto e as vizinhas acompanham.
  const jump = contextSafe((origin: number) => {
    if (prefersReducedMotion()) return
    charsRef.current.forEach((el, i) => {
      const distance = Math.abs(i - origin)
      // Letra no ar (ou esperando o atraso) não recomeça: senão o tilt troca de lado no meio do pulo.
      if (distance > 3 || gsap.getTweensOf(el).length) return
      gsap.to(el, {
        keyframes: [
          { yPercent: -(34 - distance * 8), scaleY: 1.06, rotate: (i - origin) * 3, duration: 0.22, ease: 'power2.out' },
          { yPercent: 0, scaleY: 1, rotate: 0, duration: 0.6, ease: 'bounce.out' },
        ],
        delay: distance * 0.05,
      })
    })
  })

  let charIndex = 0

  return (
    <section ref={rootRef} id="inicio" className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <div
        aria-hidden
        className="bg-ink absolute inset-0 -z-10"
      >
        {showCanvas && (
          <Suspense fallback={null}>
            <HeroCanvas />
          </Suspense>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-center px-4 pt-24 md:px-12">
        <p data-hero-in className="font-display text-lilac bg-ink mb-4 w-fit py-1 pr-3 text-sm tracking-[0.3em] md:text-base">
          Desenvolvedor de sistemas
        </p>
        <h1
          aria-label="MenesesLuiz.dev"
          className="font-display text-[23vw] leading-[0.82] tracking-tight md:text-[12.4vw] md:whitespace-nowrap"
        >
          {LINES.map((line) => (
            <span key={line} aria-hidden className="block md:inline">
              {[...line].map((char) => {
                const i = charIndex++
                return (
                  <span
                    key={i}
                    ref={(el) => {
                      if (el) charsRef.current[i] = el
                    }}
                    onPointerEnter={() => jump(i)}
                    className={cn('inline-block origin-bottom cursor-default will-change-transform', i >= DOT_INDEX && 'text-crimson')}
                  >
                    {char}
                  </span>
                )
              })}
            </span>
          ))}
        </h1>
      </div>

      <div data-hero-in className="text-muted-foreground flex items-end justify-end px-4 pb-8 text-sm md:px-12">
        <a href="#trabalhos" className="hover:text-bone bg-ink inline-flex items-center gap-2 py-1 pl-3">
          Ver trabalhos <ArrowDownIcon className="size-4 animate-bounce" />
        </a>
      </div>
    </section>
  )
}
