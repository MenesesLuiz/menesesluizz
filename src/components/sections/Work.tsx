import { useRef } from 'react'
import { ArrowUpRightIcon } from 'lucide-react'
import type { Project } from '@/data/site'
import { gsap, useGSAP } from '@/lib/gsap'
import { useContent } from '@/lib/lang'
import { cn } from '@/lib/utils'
import { ProjectCover } from './ProjectCovers'
import { SectionLabel } from './SectionLabel'

const accentBg: Record<Project['accent'], string> = {
  beni: 'bg-beni',
  ai: 'bg-ai',
  nezumi: 'bg-nezumi',
  kinari: 'bg-kinari',
}

/** Galeria fixada na tela: no desktop o scroll vertical move os cards na horizontal; no celular vira lista. */
export function Work() {
  const { projects, navLinks, ui } = useContent()
  const rootRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const track = trackRef.current!
        const distance = () => track.scrollWidth - window.innerWidth

        const tl = gsap
          .timeline({
            scrollTrigger: {
              trigger: rootRef.current,
              pin: true,
              start: 'top top',
              end: () => `+=${distance()}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .to(track, { x: () => -distance(), ease: 'none' }, 0)
          .fromTo(progressRef.current, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)

        // Teclado: focar um card fora da tela faz o navegador rolar a seção por dentro. Desfaz isso e rola a página até o card.
        const root = rootRef.current!
        const onFocus = (e: FocusEvent) => {
          const el = e.target as HTMLElement
          if (!el.matches(':focus-visible')) return
          const st = tl.scrollTrigger!
          const x = el.getBoundingClientRect().left - track.getBoundingClientRect().left
          requestAnimationFrame(() => {
            window.scrollTo(0, st.start + gsap.utils.clamp(0, distance(), x - (window.innerWidth - el.offsetWidth) / 2))
          })
        }
        root.addEventListener('focusin', onFocus)
        return () => root.removeEventListener('focusin', onFocus)
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="work" className="relative isolate overflow-clip py-24 md:flex md:h-svh md:items-center md:pt-16 md:pb-14 motion-reduce:md:overflow-x-auto">
      <div ref={trackRef} className="flex flex-col gap-16 px-4 md:w-max md:flex-row md:items-center md:gap-16 md:px-12">
        <header className="max-w-lg shrink-0 md:w-[32rem]">
          <SectionLabel index={2}>{navLinks[1].title}</SectionLabel>
          <h2 data-reveal className="font-display mt-6 text-[min(3.75rem,16vw)] leading-[0.9] md:text-7xl lg:text-8xl">
            {ui.workTitle[0]} <span className="text-beni">{ui.workTitle[1]}</span>
          </h2>
          <p data-reveal className="text-muted-foreground mt-6 text-base md:text-lg">
            {ui.workIntro}
          </p>
          <p data-reveal className="font-display text-muted-foreground mt-10 hidden tracking-[0.25em] md:block">
            {ui.scroll}
          </p>
        </header>

        {projects.map((project, i) => (
          <ProjectCard key={project.title} project={project} index={i} />
        ))}

        <div className="flex shrink-0 flex-col items-start gap-6 md:w-[24rem]">
          <p data-reveal className="font-display text-5xl leading-[0.95] md:text-6xl">
            {ui.next[0]} <span className="text-beni">{ui.next[1]}</span>
          </p>
          <a
            data-reveal
            href="#contact"
            className="font-display border-kinari hover:bg-kinari hover:text-sumi inline-flex items-center gap-2 rounded-full border px-6 py-3 text-lg tracking-widest"
          >
            {ui.talk} <ArrowUpRightIcon className="size-5" />
          </a>
        </div>
      </div>

      <div aria-hidden className="absolute inset-x-12 bottom-8 hidden h-1 bg-kinari md:block motion-reduce:md:hidden">
        <div ref={progressRef} className="bg-beni h-full origin-left" />
      </div>
    </section>
  )
}

export function ProjectCard({ project, index, sideBySide }: { project: Project; index: number; /** No tablet, capa e texto lado a lado. */ sideBySide?: boolean }) {
  const { ui } = useContent()
  const number = String(index + 1).padStart(2, '0')
  const Wrapper = project.url ? 'a' : 'div'

  return (
    <article data-reveal className="project-card group shrink-0">
      <Wrapper
        {...(project.url ? { href: project.url, target: '_blank', rel: 'noreferrer' } : {})}
        className={cn('block', sideBySide && 'md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-center md:max-lg:gap-8')}
      >
        <div className="bg-muted relative aspect-[16/10] overflow-hidden rounded-2xl border">
          {project.image ? (
            <img
              src={project.image}
              alt={`${ui.siteAlt} ${project.title}`}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : project.cover ? (
            <ProjectCover name={project.cover} className={accentBg[project.accent]} />
          ) : (
            <MockPreview number={number} accent={project.accent} />
          )}
          {!project.url && (
            <span className="font-display bg-beni text-kinari absolute top-4 right-4 rotate-6 rounded-md border-2 border-kinari px-2 py-1 text-xs tracking-widest">
              {ui.soon}
            </span>
          )}
        </div>
        <div>
        <div className="mt-5 flex items-baseline justify-between gap-4">
          <h3 className="font-display text-4xl 2xl:text-5xl">
            <span className="text-muted-foreground mr-3 text-xl md:text-2xl">{number}</span>
            {project.title}
          </h3>
          {project.url && (
            <ArrowUpRightIcon className="group-hover:text-beni size-6 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          )}
        </div>
        {project.description && <p className="text-muted-foreground mt-3 text-sm md:text-base">{project.description}</p>}
        <div className="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span>
            {project.category} · {project.year}
          </span>
          <span className="flex w-full flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span key={tag} className="rounded-full border px-2.5 py-0.5 text-xs">
                {tag}
              </span>
            ))}
          </span>
        </div>
        </div>
      </Wrapper>
    </article>
  )
}

/** Prévia gerada só com CSS enquanto não há print do site: janela de navegador em cor sólida. */
function MockPreview({ number, accent }: { number: string; accent: Project['accent'] }) {
  return (
    <div className={cn('text-sumi flex size-full flex-col transition-transform duration-700 ease-out group-hover:scale-[1.03]', accentBg[accent])}>
      <div className="border-sumi flex items-center gap-1.5 border-b-2 px-4 py-3">
        <span className="bg-sumi size-2.5 rounded-full" />
        <span className="bg-sumi size-2.5 rounded-full" />
        <span className="bg-sumi size-2.5 rounded-full" />
        <span className="border-sumi ml-4 h-2.5 w-1/3 rounded-full border" />
      </div>
      <div className="relative flex-1 overflow-hidden p-6 md:p-8">
        <div className="bg-sumi absolute -right-[10%] -bottom-[30%] aspect-square w-3/5 rounded-full" />
        <div className="relative space-y-3">
          <div className="bg-sumi h-3 w-1/4 rounded-full" />
          <div className="bg-sumi h-6 w-2/3 rounded-full md:h-8" />
          <div className="bg-sumi h-6 w-1/2 rounded-full md:h-8" />
        </div>
        <span className="font-display text-outline absolute bottom-2 left-6 text-[7rem] leading-none md:text-[10rem]">
          {number}
        </span>
      </div>
    </div>
  )
}
