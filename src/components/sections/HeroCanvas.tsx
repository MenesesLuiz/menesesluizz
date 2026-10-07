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

// Ruído fractal com distorção de domínio: manchas lentas nas cores da paleta que reagem ao mouse.
const fragmentShader = /* glsl */ `
  precision mediump float;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform vec3 uBase;
  uniform vec3 uOlive;
  uniform vec3 uMint;
  uniform vec3 uFlame;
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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
    vec2 p = (vUv - 0.5) * aspect * 2.4;
    vec2 m = (uMouse - 0.5) * aspect * 2.4;
    float t = uTime * 0.05;

    vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
    vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + 0.15 * t),
                  fbm(p + 3.0 * q + vec2(8.3, 2.8) - 0.12 * t));
    float d = length(p - m);
    float f = fbm(p + 2.5 * r + 0.5 * exp(-d * d * 1.2));

    vec3 col = uBase;
    col = mix(col, uOlive, smoothstep(0.45, 0.9, f) * 0.28);
    col = mix(col, uMint, smoothstep(0.7, 1.1, length(q)) * 0.12);
    col = mix(col, uFlame, smoothstep(0.7, 0.95, f) * smoothstep(0.35, 0.8, r.x) * 0.5);

    vec2 v = vUv - 0.5;
    col *= 1.0 - dot(v, v) * 0.9;
    gl_FragColor = vec4(col, 1.0);
  }
`

/** Fundo WebGL do hero. Resolução reduzida, ~40 fps e pausa fora da tela ou com a aba oculta. */
export default function HeroCanvas({ onReady }: { onReady?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onReadyRef = useRef(onReady)
  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' })
    } catch {
      return // Sem WebGL: o gradiente em CSS por baixo continua visível.
    }
    // O ruído é suave, então renderizar abaixo da resolução da tela não aparece e economiza GPU.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5) * 0.6)

    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const geometry = new PlaneGeometry(2, 2)
    const uniforms = {
      uTime: { value: 0 },
      uRes: { value: new Vector2(1, 1) },
      uMouse: { value: new Vector2(0.5, 0.5) },
      uBase: { value: rgb(0x272932) },
      uOlive: { value: rgb(0xc0d684) },
      uMint: { value: rgb(0xcbeaa6) },
      uFlame: { value: rgb(0xe53d00) },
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
    let first = true
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (!inView || document.hidden || now - last < 25) return
      elapsed += Math.min(now - last, 50) / 1000
      last = now
      uniforms.uTime.value = elapsed
      uniforms.uMouse.value.lerp(mouseTarget, 0.04)
      renderer.render(scene, camera)
      if (first) {
        first = false
        onReadyRef.current?.()
      }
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
