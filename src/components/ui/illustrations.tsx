import { useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

// Retícula da foto de domínio público "Red spider lily (Lycoris radiata)" (Offnfopt, Wikimedia Commons), em SVGs
// usados como <img>: o navegador rasteriza uma vez e só move a imagem. (Como máscara CSS, os milhares de pontos eram
// redesenhados a cada quadro e travavam o celular.) O SVG termina com o caule reto; daí até o chão ele continua num
// ladrilho com as mesmas 3 colunas de pontos, assim chega ao chão em qualquer tela sem pesar o arquivo.
// w/h: tamanho do SVG; hx/hy: centro da cabeça em frações; sx: centro do caule reto, em unidades do SVG.
const KINDS = {
  'ai-reta': { src: '/hero/campo-ai-reta.svg', color: '#22375a', w: 1042, h: 1457, hx: 0.5, hy: 0.1774, sx: 476 },
  'ai-inclinada': { src: '/hero/campo-ai-inclinada.svg', color: '#22375a', w: 1006, h: 1575, hx: 0.5, hy: 0.2057, sx: 682 },
  'beni-reta': { src: '/hero/campo-beni-reta.svg', color: '#d7261e', w: 1042, h: 1457, hx: 0.5, hy: 0.1774, sx: 476 },
}
const stemTile = (color: string) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 15 5'%3E%3Cg fill='${color.replace('#', '%23')}'%3E%3Ccircle cx='2.5' cy='2.5' r='2.1'/%3E%3Ccircle cx='7.5' cy='2.5' r='2.1'/%3E%3Ccircle cx='12.5' cy='2.5' r='2.1'/%3E%3C/g%3E%3C/svg%3E")`
type Kind = keyof typeof KINDS

// Linha do morro (desenho de Luiz sobre o hero, baixada para o terço de baixo e achatada para o caule não dominar):
// [x %, altura das cabeças em fração do hero].
const HILL = [[0, 0.83], [7, 0.8], [18, 0.756], [29, 0.747], [40, 0.726], [52, 0.72], [63, 0.723], [74, 0.741], [91, 0.75], [100, 0.8]]
const hillY = (x: number) => {
  const i = HILL.findIndex(([px]) => px >= x)
  if (i <= 0) return HILL[Math.max(i, 0)][1]
  const [x0, y0] = HILL[i - 1], [x1, y1] = HILL[i]
  return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)
}

// Campo em três fileiras: o fundo é pequeno, índigo, um pouco acima da linha e mexe pouco; a frente é grande, vermelha,
// um pouco abaixo e mexe mais. size em unidades --u (1svh, ou 1,2vw em telas estreitas).
const ROWS = [
  { depth: 0.25, count: 15, size: 13, lift: -0.05, z: '-z-10', kinds: ['ai-reta', 'ai-inclinada', 'ai-inclinada'] },
  { depth: 0.55, count: 9, size: 21, lift: 0, z: '-z-[8]', kinds: ['ai-reta', 'ai-inclinada', 'beni-reta'] },
  { depth: 1, count: 5, size: 32, lift: 0.07, z: '-z-[5]', kinds: ['beni-reta', 'beni-reta', 'ai-inclinada'] },
] as const

// Sorteio com semente fixa: o campo parece espontâneo, mas é sempre o mesmo (e igual no servidor e no cliente).
let seed = 94
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const FIELD = ROWS.map((row) => ({
  ...row,
  flowers: Array.from({ length: row.count }, (_, i) => ({
    x: ((i + 0.5) / row.count) * 104 - 2 + (rand() - 0.5) * (80 / row.count),
    kind: row.kinds[Math.floor(rand() * row.kinds.length)] as Kind,
    flip: rand() < 0.5,
    scale: 0.8 + rand() * 0.4,
    lift: (rand() - 0.5) * 0.06,
    lean: (rand() - 0.5) * 14, // graus; o caule inteiro tomba um pouco, girando pela cabeça
    wide: i % 2 === 1, // no celular fica metade
  })),
}))

/** Campo de higanbanas: cada uma balança no seu ritmo, e cada fileira faz parallax no scroll e com o mouse. */
export function Higanbana() {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.utils.toArray<HTMLElement>('[data-sway]').forEach((el) => {
        gsap.fromTo(el, { rotate: -1 }, { rotate: 1, transformOrigin: '50% 100%', duration: gsap.utils.random(2.6, 4.6), delay: -gsap.utils.random(0, 4), ease: 'sine.inOut', yoyo: true, repeat: -1 })
      })
      const movers = gsap.utils.toArray<HTMLElement>('[data-depth]').map((el) => {
        const depth = Number(el.dataset.depth)
        gsap.to(el, { yPercent: -16 * depth, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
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
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 [--u:min(1svh,1.2vw)]">
      {FIELD.map((row) => (
        <div key={row.depth} data-depth={row.depth} className={cn('absolute inset-0 will-change-transform', row.z)}>
          {row.flowers.map(({ x, kind, flip, scale, lift, lean, wide }) => {
            const k = KINDS[kind]
            const size = row.size * scale
            // posiciona pelo centro da cabeça: x na largura, y na linha do morro
            const style = {
              left: `calc(${x}% - var(--u) * ${size * k.hx})`,
              top: `calc(${(hillY(x) + row.lift + lift) * 100}% - var(--u) * ${((size * k.h) / k.w) * k.hy})`,
              width: `calc(var(--u) * ${size})`,
              transform: `rotate(${lean}deg)${flip ? ' scaleX(-1)' : ''}`,
              transformOrigin: `${k.hx * 100}% ${k.hy * 100}%`,
            }
            return (
              <div key={x} style={style} className={cn('absolute', wide && 'hidden md:block')}>
                {/* o balanço fica num elemento à parte; o espelho fica no transform fixo acima, que o GSAP não anima */}
                <div data-sway className="relative will-change-transform">
                  <img src={k.src} alt="" decoding="async" className="w-full select-none" />
                  {/* o último ponto do SVG fica 6 unidades acima da borda: o ladrilho começa 3,5 abaixo dele para manter o passo de 5 */}
                  <div
                    className="absolute h-[200svh]"
                    style={{
                      top: `${(1 - 3.5 / k.h) * 100}%`,
                      left: `${((k.sx - 7.5) / k.w) * 100}%`,
                      width: `${(15 / k.w) * 100}%`,
                      backgroundImage: stemTile(k.color),
                      backgroundSize: '100% auto',
                      backgroundRepeat: 'repeat-y',
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
