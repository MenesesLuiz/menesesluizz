import { useRef, type ComponentProps, type RefObject } from 'react'
import { KANJI_STROKES } from '@/data/kanji'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

/** Controle da escrita: draw(0) = vazio, draw(1) = escrito; strokes = total de traços (para calcular a duração). */
export type KanjiInk = { strokes: number; draw: (p: number) => void }

type KanjiProps = {
  text: string
  className?: string
  /** Em pé (tategaki) ou deitado. */
  vertical?: boolean
  /** Escreve sozinho quando entra na tela. Com false, quem chama anima pelo inkRef. */
  autoDraw?: boolean
  inkRef?: RefObject<KanjiInk | null>
}

/** Duração de cada traço, em segundos. */
export const STROKE_TIME = 0.09

/**
 * Kanji em caligrafia de pincel (fonte Yuji Boku) escrito traço a traço, na ordem real (traços do KanjiVG).
 * Cada pixel de tinta da fonte pertence ao traço do KanjiVG mais próximo e ao ponto dele: assim cada pincelada
 * aparece inteira, do começo ao fim. (Usar os traços como máscara revelava pedaços de outros traços, porque a
 * fonte e o KanjiVG não têm o mesmo desenho.) O tamanho vem do font-size.
 */
export function Kanji({ text, className, vertical = true, autoDraw = true, inkRef }: KanjiProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const chars = [...text]

  useGSAP(
    () => {
      const span = ref.current!
      const strokes = chars.reduce((n, c) => n + KANJI_STROKES[c].length, 0)
      let p = 0
      let layers: Layer[] | null = null
      let alive = true
      const draw = (v: number) => {
        p = v
        layers?.forEach((l) => paint(l, v))
      }
      // Monta (e remonta quando o tamanho muda, pois o font-size vem de vh/vw) depois que a fonte carrega.
      const ro = new ResizeObserver(async () => {
        await document.fonts.load(`100px 'Yuji Boku'`, text)
        if (!alive) return
        layers = build(span, chars, strokes)
        draw(p)
      })
      ro.observe(span)

      if (inkRef) inkRef.current = { strokes, draw }
      if (prefersReducedMotion()) draw(1)
      else if (autoDraw) {
        const pen = { p: 0 }
        gsap.to(pen, { p: 1, duration: strokes * STROKE_TIME, ease: 'none', onUpdate: () => draw(pen.p), scrollTrigger: { trigger: span, start: 'top 85%', once: true } })
      }
      return () => {
        alive = false
        ro.disconnect()
      }
    },
    { scope: ref },
  )

  return (
    <span ref={ref} role="img" aria-label={text} lang="ja" className={cn('inline-flex', vertical ? 'flex-col' : 'flex-row', className)}>
      {chars.map((_, i) => (
        <canvas key={i} aria-hidden className="block size-[1em]" />
      ))}
    </span>
  )
}

type Layer = { ctx: CanvasRenderingContext2D; img: ImageData; alpha: Uint8ClampedArray; order: Float32Array }

const SVG_NS = 'http://www.w3.org/2000/svg'
const SAMPLES = 24 // pontos por traço

function build(span: HTMLElement, chars: string[], total: number): Layer[] {
  const style = getComputedStyle(span)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const px = Math.max(1, Math.round(parseFloat(style.fontSize) * dpr))
  const k = px / 109 // o KanjiVG desenha numa caixa de 109
  const [r, g, b] = style.color.match(/\d+/g)!.map(Number)
  const step = Math.max(1, Math.round(dpr)) // o traço de cada pixel é calculado num grid de 1 px CSS
  // getPointAtLength precisa do path no documento em alguns navegadores
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.style.position = 'absolute'
  document.body.append(svg)
  let offset = 0

  const layers = [...span.querySelectorAll('canvas')].map((canvas, i) => {
    canvas.width = canvas.height = px
    const ctx = canvas.getContext('2d')!
    ctx.font = `${104 * k}px 'Yuji Boku'`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(chars[i], 54.5 * k, 54.5 * k)
    const img = ctx.getImageData(0, 0, px, px)

    // pontos de cada traço com a ordem de escrita (0 a 1 no texto todo)
    const sx: number[] = [], sy: number[] = [], so: number[] = []
    const strokes = KANJI_STROKES[chars[i]]
    strokes.forEach((d, j) => {
      const path = document.createElementNS(SVG_NS, 'path')
      path.setAttribute('d', d)
      svg.append(path)
      const len = path.getTotalLength()
      for (let s = 0; s <= SAMPLES; s++) {
        const pt = path.getPointAtLength((len * s) / SAMPLES)
        sx.push(pt.x * k)
        sy.push(pt.y * k)
        so.push((offset + j + s / SAMPLES) / total)
      }
    })
    offset += strokes.length

    const alpha = new Uint8ClampedArray(px * px)
    const order = new Float32Array(px * px)
    for (let y0 = 0; y0 < px; y0 += step)
      for (let x0 = 0; x0 < px; x0 += step) {
        let best = -1
        for (let y = y0; y < Math.min(y0 + step, px); y++)
          for (let x = x0; x < Math.min(x0 + step, px); x++) {
            const a = img.data[(y * px + x) * 4 + 3]
            if (!a) continue
            if (best < 0) {
              let min = Infinity
              for (let s = 0; s < sx.length; s++) {
                const dd = (sx[s] - x0) ** 2 + (sy[s] - y0) ** 2
                if (dd < min) (min = dd), (best = so[s])
              }
            }
            alpha[y * px + x] = a
            order[y * px + x] = best
          }
      }
    for (let q = 0; q < img.data.length; q += 4) (img.data[q] = r), (img.data[q + 1] = g), (img.data[q + 2] = b)
    return { ctx, img, alpha, order }
  })
  svg.remove()
  return layers
}

function paint({ ctx, img, alpha, order }: Layer, p: number) {
  const data = img.data
  for (let i = 0; i < alpha.length; i++) if (alpha[i]) data[i * 4 + 3] = order[i] <= p ? alpha[i] : 0
  ctx.putImageData(img, 0, 0)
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
