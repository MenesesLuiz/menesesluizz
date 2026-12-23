import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDownIcon } from 'lucide-react'
import { Higanbana } from '@/components/ui/illustrations'
import { HeroManeki } from '@/components/ui/maneki'
import { Kanji, STROKE_TIME, type KanjiInk } from '@/components/ui/kanji'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { useContent } from '@/lib/lang'
import { cn } from '@/lib/utils'

// No celular o nome quebra em duas linhas; no desktop fica em uma só.
const LINES = ['Meneses', 'Luiz.dev']
// A abertura roda uma vez por visita: ao recarregar ou trocar de página, o site entra direto.
const introSeen = () => {
  try {
    return sessionStorage.getItem('intro') === '1'
  } catch {
    return false
  }
}
const DOT_INDEX = 'MenesesLuiz'.length

export function Hero() {
  const { ui } = useContent()
  const rootRef = useRef<HTMLElement>(null)
  const charsRef = useRef<HTMLSpanElement[]>([])
  const loaderRef = useRef<HTMLDivElement>(null)
  const inkRef = useRef<KanjiInk>(null)
  const [showLoader, setShowLoader] = useState(() => !prefersReducedMotion() && !introSeen())
  useGSAP(
    () => {
      if (!showLoader || !loaderRef.current) return
      const loader = loaderRef.current
      const q = gsap.utils.selector(loader)

      // Carregamento: 進歩 escrito a pincel traço a traço, com o contador de 1 a 100 andando junto; depois a tela sobe.
      const ink = inkRef.current!
      const writing = ink.strokes * STROKE_TIME // duração total da escrita
      const pen = { p: 0 }
      const count = { value: 1 }
      const finish = () => {
        try {
          sessionStorage.setItem('intro', '1')
        } catch {
          // sem sessionStorage, a abertura só volta a rodar
        }
        setShowLoader(false)
      }
      const tl = gsap
        .timeline({ defaults: { ease: 'power2.out' } })
        .to(pen, { p: 1, duration: writing, ease: 'none', onUpdate: () => ink.draw(pen.p) }, 0)
        .to(count, {
          value: 100,
          duration: writing,
          ease: 'none',
          onUpdate: () => {
            q('[data-counter]')[0].textContent = String(Math.round(count.value))
          },
        }, 0)
        .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'power3.inOut', onComplete: finish }, '+=0.15')
        // Entrada sem fade: cada letra sobe de trás de uma linha na base (desce 100% e o recorte de baixo também,
        // então a parte visível termina sempre na base); o resto abre por recorte.
        .from(charsRef.current, { yPercent: 100, clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.out', stagger: 0.04, clearProps: 'clipPath' }, '-=0.45')
        .from('[data-hero-in]', { y: 24, clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, stagger: 0.08, clearProps: 'clipPath' }, '<0.3')
      // Clique ou tecla pula a abertura.
      const skip = () => tl.progress(1)
      loader.addEventListener('pointerdown', skip)
      window.addEventListener('keydown', skip, { once: true })
      return () => window.removeEventListener('keydown', skip)
    },
    { scope: rootRef },
  )

  let charIndex = 0

  return (
    <section ref={rootRef} id="home" className="relative isolate border-kinari flex min-h-svh flex-col overflow-hidden border-b">
      {/* Portal no <body>: dentro do hero a tela de carregamento ficaria abaixo do menu fixo. */}
      {showLoader &&
        createPortal(
          <div ref={loaderRef} data-loader aria-hidden className="bg-sumi text-kinari fixed inset-0 z-[60] flex items-center justify-center">
            {/* O contador fica fora do fluxo (absolute), então o kanji é o que fica exatamente no centro da tela. */}
            <div className="relative">
              <Kanji text="進歩" autoDraw={false} inkRef={inkRef} className="text-[22vh]" />
              <span data-counter className="font-display text-nezumi absolute top-full left-1/2 mt-6 -translate-x-1/2 text-2xl tracking-widest tabular-nums">
                1
              </span>
            </div>
          </div>,
          document.body,
        )}

      {/* Campo de higanbanas atrás do título, com as cabeças na altura dele: índigo ao fundo, vermelhas na frente. */}
      <Higanbana />

      <div className="flex flex-1 flex-col items-center justify-center px-4 pt-28 pb-16 text-center md:px-12">
        {/* O gato fica fora do fluxo, logo acima da linha de apoio: o título continua no mesmo lugar. */}
        <div className="relative">
          <HeroManeki data-hero-in className="absolute bottom-full left-1/2 mb-1 size-[min(19svh,46vw)] md:size-[min(26svh,46vw,calc(50svh-11rem))] -translate-x-1/2" />
        </div>
        <p data-hero-in className="font-display text-kinari mb-3 text-base text-balance tracking-[0.12em] md:text-xl md:tracking-[0.25em]">
          {ui.role}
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
                    className={cn('inline-block will-change-transform', i >= DOT_INDEX && 'text-beni')}
                  >
                    {char}
                  </span>
                )
              })}
            </span>
          ))}
        </h1>
        <a data-hero-in href="#projects" className="font-display bg-sumi border-kinari hover:bg-kinari hover:text-sumi mt-6 inline-flex items-center gap-2 border px-6 py-3 text-lg tracking-widest">
          {ui.seeProjects} <ArrowDownIcon className="size-4" />
        </a>
      </div>
    </section>
  )
}
