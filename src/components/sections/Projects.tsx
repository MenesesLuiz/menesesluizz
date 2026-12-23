import { ArrowUpRightIcon } from 'lucide-react'
import { useContent } from '@/lib/lang'
import { ProjectCover } from './ProjectCovers'
import { SectionLabel } from './SectionLabel'
import { ProjectCard } from './Work'

export function Projects() {
  const { featured, sideProjects, navLinks, ui } = useContent()

  return (
    <section id="projects" className="relative isolate px-4 py-24 md:px-12 md:py-36">
      <SectionLabel index={1}>{navLinks[0].title}</SectionLabel>
      <h2 data-reveal className="font-display mt-6 max-w-5xl text-[min(3.75rem,16vw)] leading-[0.9] md:text-7xl lg:text-8xl">
        {ui.projectsTitle[0]} <span className="text-beni">{ui.projectsTitle[1]}</span>
      </h2>
      <p data-reveal className="text-muted-foreground mt-6 max-w-lg text-base md:text-lg">
        {ui.projectsIntro}
      </p>

      {/* Projeto principal: ocupa a largura toda, com a capa menor que o texto para caber em notebook. */}
      <article data-reveal className="group bg-kinari text-sumi mt-12 grid md:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="bg-ai flex items-center overflow-hidden">
          <ProjectCover name={featured.cover!} className="aspect-[16/10] h-auto" />
        </div>
        <div className="flex flex-col justify-center gap-4 px-5 py-6 md:px-8">
          <div>
            <h3 className="font-display text-5xl leading-none md:text-6xl">{featured.title}</h3>
            <p className="font-display mt-1 text-lg tracking-wide md:text-xl">{featured.category}</p>
          </div>
          <p className="text-sm md:text-base">{featured.description}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm md:text-base">
            {featured.highlights.map((highlight, i) => (
              <li key={i}>{highlight}</li>
            ))}
          </ul>
          <p className="text-sm font-semibold">{featured.tags.join(' · ')}</p>
          <a
            href={featured.url}
            target="_blank"
            rel="noreferrer"
            className="font-display bg-sumi text-kinari hover:bg-beni inline-flex w-fit items-center gap-2 px-5 py-2.5 tracking-widest"
          >
            {ui.seeCode} <ArrowUpRightIcon className="size-5" />
          </a>
        </div>
      </article>

      <div className="mt-16 grid gap-12 md:mt-20 lg:grid-cols-3 lg:gap-8">
        {sideProjects.map((project, i) => (
          <ProjectCard key={project.title} project={project} index={i + 1} sideBySide />
        ))}
      </div>
    </section>
  )
}
