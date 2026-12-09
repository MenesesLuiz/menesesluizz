import { ArrowUpRightIcon } from 'lucide-react'
import { certificates } from '@/data/site'
import { SectionLabel } from './SectionLabel'

/** Lista compacta, no padrão da Experiência; a imagem do certificado só aparece como prévia ao passar o mouse. */
export function Certificates() {
  return (
    <section id="certificados" className="relative isolate px-4 pb-24 md:px-12 md:pb-36">
      <SectionLabel index={5}>Certificados</SectionLabel>
      <h2 data-reveal className="font-display mt-6 max-w-5xl text-6xl leading-[0.9] md:text-8xl">
        Certificações e <span className="text-beni">cursos</span>
      </h2>

      <ul className="mt-16 border-b md:mt-24">
        {certificates.map((cert) => (
          <li key={cert.title} data-reveal className="border-t">
            <a
              href={cert.url ?? cert.image}
              target="_blank"
              rel="noreferrer"
              className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-6 md:grid-cols-[14rem_minmax(0,1fr)_auto] md:gap-x-10 md:py-8"
            >
              <p className="font-display text-nezumi hidden text-3xl tracking-wide md:block">{cert.year}</p>
              <div>
                <h3 className="font-display group-hover:text-beni text-2xl leading-tight transition-colors md:text-4xl">{cert.title}</h3>
                <p className="text-muted-foreground mt-1 text-sm md:text-base">
                  {cert.issuer}
                  <span className="md:hidden"> · {cert.year}</span>
                </p>
              </div>
              <ArrowUpRightIcon className="group-hover:text-beni size-6 shrink-0 transition-colors" />
              {/* Prévia só em aparelho com mouse, acima da linha para não cobrir o título; no toque, a linha abre o certificado direto. */}
              <span className="pointer-events-none absolute right-20 bottom-[calc(100%-1.5rem)] z-10 hidden w-80 rotate-2 opacity-0 shadow-2xl transition duration-300 group-hover:rotate-0 group-hover:opacity-100 [@media(hover:hover)]:block">
                <img src={cert.image} alt="" loading="lazy" decoding="async" className="block w-full" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
