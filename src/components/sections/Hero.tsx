import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDownIcon } from 'lucide-react'
import { gsap, isLowEndDevice, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

const HeroCanvas = lazy(() => import('./HeroCanvas'))

// No celular o nome quebra em duas linhas; no desktop fica em uma só.
const LINES = ['Meneses', 'Luiz.dev']
const DOT_INDEX = 'MenesesLuiz'.length

export function Hero() {
  const rootRef = useRef<HTMLElement>(null)
  const charsRef = useRef<HTMLSpanElement[]>([])
  const [showCanvas, setShowCanvas] = useState(false)
  const [canvasReady, setCanvasReady] = useState(false)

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
        .from(charsRef.current, { yPercent: 80, opacity: 0, rotate: () => gsap.utils.random(-12, 12), duration: 1.2, stagger: 0.035 }, 0.15)
        .from('[data-hero-fade]', { y: 16, opacity: 0, duration: 1, stagger: 0.08 }, 0.7)
    },
    { scope: rootRef },
  )

  // Pulo em onda: a letra sob o cursor (ou o dedo) pula mais alto e as vizinhas acompanham.
  const jump = contextSafe((origin: number) => {
    if (prefersReducedMotion()) return
    charsRef.current.forEach((el, i) => {
      const distance = Math.abs(i - origin)
      if (distance > 3) return
      gsap.to(el, {
        keyframes: [
          { yPercent: -(34 - distance * 8), scaleY: 1.06, rotate: (i - origin) * 3, duration: 0.22, ease: 'power2.out' },
          { yPercent: 0, scaleY: 1, rotate: 0, duration: 0.6, ease: 'bounce.out' },
        ],
        delay: distance * 0.05,
        overwrite: 'auto', // interrompe só o pulo anterior, sem cortar o fade de entrada
      })
    })
  })

  let charIndex = 0

  return (
    <section ref={rootRef} id="inicio" className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_70%_30%,rgb(192_214_132/0.14),transparent_70%),radial-gradient(40%_40%_at_20%_80%,rgb(229_61_0/0.12),transparent_70%)]"
      >
        {showCanvas && (
          <Suspense fallback={null}>
            <div className={cn('size-full transition-opacity duration-[1500ms]', canvasReady ? 'opacity-100' : 'opacity-0')}>
              <HeroCanvas onReady={() => setCanvasReady(true)} />
            </div>
          </Suspense>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-center px-4 pt-24 md:px-12">
        <p data-hero-fade className="font-display text-olive mb-4 text-sm tracking-[0.3em] md:text-base">
          Desenvolvedor de sites criativos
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
                    className={cn('inline-block origin-bottom cursor-default will-change-transform', i >= DOT_INDEX && 'text-flame')}
                  >
                    {char}
                  </span>
                )
              })}
            </span>
          ))}
        </h1>
        <p data-hero-fade className="text-muted-foreground mt-8 max-w-md text-base md:text-lg">
          Sites rápidos e leves, com movimento na medida certa, para marcas que querem ser lembradas.
        </p>
      </div>

      <div data-hero-fade className="text-muted-foreground flex items-end justify-between px-4 pb-8 text-sm md:px-12">
        <p>Disponível para freelas</p>
        <a href="#trabalhos" className="hover:text-foreground inline-flex items-center gap-2 transition-colors">
          Ver trabalhos <ArrowDownIcon className="size-4 animate-bounce" />
        </a>
      </div>
    </section>
  )
}
