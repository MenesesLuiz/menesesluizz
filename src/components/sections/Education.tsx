import { useRef } from 'react'
import { education } from '@/data/site'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { SectionLabel } from './SectionLabel'

export function Education() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      // Cada linha "se desenha" da esquerda para a direita quando entra na tela.
      gsap.utils.toArray<HTMLElement>('[data-line]').forEach((line) => {
        gsap.from(line, {
          scaleX: 0,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: line, start: 'top 85%', once: true },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="formacao" className="bg-cream text-graphite px-4 py-24 md:px-12 md:py-36">
      <SectionLabel index="02">Formação</SectionLabel>
      <h2 data-reveal className="font-display mt-6 max-w-3xl text-6xl leading-[0.9] md:text-8xl">
        Onde eu <span className="text-flame">estudo</span>
      </h2>

      <ol className="mt-16 md:mt-24">
        {education.map((item) => (
          <li key={item.course} className="group relative">
            <div data-line aria-hidden className="bg-graphite/25 h-px origin-left" />
            <div className="grid gap-4 py-10 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-10 md:py-14">
              <p
                data-reveal
                className="font-display text-outline text-graphite group-hover:text-flame text-5xl whitespace-nowrap transition-colors duration-500 md:text-6xl lg:text-8xl"
              >
                {item.period}
              </p>
              <div data-reveal>
                <h3 className="font-display text-4xl md:text-5xl">{item.course}</h3>
                <p className="text-graphite/70 mt-2 text-base md:text-lg">
                  <abbr title={item.institutionFull} className="font-semibold no-underline">
                    {item.institution}
                  </abbr>{' '}
                  · {item.institutionFull}
                </p>
              </div>
              <p data-reveal className="font-display bg-graphite text-cream w-fit rounded-full px-4 py-1.5 text-sm tracking-widest">
                Em andamento
              </p>
            </div>
          </li>
        ))}
      </ol>
      <div data-line aria-hidden className="bg-graphite/25 h-px origin-left" />
    </section>
  )
}
