import { ArrowUpRightIcon } from 'lucide-react'
import { useContent } from '@/lib/lang'
import { cn } from '@/lib/utils'
import { SectionLabel } from './SectionLabel'

/** Lista compacta, no padrão da Experiência; a imagem do certificado só aparece como prévia ao passar o mouse. */
export function Certificates() {
  const { certificates, navLinks, ui } = useContent()
  return (
    <section id="certificates" className="relative isolate px-4 pb-24 md:px-12 md:pb-36">
      <SectionLabel index={5}>{navLinks[4].title}</SectionLabel>
      <h2 data-reveal className="font-display mt-6 max-w-5xl text-[min(3.75rem,16vw)] leading-[0.9] md:text-7xl lg:text-8xl">
        {ui.certificatesTitle[0]} <span className="text-beni">{ui.certificatesTitle[1]}</span>
      </h2>

      <ul className="mt-16 border-b md:mt-24">
        {certificates.map((cert) => (
          <li key={cert.title} className="relative">
            <a
              data-reveal
              href={cert.url ?? cert.image}
              target="_blank"
              rel="noreferrer"
              className="group peer grid border-t grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-6 md:grid-cols-[14rem_minmax(0,1fr)_auto] md:gap-x-10 md:py-8"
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
            </a>
            {/* Prévia só em aparelho com mouse, acima da linha para não cobrir o título; no toque, a linha abre o certificado direto. */}
            {/* `invisible` e fora do data-reveal: com clip-path, o lazy só baixaria a imagem quando a linha aparecesse. */}
            <span
              className={cn(
                'pointer-events-none invisible absolute right-20 bottom-[calc(100%-1.5rem)] z-10 hidden peer-hover:visible peer-focus-visible:visible [@media(hover:hover)]:block',
                cert.badge ? 'w-44' : 'w-80',
              )}
            >
              <img src={cert.image} alt="" loading="lazy" className="block w-full" />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
