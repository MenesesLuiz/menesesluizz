import { ArrowUpRightIcon } from 'lucide-react'
import { certificates } from '@/data/site'
import { SectionLabel } from './SectionLabel'

/** Grade em que o título ocupa a primeira célula: com 5 certificados, as 6 células fecham sem buraco (2 ou 3 colunas). */
export function Certificates() {
  return (
    <section id="certificados" className="relative isolate px-4 pb-32 md:px-12 md:pb-44">
      <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-20">
        <li>
          <SectionLabel index={5}>Certificados</SectionLabel>
          <h2 data-reveal className="font-display mt-6 text-6xl leading-[0.9] md:text-[7vw] lg:text-[min(4.6vw,8rem)]">
            Certificações e <span className="text-beni">cursos</span>
          </h2>
        </li>

        {certificates.map((cert) => (
          <li key={cert.title} data-reveal>
            <a href={cert.url ?? cert.image} target="_blank" rel="noreferrer" className="group block">
              {/* Folha kinari sob o certificado: as imagens têm proporções diferentes e assim ficam todas do mesmo tamanho. */}
              <div className="bg-kinari group-hover:bg-beni aspect-[4/3] p-4 md:p-5">
                <img
                  src={cert.image}
                  alt={`Certificado: ${cert.title}`}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-contain"
                />
              </div>
              <div className="text-muted-foreground mt-4 flex items-baseline justify-between gap-4 border-b pb-2 text-sm">
                <span>{cert.issuer}</span>
                <span className="font-display tracking-widest">{cert.year}</span>
              </div>
              <h3 className="font-display group-hover:text-beni mt-3 flex items-start justify-between gap-4 text-2xl leading-tight md:text-3xl">
                {cert.title}
                <ArrowUpRightIcon className="mt-1 size-5 shrink-0" />
              </h3>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
