import { useRef } from 'react'
import { ArrowUpRightIcon } from 'lucide-react'
import { projects, type Project } from '@/data/site'
import { gsap, useGSAP } from '@/lib/gsap'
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
  const rootRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        const track = trackRef.current!
        const distance = () => track.scrollWidth - window.innerWidth

        gsap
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
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="trabalhos" className="relative isolate overflow-hidden py-24 md:flex md:h-svh md:items-center md:py-0">
      <div ref={trackRef} className="flex flex-col gap-16 px-4 md:w-max md:flex-row md:items-center md:gap-16 md:px-12">
        <header className="max-w-lg shrink-0 md:w-[32rem]">
          <SectionLabel index={1}>Trabalhos</SectionLabel>
          <h2 data-reveal className="font-display mt-6 text-6xl leading-[0.9] md:text-8xl">
            Trabalhos <span className="text-beni">selecionados</span>
          </h2>
          <p data-reveal className="text-muted-foreground mt-6 text-base md:text-lg">
            Do corporativo ao criativo: projetos feitos sob medida para cada marca, sempre rápidos e leves.
          </p>
          <p data-reveal className="font-display text-muted-foreground mt-10 hidden tracking-[0.25em] md:block">
            Role para ver →
          </p>
        </header>

        {projects.map((project, i) => (
          <ProjectCard key={project.title} project={project} index={i} />
        ))}

        <div className="flex shrink-0 flex-col items-start gap-6 md:w-[24rem]">
          <p data-reveal className="font-display text-5xl leading-[0.95] md:text-6xl">
            O próximo pode ser <span className="text-beni">o seu.</span>
          </p>
          <a
            data-reveal
            href="#contato"
            className="font-display border-kinari hover:bg-kinari hover:text-sumi inline-flex items-center gap-2 rounded-full border px-6 py-3 text-lg tracking-widest"
          >
            Vamos conversar <ArrowUpRightIcon className="size-5" />
          </a>
        </div>
      </div>

      <div aria-hidden className="absolute inset-x-12 bottom-10 hidden h-px bg-kinari md:block">
        <div ref={progressRef} className="bg-beni h-full origin-left" />
      </div>
    </section>
  )
}

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const number = String(index + 1).padStart(2, '0')
  const Wrapper = project.url ? 'a' : 'div'

  return (
    <article data-reveal className="project-card group shrink-0">
      <Wrapper
        {...(project.url ? { href: project.url, target: '_blank', rel: 'noreferrer' } : {})}
        className="block"
      >
        <div className="bg-muted relative aspect-[16/10] overflow-hidden rounded-2xl border">
          {project.image ? (
            <img
              src={project.image}
              alt={`Página inicial do site ${project.title}`}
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
              Em breve
            </span>
          )}
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-4">
          <h3 className="font-display text-4xl md:text-5xl">
            <span className="text-muted-foreground mr-3 text-xl md:text-2xl">{number}</span>
            {project.title}
          </h3>
          {project.url && (
            <ArrowUpRightIcon className="group-hover:text-beni size-6 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          )}
        </div>
        {project.description && <p className="text-muted-foreground mt-3 text-sm md:text-base">{project.description}</p>}
        <div className="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span>{project.category}</span>
          <span aria-hidden>·</span>
          <span>{project.year}</span>
          <span className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span key={tag} className="rounded-full border px-2.5 py-0.5 text-xs">
                {tag}
              </span>
            ))}
          </span>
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
