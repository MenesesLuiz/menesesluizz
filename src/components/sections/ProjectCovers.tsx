import { useRef, type CSSProperties, type SVGProps } from 'react'
import type { Project } from '@/data/site'
import { isLowEndDevice } from '@/lib/device'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { useContent, useLang } from '@/lib/lang'
import { cn } from '@/lib/utils'

/**
 * O SVG já nasce no último quadro: aparelho fraco e movimento reduzido veem a capa pronta, sem animação.
 * Só cores sólidas: o que surge entra por corte seco ou escala, nunca por fade.
 */
type Build = (tl: gsap.core.Timeline) => void

const HIDDEN: CSSProperties = { visibility: 'hidden' }

function useCoverAnimation(build: Build) {
  const ref = useRef<SVGSVGElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion() || isLowEndDevice()) return
      const tl = gsap.timeline({ paused: true })
      build(tl)
      // Roda uma vez, quando a capa aparece bem na tela, e fica parada no último quadro.
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          tl.play()
          observer.disconnect()
        },
        { threshold: 0.5 },
      )
      observer.observe(ref.current!)
      return () => observer.disconnect()
    },
    { scope: ref },
  )

  return ref
}

/** Corte seco: o elemento aparece de uma vez no tempo indicado. */
function show(tl: gsap.core.Timeline, target: string, at: number, stagger = 0) {
  tl.fromTo(target, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001, ease: 'none', stagger }, at)
}

function Typed({ text, ...props }: { text: string } & SVGProps<SVGTextElement>) {
  return (
    <text {...props} style={{ whiteSpace: 'pre' }}>
      {[...text].map((char, i) => (
        <tspan key={i} className="ch">
          {char}
        </tspan>
      ))}
    </text>
  )
}

function Cover({ svgRef, className, children }: { svgRef: React.Ref<SVGSVGElement>; className?: string; children: React.ReactNode }) {
  return (
    <svg
      ref={svgRef}
      aria-hidden
      viewBox="0 0 640 400"
      className={cn('font-display size-full transition-transform duration-700 ease-out group-hover:scale-[1.03]', className)}
    >
      {children}
    </svg>
  )
}

/** ChatPay: o pedido no chat, o modelo aciona as 4 ferramentas do MCP e o carimbo fecha a compra. */
const TOOLS = [
  { x: 58, y: 198 },
  { x: 232, y: 198 },
  { x: 58, y: 276 },
  { x: 232, y: 276 },
]

function ChatPayCover({ className }: { className?: string }) {
  const { cover } = useContent()
  const ref = useCoverAnimation((tl) => {
    tl.fromTo('.user', { scale: 0, transformOrigin: '100% 100%' }, { scale: 1, duration: 0.35, ease: 'back.out(1.6)' }, 0.2)
    show(tl, '.user .ch', 0.5, 0.03)
    tl.fromTo('.bot', { scale: 0, transformOrigin: '0% 0%' }, { scale: 1, duration: 0.35, ease: 'back.out(1.3)' }, 1.3)
    show(tl, '.tool-on', 1.9, 0.5)
    tl.fromTo('.tool-on', { scale: 0.7, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25, ease: 'back.out(3)', stagger: 0.5, immediateRender: false }, 1.9)
    show(tl, '.stamp', 4.2)
    tl.fromTo('.stamp', { scale: 3, rotation: 24, transformOrigin: '50% 50%' }, { scale: 1, rotation: -12, duration: 0.2, ease: 'power4.in', immediateRender: false }, 4.2)
    tl.fromTo('.scene', { x: 0, y: 0 }, { x: -7, y: 5, duration: 0.05, ease: 'none', yoyo: true, repeat: 3, immediateRender: false }, 4.4)
  })

  return (
    <Cover svgRef={ref} className={className}>
      <g className="scene">
        <g className="user">
          <path d="M254 34h332a20 20 0 0 1 20 20v76l-34-20H254a20 20 0 0 1-20-20V54a20 20 0 0 1 20-20Z" className="fill-kinari" />
          <Typed text={cover.ask} x={420} y={85} textAnchor="middle" fontSize={36} className="fill-sumi" />
        </g>

        <g className="bot">
          <rect x={34} y={136} width={382} height={230} rx={20} className="fill-sumi" />
          <text x={58} y={180} fontSize={26} className="fill-nezumi">
            {cover.tools}
          </text>
          {TOOLS.map((tool, i) => (
            <g key={i}>
              <rect x={tool.x} y={tool.y} width={160} height={62} rx={8} fill="none" strokeWidth={2} className="stroke-nezumi" />
              <g className="tool-on">
                <rect x={tool.x} y={tool.y} width={160} height={62} rx={8} className="fill-kinari" />
                <text x={tool.x + 80} y={tool.y + 41} textAnchor="middle" fontSize={28} className="fill-sumi">
                  {cover.toolNames[i]}
                </text>
              </g>
            </g>
          ))}
        </g>

        <g transform="translate(518 264)">
          <g className="stamp" transform="rotate(-12)">
            <circle r={92} className="fill-kinari" />
            <circle r={78} fill="none" strokeWidth={6} className="stroke-beni" />
            <text y={23} textAnchor="middle" fontSize={66} className="fill-beni">
              {cover.paid}
            </text>
          </g>
        </g>
      </g>
    </Cover>
  )
}

/** Context Keeper: a sessão enche, a compactação apaga tudo e as notas voltam da base para a sessão. */
const NOTES = [
  { sheetY: 52, rowY: 92 },
  { sheetY: 142, rowY: 148 },
  { sheetY: 232, rowY: 204 },
]
const CHAT_LINES = [230, 276, 190, 292, 244, 150]
const BAR_WIDTH = 292
const BAR_LOW = 41

function ContextKeeperCover({ className }: { className?: string }) {
  const { cover } = useContent()
  const ref = useCoverAnimation((tl) => {
    tl.fromTo('.line', { autoAlpha: 1, scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.2, ease: 'power2.out', stagger: 0.28 }, 0.2)
    tl.fromTo('.bar', { attr: { width: BAR_LOW } }, { attr: { width: BAR_WIDTH }, duration: 1.8, ease: 'none' }, 0.2)
    tl.fromTo('.pct', { textContent: 14 }, { textContent: 100, snap: { textContent: 1 }, duration: 1.8, ease: 'none' }, 0.2)

    show(tl, '.compact', 2.1)
    tl.fromTo('.compact', { scale: 2.4, rotation: 8, transformOrigin: '50% 50%' }, { scale: 1, rotation: -6, duration: 0.2, ease: 'power4.in', immediateRender: false }, 2.1)
    tl.fromTo('.window', { x: 0, y: 0 }, { x: -6, y: 4, duration: 0.05, ease: 'none', yoyo: true, repeat: 3, immediateRender: false }, 2.3)

    tl.to('.line', { scaleY: 0, transformOrigin: '50% 50%', duration: 0.18, ease: 'power3.in', stagger: 0.03 }, 2.8)
    tl.to('.bar', { attr: { width: BAR_LOW }, duration: 0.3, ease: 'power3.out' }, 2.9)
    tl.to('.pct', { textContent: 14, snap: { textContent: 1 }, duration: 0.3, ease: 'none' }, 2.9)
    tl.to('.compact', { autoAlpha: 0, duration: 0.001, ease: 'none' }, 3.2)

    // Cada nota sai da sua folha na pilha e cai na sessão.
    NOTES.forEach((note, i) => {
      const at = 3.5 + i * 0.35
      tl.fromTo(`.row-${i}`, { x: 330, y: note.sheetY - note.rowY + 30 }, { x: 0, y: 0, duration: 0.45, ease: 'power3.out' }, at)
      show(tl, `.row-${i}`, at)
      tl.fromTo(`.sheet-${i}`, { x: 0 }, { x: 12, duration: 0.1, ease: 'power2.out', yoyo: true, repeat: 1, immediateRender: false }, at)
    })
  })

  return (
    <Cover svgRef={ref} className={className}>
      <g className="window">
        <rect x={36} y={40} width={340} height={320} rx={12} strokeWidth={3} className="fill-sumi stroke-kinari" />
        <text x={60} y={78} fontSize={26} className="fill-nezumi">
          {cover.session}
        </text>
        {CHAT_LINES.map((width, i) => (
          <rect key={i} x={60} y={96 + i * 27} width={width} height={14} className="line fill-nezumi" style={HIDDEN} />
        ))}
        <text x={60} y={300} fontSize={26} className="fill-kinari">
          {cover.context} <tspan className="pct">14</tspan>%
        </text>
        <rect x={60} y={316} width={BAR_WIDTH} height={20} fill="none" strokeWidth={2} className="stroke-kinari" />
        <rect x={60} y={316} width={BAR_LOW} height={20} className="bar fill-beni" />
      </g>

      {NOTES.map((note, i) => (
        <g key={i} className={`sheet-${i}`}>
          <rect x={414} y={note.sheetY} width={190} height={116} strokeWidth={3} className="fill-kinari stroke-ai" />
          <text x={432} y={note.sheetY + 42} fontSize={32} className="fill-sumi">
            {cover.notes[i]}
          </text>
        </g>
      ))}

      {NOTES.map((note, i) => (
        <g key={i} className={`row-${i}`}>
          <rect x={60} y={note.rowY} width={BAR_WIDTH} height={46} className="fill-kinari" />
          <text x={76} y={note.rowY + 33} fontSize={30} className="fill-sumi">
            {cover.notes[i]}
          </text>
        </g>
      ))}

      <g className="compact" style={HIDDEN}>
        <rect x={62} y={146} width={288} height={78} className="fill-beni" />
        <text x={206} y={201} textAnchor="middle" fontSize={50} className="fill-kinari">
          {cover.compacted}
        </text>
      </g>
    </Cover>
  )
}

/** Honeypot TCP: conexões de fora caem nas células da colmeia e cada uma vira uma linha no banco. IPs da faixa de documentação (RFC 5737). */
const HEX_RADIUS = 60
const hexPoints = (cx: number, cy: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i + Math.PI / 6
    return `${cx + HEX_RADIUS * Math.cos(angle)},${cy + HEX_RADIUS * Math.sin(angle)}`
  }).join(' ')

const CELLS = [
  { x: 343, y: 200 },
  { x: 396.5, y: 293 },
]
const HITS = [
  { x: 557, y: 200, fromX: 680, fromY: 200, log: '203.0.113.7 :22' },
  { x: 503.5, y: 107, fromX: 590, fromY: -30, log: '198.51.100.4 :23' },
  { x: 396.5, y: 107, fromX: 340, fromY: -30, log: '192.0.2.61 :3389' },
  { x: 503.5, y: 293, fromX: 590, fromY: 430, log: '203.0.113.9 :445' },
]

function HoneypotCover({ className }: { className?: string }) {
  const { cover } = useContent()
  const ref = useCoverAnimation((tl) => {
    tl.fromTo('.core', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, 0.1)

    HITS.forEach((hit, i) => {
      const at = 0.5 + i * 1.3
      const land = at + 0.5
      show(tl, `.log-${i} .ch`, land, 0.02)
      tl.fromTo(`.conn-${i}`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.in' }, at)
      tl.fromTo(`.packet-${i}`, { autoAlpha: 1, x: hit.fromX, y: hit.fromY }, { x: hit.x, y: hit.y, duration: 0.5, ease: 'power2.in', immediateRender: false }, at)
      tl.to(`.packet-${i}`, { autoAlpha: 0, duration: 0.001, ease: 'none' }, land)
      tl.fromTo(`.hit-${i}`, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, ease: 'back.out(2.2)' }, land)
      tl.fromTo('.core', { scale: 1.14 }, { scale: 1, duration: 0.3, ease: 'power3.out', immediateRender: false }, land)
    })
  })

  return (
    <Cover svgRef={ref} className={className}>
      <rect x={24} y={52} width={252} height={296} rx={12} className="fill-sumi" />
      <text x={44} y={94} fontSize={26} className="fill-nezumi">
        {cover.logged}
      </text>
      <rect x={44} y={108} width={212} height={2} className="fill-nezumi" />
      {HITS.map((hit, i) => (
        <Typed key={hit.log} text={hit.log} x={44} y={156 + i * 50} fontSize={29} className={`log-${i} fill-kinari`} />
      ))}

      {HITS.map((hit, i) => (
        <line
          key={hit.log}
          x1={hit.fromX}
          y1={hit.fromY}
          x2={hit.x}
          y2={hit.y}
          pathLength={1}
          strokeDasharray={1}
          strokeWidth={3}
          className={`conn-${i} stroke-sumi`}
        />
      ))}

      {CELLS.map((cell) => (
        <polygon key={cell.x} points={hexPoints(cell.x, cell.y)} className="fill-sumi" />
      ))}
      {HITS.map((hit, i) => (
        <g key={hit.log}>
          <polygon points={hexPoints(hit.x, hit.y)} className="fill-sumi" />
          <polygon points={hexPoints(hit.x, hit.y)} className={`hit-${i} fill-beni`} />
        </g>
      ))}
      <g className="core">
        <polygon points={hexPoints(450, 200)} className="fill-kinari" />
        <text x={450} y={216} textAnchor="middle" fontSize={44} className="fill-sumi">
          EC2
        </text>
      </g>

      {HITS.map((hit, i) => (
        <circle key={hit.log} r={11} className={`packet-${i} fill-beni stroke-kinari`} strokeWidth={3} style={HIDDEN} />
      ))}
    </Cover>
  )
}

/**
 * VigiSOC: os 40 alertas simulados do teste, um quadrado por alerta. Números do README do projeto:
 * 28 inofensivos, 22 descartados (79%) e 6 enviados ao analista; os 12 ataques foram todos enviados.
 */
const ATTACKS = new Set([3, 6, 9, 14, 16, 21, 23, 26, 31, 32, 36, 39])
const TO_ANALYST = new Set([1, 11, 18, 24, 29, 34])
const ALERTS = Array.from({ length: 40 }, (_, i) => ({ x: 36 + (i % 8) * 44, y: 112 + Math.floor(i / 8) * 50 }))

function VigiSocCover({ className }: { className?: string }) {
  const { cover } = useContent()
  const ref = useCoverAnimation((tl) => {
    // Os alertas chegam iguais; o agente passa por cada um e decide.
    show(tl, '.pending', 0, 0)
    tl.to('.pending', { autoAlpha: 0, duration: 0.001, ease: 'none', stagger: 0.07 }, 0.6)
    tl.fromTo('.verdict', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25, ease: 'back.out(2.2)', stagger: 0.07 }, 0.6)
    tl.fromTo('.pct', { textContent: 0 }, { textContent: 79, snap: { textContent: 1 }, duration: 2.8, ease: 'none' }, 0.6)
  })

  return (
    <Cover svgRef={ref} className={className}>
      <text x={36} y={80} fontSize={44} className="fill-kinari">
        {cover.alerts}
      </text>
      {ALERTS.map(({ x, y }, i) => (
        <g key={i}>
          <g className="verdict">
            {ATTACKS.has(i) ? (
              <rect x={x} y={y} width={34} height={34} className="fill-beni stroke-kinari" strokeWidth={3} />
            ) : TO_ANALYST.has(i) ? (
              <rect x={x} y={y} width={34} height={34} className="fill-kinari" />
            ) : (
              <path d={`M${x + 1} ${y + 1}h32v32h-32Zl32 32`} fill="none" strokeWidth={2} className="stroke-nezumi" />
            )}
          </g>
          <rect x={x} y={y} width={34} height={34} className="pending fill-nezumi" style={HIDDEN} />
        </g>
      ))}

      <text x={424} y={184} fontSize={104} className="fill-kinari">
        <tspan className="pct">79</tspan>%
      </text>
      <text x={424} y={214} fontSize={25} className="fill-kinari">
        {cover.dismissed[0]}
        <tspan x={424} dy={26}>
          {cover.dismissed[1]}
        </tspan>
      </text>
      <text x={424} y={330} fontSize={76} className="fill-kinari">
        0
      </text>
      <text x={472} y={304} fontSize={25} className="fill-kinari">
        {cover.missed[0]}
        <tspan x={472} dy={26}>
          {cover.missed[1]}
        </tspan>
      </text>
    </Cover>
  )
}

const covers = {
  vigisoc: VigiSocCover,
  chatpay: ChatPayCover,
  'context-keeper': ContextKeeperCover,
  honeypot: HoneypotCover,
}

export function ProjectCover({ name, className }: { name: NonNullable<Project['cover']>; className?: string }) {
  const CoverArt = covers[name]
  // A troca de idioma recria a capa: os textos animados letra a letra mudam de tamanho.
  return <CoverArt key={useLang().lang} className={className} />
}
