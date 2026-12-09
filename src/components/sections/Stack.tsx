import type { CSSProperties } from 'react'
import type { BrandIcon } from '@/data/brand-icons'
import {
  siAws,
  siClaude,
  siDocker,
  siGit,
  siGithub,
  siGsap,
  siJavascript,
  siLinux,
  siMcp,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siOllama,
  siPostgresql,
  siPython,
  siReact,
  siSqlite,
  siThreedotjs,
  siTypescript,
  siVercel,
} from '@/data/brand-icons'
import { SimpleIconSvg } from '@/components/ui/brand-icons'
import { SectionLabel } from './SectionLabel'


// Para mudar o stack, troque os ícones aqui (adicione novos em data/brand-icons.ts).
const rows: { icons: BrandIcon[]; reverse?: boolean; duration: string }[] = [
  { icons: [siReact, siTypescript, siJavascript, siNextdotjs, siNodedotjs, siPython, siGsap, siThreedotjs, siGit, siGithub], duration: '95s' },
  { icons: [siPostgresql, siMysql, siMongodb, siSqlite, siDocker, siAws, siVercel, siLinux, siOllama, siClaude, siMcp], duration: '105s', reverse: true },
]

export function Stack() {
  return (
    <section id="stack" className="relative isolate py-24 md:py-36">
      <div className="px-4 md:px-12">
        <SectionLabel index={2}>Tech stack</SectionLabel>
        <h2 data-reveal className="font-display mt-6 max-w-5xl text-6xl leading-[0.9] md:text-8xl">
          Tecnologias e <span className="text-nezumi">ferramentas</span>
        </h2>
      </div>

      <div className="mt-16 space-y-6 md:mt-24 md:space-y-10">
        {rows.map((row, i) => (
          <div key={i} className="marquee-row overflow-hidden">
            <ul
              className="marquee"
              data-reverse={row.reverse || undefined}
              style={{ '--marquee-duration': row.duration } as CSSProperties}
            >
              {/* A lista aparece quatro vezes: o loop anda meia faixa (duas cópias), que precisa ser mais larga que a tela (cobre até ~4.500 px de CSS). */}
              {[0, 1, 2, 3].map((copy) =>
                row.icons.map((icon) => (
                  <li
                    key={`${copy}-${icon.slug}`}
                    aria-hidden={copy > 0 || undefined}
                    className="group hover:border-beni mr-4 flex shrink-0 items-center gap-4 rounded-full border px-6 py-4 md:mr-6 md:px-8 md:py-5"
                  >
                    <SimpleIconSvg icon={icon} className="text-kinari group-hover:text-beni size-7 md:size-9" />
                    <span className="font-display text-2xl tracking-wide md:text-3xl">{icon.title}</span>
                  </li>
                )),
              )}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
