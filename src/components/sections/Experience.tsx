import { experience, summary } from '@/data/site'
import { SectionLabel } from './SectionLabel'

export function Experience() {
  return (
    <section id="experiencia" className="relative isolate px-4 pb-24 md:px-12 md:pb-36">
      <SectionLabel index={4}>Experiência</SectionLabel>
      <h2 data-reveal className="font-display mt-6 max-w-5xl text-6xl leading-[0.9] md:text-8xl">
        Experiência <span className="text-nezumi">profissional</span>
      </h2>
      <p data-reveal className="text-muted-foreground mt-6 max-w-3xl text-base md:text-lg">
        {summary}
      </p>

      <ol className="mt-16 border-b md:mt-24">
        {experience.map((job) => (
          <li key={job.role} data-reveal className="grid gap-4 border-t py-10 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10 md:py-14">
            <p className="font-display text-nezumi text-2xl tracking-wide md:text-3xl">{job.period}</p>
            <div>
              <h3 className="font-display text-4xl md:text-5xl">{job.role}</h3>
              <p className="text-muted-foreground mt-2 text-base md:text-lg">{job.organization}</p>
              <ul className="mt-6 max-w-3xl list-disc space-y-2 pl-5 text-sm md:text-base">
                {job.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
