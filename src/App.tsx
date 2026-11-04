import { useRef } from 'react'
import { Certificates } from '@/components/sections/Certificates'
import { Education } from '@/components/sections/Education'
import { Experience } from '@/components/sections/Experience'
import { Hero } from '@/components/sections/Hero'
import { Nav } from '@/components/sections/Nav'
import { Projects } from '@/components/sections/Projects'
import { Stack } from '@/components/sections/Stack'
import { Work } from '@/components/sections/Work'
import { StickyFooter } from '@/components/ui/sticky-footer'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap'

export default function App() {
  const mainRef = useRef<HTMLElement>(null)
  useSmoothScroll()

  // Os efeitos dos filhos rodam antes deste, então o pin da galeria já existe quando os reveals são criados.
  useGSAP(
    () => {
      document.fonts.ready.then(() => ScrollTrigger.refresh())
      if (prefersReducedMotion()) return

      // Reveal por recorte (sem fade): o bloco sobe enquanto o clip-path abre de baixo para cima.
      gsap.set('[data-reveal]', { y: 40, clipPath: 'inset(0% 0% 100% 0%)' })
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 88%',
        once: true,
        onEnter: (els) =>
          gsap.to(els, {
            y: 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1,
            ease: 'expo.out',
            stagger: 0.08,
            clearProps: 'clipPath,transform',
          }),
      })
    },
    { scope: mainRef },
  )

  return (
    <>
      <Nav />
      {/* O <main> tem fundo próprio para cobrir o footer, que fica fixo por baixo. */}
      <main ref={mainRef} className="bg-background relative z-10">
        <Hero />
        <Work />
        <Stack />
        <Projects />
        <Experience />
        <Certificates />
        <Education />
      </main>
      <StickyFooter />
    </>
  )
}
