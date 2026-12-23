import { useContent } from '@/lib/lang'
import { SectionLabel } from './SectionLabel'

export function Experience() {
  const { experience, summary, navLinks, ui } = useContent()
  return (
    <section id="experience" className="relative isolate px-4 pb-24 md:px-12 md:pb-36">
      <SectionLabel index={4}>{navLinks[3].title}</SectionLabel>
      <h2 data-reveal className="font-display mt-6 max-w-5xl text-[min(3.75rem,16vw)] leading-[0.9] md:text-7xl lg:text-8xl">
        {ui.experienceTitle[0]} <span className="text-nezumi">{ui.experienceTitle[1]}</span>
      </h2>
      <p data-reveal className="text-muted-foreground mt-6 max-w-3xl text-base md:text-lg">
        {summary}
      </p>

      <ol className="mt-16 border-b md:mt-24">
        {experience.map((job) => (
          <li key={job.role} data-reveal className="grid gap-4 border-t py-10 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10 md:py-14 xl:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1.3fr)]">
            <p className="font-display text-nezumi text-2xl tracking-wide">{job.period}</p>
            <div className="md:col-start-2">
              <h3 className="font-display text-4xl 2xl:text-5xl">{job.role}</h3>
              <p className="text-muted-foreground mt-2 text-base md:text-lg">{job.organization}</p>
            </div>
            <ul className="max-w-3xl list-disc space-y-2 pl-5 text-base md:col-start-2 xl:col-start-3">
              {job.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}
