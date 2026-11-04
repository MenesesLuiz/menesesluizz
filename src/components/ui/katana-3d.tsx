import { useEffect, useRef } from 'react'
import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { gsap, ScrollTrigger } from '@/lib/gsap'

const SUMI = '#161616'
const KINARI = '#f2ecdf'
const NEZUMI = '#9a958c'
const AI = '#22375a'
const BENI = '#d7261e'

// A espada fica ao longo do eixo X (cabo em -5, ponta em 5) com o fio para cima, e a curvatura (sori) é um arco de
// círculo: assim a lâmina pode deslizar para dentro da bainha girando em torno do centro do arco, sem atravessá-la.
const R = 75
const SORI = 0.18
const CY = SORI - R // centro do arco
const arcY = (x: number) => CY + Math.sqrt(R * R - x * x)
const TIP = 5
const MOUTH = -2.38 // boca da bainha
const DRAWN = TIP - MOUTH + 0.25 // quanto a espada anda ao sair: a ponta fica logo antes da boca
const HOVER_Y = 2.4
const SPIN = 1.3 // rad/s

type Ring = [number, number][] // pontos da seção: [a, z], com a medido para fora do arco (para cima)

/** Varre uma seção ao longo do arco, de x0 a x1. v opcional por ponto da seção (senão, a volta vai de 0 a 1). */
function sweep(x0: number, x1: number, segs: number, ring: (u: number) => Ring, v?: number[]) {
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  let m = 0
  for (let i = 0; i <= segs; i++) {
    const u = i / segs
    const x = x0 + (x1 - x0) * u
    const k = Math.sqrt(R * R - x * x)
    const pts = ring(u)
    m = pts.length
    ;[...pts, pts[0]].forEach(([a, z], j) => {
      pos.push(x + (x / R) * a, CY + k + (k / R) * a, z)
      uv.push(u, v ? (v[j] ?? 0) : j / m)
    })
  }
  const w = m + 1
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < m; j++) {
      const a = i * w + j
      idx.push(a, a + 1, a + w, a + w, a + 1, a + w + 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(idx)
  geometry.computeVertexNormals()
  return geometry
}

const ellipse = (w: number, t: number, n = 24): Ring =>
  Array.from({ length: n }, (_, j) => {
    const th = (j / n) * Math.PI * 2
    return [(Math.cos(th) * w) / 2, (Math.sin(th) * t) / 2]
  })

// Lâmina shinogi-zukuri: fio, as duas faces (ji) até a linha da crista (shinogi), e as costas (mune) em telhado.
// Na ponta (kissaki) o fio sobe em curva até encontrar as costas.
const KISSAKI = 0.6
function bladeRing(x: number, scale = 1, extra = 0): Ring {
  const u = (x - MOUTH) / (TIP - MOUTH)
  const W = (0.33 - 0.07 * u) * scale
  const T = (0.08 - 0.025 * u) * scale + extra
  const s = Math.min(1, Math.max(0, (x - (TIP - KISSAKI)) / KISSAKI))
  const f = Math.sqrt(1 - s * s)
  const m = -W / 2
  const span = W * f
  const t = T * Math.sqrt(f)
  return [[m + span, 0], [m + 0.33 * span, t / 2], [m + 0.06 * span, t * 0.32], [m, 0], [m + 0.06 * span, -t * 0.32], [m + 0.33 * span, -t / 2]]
}
const BLADE_V = [0, 0.67, 0.94, 1, 0.94, 0.67, 0]

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, color = true) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  if (color) texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 4
  return texture
}

// Linha de têmpera (hamon) ondulada perto do fio: mais clara e fosca que o resto do aço, que é polido.
const hamon = (u: number) => 0.24 + 0.05 * Math.sin(u * 55) + 0.025 * Math.sin(u * 131 + 1)
function bladeMaps() {
  const W = 1024
  const H = 64
  const paint = (ji: string, ha: string, line: string) => (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = ji
    ctx.fillRect(0, 0, W, H)
    for (let x = 0; x < W; x++) {
      const v = hamon(x / W)
      ctx.fillStyle = ha
      ctx.fillRect(x, (1 - v) * H, 1, v * H)
      ctx.fillStyle = line
      ctx.fillRect(x, (1 - v) * H - 1.5, 1, 1.5)
    }
  }
  return {
    map: canvasTexture(W, H, paint('#aab0b7', '#d9dde0', '#eef0f1')),
    roughnessMap: canvasTexture(W, H, paint('#262626', '#7a7a7a', '#4a4a4a'), false),
  }
}

// Cabo: losangos de pele de arraia (same) entre as voltas da trama de seda (ito). A trama tem relevo pelo bumpMap.
function wrapMaps() {
  const W = 128
  const H = 256
  const diamond = (ctx: CanvasRenderingContext2D, cy: number, grow = 0) => {
    ctx.beginPath()
    ctx.moveTo(64, cy - 52 - grow)
    ctx.lineTo(98 + grow, cy)
    ctx.lineTo(64, cy + 52 + grow)
    ctx.lineTo(30 - grow, cy)
    ctx.closePath()
  }
  const weave = (ctx: CanvasRenderingContext2D, color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    for (let i = -H; i < H * 2; i += 7) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(W, i + W * 1.13)
      ctx.moveTo(0, i)
      ctx.lineTo(W, i - W * 1.13)
      ctx.stroke()
    }
  }
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const nodules = (ctx: CanvasRenderingContext2D, color: string) => {
    ctx.fillStyle = color
    for (let i = 0; i < 260; i++) {
      ctx.beginPath()
      ctx.arc(rand() * W, rand() * H, 1 + rand() * 1.8, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  const map = canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = SUMI
    ctx.fillRect(0, 0, W, H)
    weave(ctx, '#262626')
    for (const cy of [64, 192]) {
      ctx.save()
      diamond(ctx, cy)
      ctx.clip()
      ctx.fillStyle = KINARI
      ctx.fillRect(0, 0, W, H)
      seed = 7
      nodules(ctx, '#dcd5c5')
      ctx.restore()
    }
  })
  const bumpMap = canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, W, H)
    weave(ctx, '#b0b0b0')
    for (const cy of [64, 192]) {
      ctx.fillStyle = '#9a9a9a'
      diamond(ctx, cy, 3)
      ctx.fill()
      ctx.save()
      diamond(ctx, cy)
      ctx.clip()
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, W, H)
      seed = 7
      nodules(ctx, '#555')
      ctx.restore()
    }
  }, false)
  map.repeat.set(8, 1)
  bumpMap.repeat.set(8, 1)
  return { map, bumpMap }
}

/** Katana 3D sobre o nome: a lâmina gira solta e, quando a página rola, desliza para dentro da bainha e trava. */
export default function Katana3D({ onFail }: { onFail: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
    } catch {
      onFail()
      return
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.toneMapping = NeutralToneMapping

    const scene = new Scene()
    const camera = new PerspectiveCamera(14, 2, 1, 80)
    camera.position.set(0, 1.9, 19)
    camera.lookAt(0, 1.2, 0)
    // Reflexos de um estúdio neutro: é o que faz o aço e a laca parecerem de verdade.
    const pmrem = new PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const envMap = pmrem.fromScene(room, 0.04).texture
    room.dispose()
    pmrem.dispose()
    scene.environment = envMap
    scene.environmentIntensity = 0.75
    const key = new DirectionalLight('#ffffff', 0.9)
    key.position.set(-3, 5, 6)
    scene.add(key)

    const disposables: { dispose(): void }[] = [envMap]
    const mesh = (geometry: BufferGeometry, material: Material) => {
      disposables.push(geometry, material)
      return new Mesh(geometry, material)
    }
    const track = <T extends Texture>(texture: T) => {
      disposables.push(texture)
      return texture
    }
    const metal = (color: string, roughness: number) => new MeshStandardMaterial({ color, metalness: 1, roughness })
    const horn = () => new MeshPhysicalMaterial({ color: SUMI, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 })

    // Espada: lâmina, habaki, tsuba, fuchi, cabo e kashira. A origem é o ponto em que ela fica embainhada.
    const sword = new Group()
    const blade = bladeMaps()
    sword.add(
      mesh(
        sweep(MOUTH + 0.04, TIP, 120, (u) => bladeRing(MOUTH + 0.04 + (TIP - MOUTH - 0.04) * u), BLADE_V).toNonIndexed(),
        new MeshStandardMaterial({ map: track(blade.map), roughnessMap: track(blade.roughnessMap), metalness: 1, roughness: 1, flatShading: true }),
      ),
      mesh(sweep(-2.36, -2.06, 4, (u) => bladeRing(-2.36 + 0.3 * u, 1.18, 0.035)), metal(NEZUMI, 0.28)), // habaki
      mesh(sweep(-2.56, -2.47, 2, () => ellipse(0.4, 0.31)), metal(SUMI, 0.45)), // fuchi
      mesh(sweep(-2.42, -2.395, 1, () => ellipse(0.27, 0.2)), metal(NEZUMI, 0.3)), // seppa
      mesh(sweep(-2.49, -2.465, 1, () => ellipse(0.27, 0.2)), metal(NEZUMI, 0.3)), // seppa
    )
    const wrap = wrapMaps()
    sword.add(
      mesh(
        sweep(-4.98, -2.5, 60, (u) => ellipse(0.36 * (1 - 0.05 * Math.sin(Math.PI * u)), 0.27 * (1 - 0.05 * Math.sin(Math.PI * u)))),
        new MeshStandardMaterial({ map: track(wrap.map), bumpMap: track(wrap.bumpMap), bumpScale: 2.5, roughness: 0.75 }),
      ),
      // kashira: tampa arredondada na ponta do cabo
      mesh(sweep(-5.1, -4.94, 8, (u) => ellipse(0.38 * Math.sqrt(Math.min(1, u * 1.6 + 0.05)), 0.29 * Math.sqrt(Math.min(1, u * 1.6 + 0.05)))), metal(SUMI, 0.4)),
    )
    // Tsuba de ferro, oval, com os dois furos laterais (hitsu-ana).
    const guard = new Shape()
    guard.absellipse(0, 0, 0.4, 0.46, 0, Math.PI * 2, false, 0)
    for (const side of [-1, 1]) {
      const hole = new Path()
      hole.absellipse(side * 0.25, 0, 0.055, 0.12, 0, Math.PI * 2, true, 0)
      guard.holes.push(hole)
    }
    sword.add(
      mesh(
        new ExtrudeGeometry(guard, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.014, bevelSegments: 2, curveSegments: 40 })
          .rotateY(Math.PI / 2)
          .translate(-2.465, arcY(-2.44), 0),
        metal('#2b2b2b', 0.55),
      ),
    )
    scene.add(sword)

    // Bainha de laca beni, com boca (koiguchi) e ponteira (kojiri) de chifre, o botão (kurikata) e o cordão (sageo).
    const saya = new Group()
    const lacquer = new MeshPhysicalMaterial({ color: BENI, roughness: 0.65, specularIntensity: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, side: DoubleSide })
    const sayaRing = (x: number) => {
      const u = (x - MOUTH) / (5.25 - MOUTH)
      return ellipse(0.42 * (1 - 0.1 * u), 0.21 * (1 - 0.12 * u))
    }
    saya.add(
      mesh(sweep(MOUTH + 0.1, 5.1, 80, (u) => sayaRing(MOUTH + 0.1 + (5.1 - MOUTH - 0.1) * u)), lacquer),
      mesh(sweep(5.1, 5.3, 8, (u) => sayaRing(5.1).map(([a, z]) => [a * Math.sqrt(1 - u * u * 0.98), z * Math.sqrt(1 - u * u * 0.98)])), horn()), // kojiri
      // koiguchi: anel de chifre um pouco mais largo, fechado na frente (a boca escura)
      mesh(sweep(MOUTH - 0.02, MOUTH + 0.12, 6, (u) => sayaRing(MOUTH).map(([a, z]) => [a * 1.05 * Math.min(1, u * 6 + 0.25), z * 1.05 * Math.min(1, u * 6 + 0.25)])), horn()),
    )
    const kx = -1.4
    const knob = mesh(new SphereGeometry(0.07, 16, 12).scale(1.4, 0.8, 1), horn())
    knob.position.set(kx, arcY(kx) - 0.04, 0.12)
    const cord = new CatmullRomCurve3([
      new Vector3(kx, arcY(kx) - 0.04, 0.17),
      new Vector3(kx + 0.15, -0.22, 0.17),
      new Vector3(kx + 0.55, -0.42, 0.15),
      new Vector3(kx + 1.3, -0.47, 0.13),
      new Vector3(kx + 2.1, -0.36, 0.12),
      new Vector3(kx + 2.6, -0.24, 0.12),
      new Vector3(kx + 2.75, -0.3, 0.14),
      new Vector3(kx + 2.6, -0.4, 0.15),
    ])
    saya.add(knob, mesh(new TubeGeometry(cord, 80, 0.034, 8, false), new MeshStandardMaterial({ color: AI, roughness: 0.9 })))
    scene.add(saya)

    // O "clek": riscos de impacto em leque saindo da boca da bainha, visíveis só por um instante.
    const ticks = new Group()
    ticks.position.set(MOUTH, arcY(MOUTH), 0.3)
    const tickGeometry = new PlaneGeometry(0.5, 0.05).translate(0.62, 0, 0)
    const tickMaterial = new MeshBasicMaterial({ color: KINARI })
    disposables.push(tickGeometry, tickMaterial)
    for (const deg of [105, 140, 180, 220, 255]) {
      const tick = new Mesh(tickGeometry, tickMaterial)
      tick.rotation.z = (deg * Math.PI) / 180
      ticks.add(tick)
    }
    ticks.visible = false
    scene.add(ticks)

    // Estado animado. Solta, a espada gira sozinha; ao rolar, os tweens assumem.
    const s = { rot: 0, x: 0, y: HOVER_Y, rz: 0, bob: 1, speed: SPIN, free: true }
    // Pose da espada a uma distância d da posição embainhada, andando sobre o arco (gira em torno do centro dele).
    const along = (d: number) => {
      const th = d / R
      return { x: CY * Math.sin(th), y: CY * (1 - Math.cos(th)), rz: th }
    }
    const out = along(DRAWN)
    const slide = { d: 0 }
    const setSlide = () => Object.assign(s, along(slide.d))
    let motion: gsap.core.Timeline | undefined

    const sheathe = (instant = false) => {
      motion?.kill()
      s.free = false
      // Termina de girar até ficar de frente (múltiplo de uma volta), sem dar marcha a ré.
      const turn = Math.PI * 2
      let target = Math.ceil(s.rot / turn) * turn
      if (target - s.rot < Math.PI / 2) target += turn
      if (instant) {
        Object.assign(s, { rot: target, x: 0, y: 0, rz: 0, bob: 0 })
        return
      }
      const align = 0.8
      const push = 0.42
      slide.d = DRAWN
      motion = gsap
        .timeline()
        // Alinha atrás da boca: anda para a esquerda cedo e desce tarde, para passar por cima da bainha.
        .to(s, { rot: target, duration: align, ease: 'power2.out' }, 0)
        .to(s, { bob: 0, duration: 0.4 }, 0)
        .to(s, { x: out.x, rz: out.rz, duration: align, ease: 'power2.out' }, 0)
        .to(s, { y: out.y, duration: align, ease: 'power2.in' }, 0)
        // Entra acelerando e para seco.
        .to(slide, { d: 0, duration: push, ease: 'power3.in', onUpdate: setSlide }, align)
        .set(ticks, { visible: true }, align + push)
        .fromTo(ticks.scale, { x: 0.5, y: 0.5 }, { x: 1.2, y: 1.2, duration: 0.14, ease: 'power2.out' }, align + push)
        .set(ticks, { visible: false }, align + push + 0.14)
        .to(slide, { d: 0.05, duration: 0.05, ease: 'power1.out', onUpdate: setSlide }, align + push)
        .to(slide, { d: 0, duration: 0.09, ease: 'power1.in', onUpdate: setSlide }, '>')
        .to(saya.position, { x: 0.05, duration: 0.05 }, align + push)
        .to(saya.position, { x: 0, duration: 0.12 }, '>')
    }
    const draw = () => {
      motion?.kill()
      ticks.visible = false
      saya.position.x = 0
      slide.d = R * Math.asin(Math.min(1, Math.max(0, s.x / CY))) // de onde estiver (pode ter sido interrompida no meio)
      motion = gsap
        .timeline()
        // Sai pela boca seguindo o arco e depois sobe girando: sobe cedo e vai ao centro tarde.
        .to(slide, { d: DRAWN, duration: 0.45, ease: 'power2.in', onUpdate: setSlide })
        .call(() => {
          s.free = true
          s.speed = 0
        })
        .to(s, { y: HOVER_Y, rz: 0, duration: 0.8, ease: 'power2.out' }, '>')
        .to(s, { x: 0, duration: 0.8, ease: 'power2.in' }, '<')
        .to(s, { bob: 1, speed: SPIN, duration: 0.8, ease: 'power1.in' }, '<')
    }

    if (window.scrollY > 8) sheathe(true)
    const trigger = ScrollTrigger.create({ start: 8, end: 'max', onEnter: () => sheathe(), onLeaveBack: draw })

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const resizer = new ResizeObserver(resize)
    resizer.observe(canvas)

    // Pausa fora da tela; o loop é o ticker do GSAP (o mesmo do Lenis).
    let visible = true
    const watcher = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    watcher.observe(canvas)
    const render = (time: number, dt: number) => {
      if (!visible) return
      if (s.free) s.rot += s.speed * (dt / 1000)
      sword.rotation.y = s.rot
      sword.rotation.z = s.rz + Math.sin(time * 1.1) * 0.05 * s.bob
      sword.position.set(s.x, s.y + Math.sin(time * 1.6) * 0.12 * s.bob, 0)
      renderer.render(scene, camera)
    }
    gsap.ticker.add(render)

    return () => {
      gsap.ticker.remove(render)
      motion?.kill()
      trigger.kill()
      resizer.disconnect()
      watcher.disconnect()
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
    }
  }, [onFail])

  return <canvas ref={canvasRef} className="size-full" />
}
