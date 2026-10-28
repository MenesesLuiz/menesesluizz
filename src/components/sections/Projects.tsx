import { sideProjects } from '@/data/site'
import { SectionLabel } from './SectionLabel'
import { ProjectCard } from './Work'

export function Projects() {
  return (
    <section id="projetos" className="relative isolate px-4 pb-24 md:px-12 md:pb-36">
      <SectionLabel index={3}>Projetos</SectionLabel>
      <h2 data-reveal className="font-display mt-6 max-w-5xl text-6xl leading-[0.9] md:text-8xl">
        Projetos <span className="text-beni">autorais</span>
      </h2>
      <p data-reveal className="text-muted-foreground mt-6 max-w-lg text-base md:text-lg">
        Sistemas e experimentos que construo por conta própria.
      </p>

      <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-3 md:gap-8">
        {sideProjects.map((project, i) => (
          <ProjectCard key={project.title} project={project} index={i} />
        ))}
      </div>
    </section>
  )
}
