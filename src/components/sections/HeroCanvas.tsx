import { useEffect, useRef } from 'react'
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer } from 'three'

const rgb = (hex: number) => new Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255)

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Curvas de nível de um campo de ruído que se move devagar. Cada pixel recebe exatamente uma cor
// da paleta (sem mistura nem transparência): fundo ink, linhas sage e crimson perto do cursor.
const fragmentShader = /* glsl */ `
  precision mediump float;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform vec3 uBase;
  uniform vec3 uLine;
  uniform vec3 uHot;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
    vec2 p = (vUv - 0.5) * aspect * 2.2;
    vec2 m = (uMouse - 0.5) * aspect * 2.2;
    float t = uTime * 0.04;

    vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
    float d = length(p - m);
    // O cursor levanta o "terreno" ao redor dele, deformando as linhas.
    float field = fbm(p + 1.6 * q) + 0.18 * exp(-d * d * 3.0);

    // Distância até a curva de nível mais próxima, em pixels (fwidth deixa a espessura constante).
    float v = field * 11.0;
    float dist = abs(fract(v - 0.5) - 0.5) / fwidth(v);
    bool onLine = dist < 0.9;

    vec3 col = uBase;
    if (onLine) col = d < 0.45 ? uHot : uLine;
    gl_FragColor = vec4(col, 1.0);
  }
`

/** Fundo WebGL do hero. ~40 fps e pausa fora da tela ou com a aba oculta. */
export default function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' })
    } catch {
      return // Sem WebGL: o fundo grafite sólido por baixo continua visível.
    }
    // Resolução cheia (até 1,5x): em resolução reduzida o navegador suavizaria as linhas ao ampliar.
    // Em tela de toque fica em 1x: menos da metade dos pixels, e as linhas continuam nítidas no celular.
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    renderer.setPixelRatio(isTouch ? 1 : Math.min(window.devicePixelRatio, 1.5))

    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const geometry = new PlaneGeometry(2, 2)
    const uniforms = {
      uTime: { value: 0 },
      uRes: { value: new Vector2(1, 1) },
      uMouse: { value: new Vector2(0.5, 0.5) },
      uBase: { value: rgb(0x050517) },
      uLine: { value: rgb(0x667761) },
      uHot: { value: rgb(0xf40000) },
    }
    const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms })
    scene.add(new Mesh(geometry, material))

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas
      renderer.setSize(w, h, false)
      uniforms.uRes.value.set(w, h)
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()

    const mouseTarget = new Vector2(0.5, 0.5)
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseTarget.set((e.clientX - rect.left) / rect.width, 1 - (e.clientY - rect.top) / rect.height)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let inView = true
    const io = new IntersectionObserver(([entry]) => (inView = entry.isIntersecting))
    io.observe(canvas)

    let frame = 0
    let last = 0
    let elapsed = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (!inView || document.hidden || now - last < 25) return
      elapsed += Math.min(now - last, 50) / 1000
      last = now
      uniforms.uTime.value = elapsed
      uniforms.uMouse.value.lerp(mouseTarget, 0.06)
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointerMove)
      resizeObserver.disconnect()
      io.disconnect()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className="block size-full" />
}
