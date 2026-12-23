import { useEffect, useRef } from 'react'
import { Box3, DirectionalLight, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Scene, Vector3, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { gsap } from '@/lib/gsap'
import buildManeki from './maneki-modelo'

/** Registra algo da GPU (geometria, material, textura) para ser liberado quando o componente sai da tela. */
export type Track = <T extends { dispose(): void }>(item: T) => T

const HEIGHT = 3.3 // o modelo é escalado para esta altura, que casa com o enquadramento da câmera
const SPIN = 0.7 // rad/s

/** Maneki-neko 3D sobre o nome: só gira no próprio eixo. */
export default function Maneki3D({ onFail }: { onFail: () => void }) {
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
    const camera = new PerspectiveCamera(16, 2, 1, 80)
    camera.position.set(0, 2.3, 15)
    camera.lookAt(0, HEIGHT / 2, 0)
    // Reflexos de um estúdio neutro: é o que faz o esmalte e o ouro parecerem de verdade.
    const pmrem = new PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const envMap = pmrem.fromScene(room, 0.04).texture
    room.dispose()
    pmrem.dispose()
    scene.environment = envMap
    scene.environmentIntensity = 0.8
    const key = new DirectionalLight('#ffffff', 1.1)
    key.position.set(-3, 6, 7)
    scene.add(key)

    const disposables: { dispose(): void }[] = [envMap]
    const track: Track = (item) => {
      disposables.push(item)
      return item
    }

    const spinner = new Scene()
    scene.add(spinner)
    let alive = true
    buildManeki(track)
      .then((cat) => {
        if (!alive) return
        // Base no chão e eixo no centro.
        const box = new Box3().setFromObject(cat)
        const size = box.getSize(new Vector3())
        const scale = HEIGHT / size.y
        cat.scale.setScalar(scale)
        const center = box.getCenter(new Vector3())
        cat.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale)
        spinner.add(cat)
      })
      .catch(() => alive && onFail())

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
    const render = (_time: number, dt: number) => {
      if (!visible) return
      // Espera a tela de abertura sair, para o gato aparecer de frente.
      if (!document.querySelector('[data-loader]')) spinner.rotation.y += SPIN * (dt / 1000)
      renderer.render(scene, camera)
    }
    gsap.ticker.add(render)

    return () => {
      alive = false
      gsap.ticker.remove(render)
      resizer.disconnect()
      watcher.disconnect()
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
    }
  }, [onFail])

  return <canvas ref={canvasRef} className="size-full" />
}
