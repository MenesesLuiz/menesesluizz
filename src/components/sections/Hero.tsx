import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDownIcon } from 'lucide-react'
import { Higanbana } from '@/components/ui/illustrations'
import { Kanji } from '@/components/ui/kanji'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

// No celular o nome quebra em duas linhas; no desktop fica em uma só.
const LINES = ['Meneses', 'Luiz.dev']
const DOT_INDEX = 'MenesesLuiz'.length

export function Hero() {
  const rootRef = useRef<HTMLElement>(null)
  const charsRef = useRef<HTMLSpanElement[]>([])
  const loaderRef = useRef<HTMLDivElement>(null)
  const [showLoader, setShowLoader] = useState(() => !prefersReducedMotion())
  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const loader = loaderRef.current!
      const q = gsap.utils.selector(loader)

      // Carregamento: 進歩 escrito a pincel traço a traço, com o contador de 1 a 100 andando junto; depois a tela sobe.
      const strokes = q('[data-stroke]')
      const writing = 0.18 + (strokes.length - 1) * 0.07 // duração total da escrita (último traço começa no último stagger)
      const count = { value: 1 }
      gsap.set(q('[data-ink-fill]'), { visibility: 'hidden' })
      gsap
        .timeline({ defaults: { ease: 'power2.out' } })
        .from(strokes, { strokeDashoffset: 1, duration: 0.18, ease: 'power1.inOut', stagger: 0.07 }, 0)
        .to(count, {
          value: 100,
          duration: writing,
          ease: 'none',
          onUpdate: () => {
            q('[data-counter]')[0].textContent = String(Math.round(count.value))
          },
        }, 0)
        .set(q('[data-ink-fill]'), { visibility: 'visible' })
        .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'power3.inOut', onComplete: () => setShowLoader(false) }, '+=0.4')
        // Entrada sem fade: as letras crescem a partir da base e o resto abre por recorte.
        .from(charsRef.current, { scaleY: 0, rotate: () => gsap.utils.random(-12, 12), duration: 0.9, ease: 'back.out(2)', stagger: 0.035 }, '-=0.45')
        .from('[data-hero-in]', { y: 24, clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, stagger: 0.08, clearProps: 'clipPath' }, '<0.3')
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
      {/* Portal no <body>: dentro do hero a tela de carregamento ficaria abaixo do menu fixo. */}
      {showLoader &&
        createPortal(
          <div ref={loaderRef} aria-hidden className="bg-sumi text-kinari fixed inset-0 z-[60] flex items-center justify-center">
            {/* O contador fica fora do fluxo (absolute), então o kanji é o que fica exatamente no centro da tela. */}
            <div className="relative">
              <Kanji text="進歩" autoDraw={false} className="text-[22vh]" />
              <span data-counter className="font-display text-nezumi absolute top-full left-1/2 mt-6 -translate-x-1/2 text-2xl tracking-widest tabular-nums">
                1
              </span>
            </div>
          </div>,
          document.body,
        )}

      {/* Higanbanas atrás do título: a vermelha com o caule no meio do texto e a flor em cima; as índigo mais ao fundo. */}
      <Higanbana />

      <p className="font-display text-nezumi absolute top-24 left-12 hidden text-xs tracking-[0.3em] md:block">
        No. 001 — Portfolio — 2026
      </p>

      <div className="flex flex-1 flex-col items-center justify-center px-4 pt-28 pb-16 text-center md:px-12">
        <p data-hero-in className="font-display text-nezumi mb-3 text-sm tracking-[0.3em] md:text-base">
          Desenvolvedor de sistemas
        </p>
        <h1
          aria-label="MenesesLuiz.dev"
          className="font-display text-[19vw] leading-[0.82] tracking-tight md:text-[10vw] md:whitespace-nowrap"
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
                    className={cn('inline-block origin-bottom cursor-default will-change-transform', i >= DOT_INDEX && 'text-beni')}
                  >
                    {char}
                  </span>
                )
              })}
            </span>
          ))}
        </h1>
        <a data-hero-in href="#trabalhos" className="text-nezumi hover:text-kinari mt-6 inline-flex items-center gap-2 text-sm">
          Ver trabalhos <ArrowDownIcon className="size-4" />
        </a>
      </div>
    </section>
  )
}
