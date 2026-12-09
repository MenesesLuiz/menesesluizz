import { lazy, Suspense, useCallback, useState, type ComponentProps } from 'react'
import { isLowEndDevice } from '@/lib/device'
import { prefersReducedMotion } from '@/lib/gsap'

// O three.js vem num arquivo separado, baixado só quando o gato 3D vai aparecer.
const Maneki3D = lazy(() => import('./maneki-3d'))

/** Maneki-neko sobre o nome: 3D girando, ou a foto parada do próprio modelo em aparelho fraco, com "reduzir movimento" ou sem WebGL. */
export function HeroManeki(props: ComponentProps<'div'>) {
  const [still, setStill] = useState(() => prefersReducedMotion() || isLowEndDevice())
  const fail = useCallback(() => setStill(true), [])

  return (
    <div aria-hidden {...props}>
      {still ? (
        <img src="/hero/maneki.webp" alt="" decoding="async" className="size-full object-contain" />
      ) : (
        <Suspense>
          <Maneki3D onFail={fail} />
        </Suspense>
      )}
    </div>
  )
}
