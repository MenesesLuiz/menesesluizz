import { useRef } from 'react'
import { AwardIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { certificates, type Certificate } from '@/data/site'
import { SectionLabel } from './SectionLabel'

const PLACEHOLDERS = 4

/** Carrossel com scroll nativo e snap: arrasta no celular, setas no desktop. */
export function Certificates() {
  const trackRef = useRef<HTMLUListElement>(null)

  const scrollBy = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    const card = track.querySelector('li')
    track.scrollBy({ left: direction * ((card?.clientWidth ?? 320) + 24), behavior: 'smooth' })
  }

  const items: (Certificate | null)[] = certificates.length ? certificates : Array(PLACEHOLDERS).fill(null)

  return (
    <section id="certificados" className="relative isolate pb-32 md:pb-44">
      <div className="flex flex-wrap items-end justify-between gap-6 px-4 md:px-12">
        <div>
          <SectionLabel index={4}>Certificados</SectionLabel>
          <h2 data-reveal className="font-display mt-6 max-w-3xl text-6xl leading-[0.9] md:text-8xl">
            Certificações e <span className="text-beni">cursos</span>
          </h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" aria-label="Certificado anterior" onClick={() => scrollBy(-1)}>
            <ChevronLeftIcon className="size-5" />
          </Button>
          <Button variant="outline" size="icon" aria-label="Próximo certificado" onClick={() => scrollBy(1)}>
            <ChevronRightIcon className="size-5" />
          </Button>
        </div>
      </div>

      <ul
        ref={trackRef}
        className="mt-12 flex snap-x snap-mandatory scroll-px-4 gap-6 overflow-x-auto px-4 pb-4 [scrollbar-width:none] md:mt-16 md:scroll-px-12 md:px-12 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((cert, i) => (
          <li key={cert?.title ?? i} data-reveal className="w-[80vw] shrink-0 snap-start sm:w-[22rem] md:w-[26rem]">
            {cert ? <CertificateCard cert={cert} /> : <PlaceholderCard />}
          </li>
        ))}
      </ul>
    </section>
  )
}

function CertificateCard({ cert }: { cert: Certificate }) {
  const content = (
    <>
      <div className="bg-muted aspect-[4/3] overflow-hidden rounded-2xl border">
        {cert.image && (
          <img
            src={cert.image}
            alt={`Certificado: ${cert.title}`}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <h3 className="font-display mt-4 text-2xl md:text-3xl">{cert.title}</h3>
      <p className="text-muted-foreground mt-1 text-sm">
        {cert.issuer} · {cert.year}
      </p>
    </>
  )

  return cert.url ? (
    <a href={cert.url} target="_blank" rel="noreferrer" className="group block">
      {content}
    </a>
  ) : (
    <div className="group">{content}</div>
  )
}

function PlaceholderCard() {
  return (
    <div>
      <div className="text-muted-foreground flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed">
        <AwardIcon className="size-10" />
        <span className="font-display tracking-widest">Certificado em breve</span>
      </div>
      <div className="bg-ai mt-4 h-6 w-2/3 rounded-full" />
      <div className="bg-nezumi mt-2 h-4 w-1/3 rounded-full" />
    </div>
  )
}
