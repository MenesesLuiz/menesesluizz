import { lazy, Suspense, useCallback, useState, type ComponentProps } from 'react'
import { isLowEndDevice } from '@/lib/device'
import { prefersReducedMotion } from '@/lib/gsap'

// O three.js vem num arquivo separado, baixado só quando a katana 3D vai aparecer.
const Katana3D = lazy(() => import('./katana-3d'))

/** Katana sobre o nome: 3D girando, ou desenho parado, embainhada, em aparelho fraco, com "reduzir movimento" ou sem WebGL. */
export function HeroKatana(props: ComponentProps<'div'>) {
  const [still, setStill] = useState(() => prefersReducedMotion() || isLowEndDevice())
  const fail = useCallback(() => setStill(true), [])

  return (
    <div aria-hidden {...props}>
      {still ? (
        <KatanaStill />
      ) : (
        <Suspense>
          <Katana3D onFail={fail} />
        </Suspense>
      )}
    </div>
  )
}

// Mesmo enquadramento da cena 3D (20 px por unidade), com a katana já embainhada.
function KatanaStill() {
  const diamonds = Array.from({ length: 8 }, (_, i) => 103 + i * 6.1)
  return (
    <svg viewBox="92 -2 220 94" className="size-full">
      <path d="M152 67.2 Q228 64.2 302 70" fill="none" stroke="#d7261e" strokeWidth="8.2" strokeLinecap="round" />
      <path d="M152 62.8 v8.6" stroke="#161616" strokeWidth="2.6" />
      <path d="M173 69.5 C176 77, 188 80, 202 79.5 S 222 75, 228 76" fill="none" stroke="#22375a" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M98 69.8 L149 67.4" stroke="#9a958c" strokeWidth="7.6" strokeLinecap="round" />
      <path d="M98 69.8 L149 67.4" stroke="#161616" strokeWidth="6.6" strokeLinecap="round" />
      {diamonds.map((x) => {
        const y = 69.8 - ((x - 98) / 51) * 2.4
        return <path key={x} d={`M${x - 1.6} ${y} L${x} ${y - 2.6} L${x + 1.6} ${y} L${x} ${y + 2.6} Z`} fill="#f2ecdf" />
      })}
      <ellipse cx="150.4" cy="67.3" rx="1.1" ry="9" fill="#161616" stroke="#9a958c" strokeWidth="0.6" />
    </svg>
  )
}
