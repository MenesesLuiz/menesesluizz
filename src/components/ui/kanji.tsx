import { useId, useRef, type ComponentProps } from 'react'
import { KANJI_STROKES } from '@/data/kanji'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

type KanjiProps = {
  text: string
  className?: string
  /** Em pé (tategaki) ou deitado. */
  vertical?: boolean
  /**
   * Escreve sozinho quando entra na tela. Com false, quem chama anima:
   * esconda [data-ink-fill], anime [data-stroke] (strokeDashoffset 1 → 0) e mostre [data-ink-fill] no fim.
   */
  autoDraw?: boolean
}

/**
 * Kanji em caligrafia de pincel (fonte Yuji Boku) revelado pelos traços do KanjiVG, na ordem real de escrita:
 * parece tinta sendo escrita. O tamanho vem do font-size.
 */
export function Kanji({ text, className, vertical = true, autoDraw = true }: KanjiProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')

  useGSAP(
    () => {
      if (!autoDraw || prefersReducedMotion()) return
      gsap.set('[data-ink-fill]', { visibility: 'hidden' })
      gsap
        .timeline({ scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true } })
        .from('[data-stroke]', { strokeDashoffset: 1, duration: 0.2, ease: 'power1.inOut', stagger: 0.07 })
        .set('[data-ink-fill]', { visibility: 'visible' })
    },
    { scope: ref },
  )

  return (
    <span ref={ref} role="img" aria-label={text} lang="ja" className={cn('inline-flex', vertical ? 'flex-col' : 'flex-row', className)}>
      {[...text].map((char, i) => (
        <svg key={i} viewBox="0 0 109 109" width="1em" height="1em" aria-hidden className="overflow-visible">
          <defs>
            <mask id={`${id}k${i}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="149" height="149">
              {KANJI_STROKES[char].map((d, j) => (
                // pathLength=1: o traço inteiro vale 1, então o dashoffset vai de 1 (vazio) a 0 (escrito) sem medir nada.
                <path
                  key={j}
                  data-stroke
                  d={d}
                  pathLength={1}
                  strokeDasharray={1}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={18}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {/* As pinceladas da fonte não batem 100% com os traços do KanjiVG: no fim, a máscara se completa. */}
              <rect data-ink-fill x="-20" y="-20" width="149" height="149" fill="#fff" />
            </mask>
          </defs>
          <text
            x="54.5"
            y="54.5"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="104"
            fill="currentColor"
            className="font-jp"
            mask={`url(#${id}k${i})`}
          >
            {char}
          </text>
        </svg>
      ))}
    </span>
  )
}

/** Selo de carimbo (hanko): quadrado vermelho com o texto em kinari. */
export function Hanko({ children, className, ...props }: ComponentProps<'span'> & { children: string }) {
  return (
    <span
      lang="ja"
      {...props}
      className={cn('bg-beni text-kinari font-jp inline-grid place-items-center rounded-md border-2 border-kinari px-1.5 py-1 leading-none [writing-mode:vertical-rl]', className)}
    >
      {children}
    </span>
  )
}
