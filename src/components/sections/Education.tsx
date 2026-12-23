import { useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { useContent } from '@/lib/lang'
import { SectionLabel } from './SectionLabel'

export function Education() {
  const { education, navLinks, ui } = useContent()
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
    <section ref={rootRef} id="education" className="bg-kinari text-sumi relative isolate px-4 py-24 md:px-12 md:py-36">
      <SectionLabel index={6}>{navLinks[5].title}</SectionLabel>
      <h2 data-reveal className="font-display mt-6 max-w-3xl text-[min(3.75rem,16vw)] leading-[1.05] md:text-7xl lg:text-8xl">
        {ui.educationTitle[0]} <span className="text-beni">{ui.educationTitle[1]}</span>
      </h2>

      <ol className="mt-16 md:mt-24">
        {education.map((item) => (
          <li key={item.course} className="group relative">
            <div data-line aria-hidden className="bg-sumi h-px origin-left" />
            <div className="grid gap-4 py-10 md:grid-cols-[14rem_minmax(0,1fr)] md:items-center md:gap-10 xl:grid-cols-[14rem_minmax(0,1fr)_auto] md:py-14">
              <p
                data-reveal
                className="font-display text-sumi group-hover:text-beni text-3xl tracking-wide whitespace-nowrap"
              >
                {item.period}
              </p>
              <div data-reveal>
                <h3 className="font-display text-4xl md:text-5xl">{item.course}</h3>
                <p className="text-sumi mt-2 text-base md:text-lg">
                  <abbr title={item.institutionFull} className="font-semibold no-underline">
                    {item.institution}
                  </abbr>{' '}
                  · {item.institutionFull}
                </p>
              </div>
              <p data-reveal className="font-display bg-sumi text-kinari w-fit rounded-full px-4 md:col-start-2 xl:col-start-3 py-1.5 text-sm tracking-widest">
                {ui.ongoing}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <div data-line aria-hidden className="bg-sumi h-px origin-left" />
    </section>
  )
}
