import { useState, type CSSProperties } from 'react'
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
import { useContent } from '@/lib/lang'
import { SectionLabel } from './SectionLabel'


// Para mudar o stack, troque os ícones aqui (adicione novos em data/brand-icons.ts).
const rows: { icons: BrandIcon[]; reverse?: boolean; duration: string }[] = [
  { icons: [siReact, siTypescript, siJavascript, siNextdotjs, siNodedotjs, siPython, siGsap, siThreedotjs, siGit, siGithub], duration: '95s' },
  { icons: [siPostgresql, siMysql, siMongodb, siSqlite, siDocker, siAws, siVercel, siLinux, siOllama, siClaude, siMcp], duration: '105s', reverse: true },
]

export function Stack() {
  const { ui } = useContent()
  const [paused, setPaused] = useState(false)
  return (
    <section id="stack" className="relative isolate py-24 md:py-36">
      <div className="flex flex-wrap items-end justify-between gap-6 px-4 md:px-12">
        <div>
        <SectionLabel index={3}>Tech stack</SectionLabel>
        <h2 data-reveal className="font-display mt-6 max-w-5xl text-[min(3.75rem,16vw)] leading-[0.9] md:text-7xl lg:text-8xl">
          {ui.stackTitle[0]} <span className="text-nezumi">{ui.stackTitle[1]}</span>
        </h2>
        </div>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="font-display border-kinari hover:bg-kinari hover:text-sumi h-11 min-w-28 cursor-pointer border px-5 tracking-widest motion-reduce:hidden"
        >
          {paused ? ui.play : ui.pause}
        </button>
      </div>

      <div className="mt-12 space-y-4 md:mt-24 md:space-y-10 motion-reduce:px-4 motion-reduce:md:px-12">
        {rows.map((row, i) => (
          <div key={i} className="marquee-row overflow-hidden">
            <ul
              className="marquee"
              data-paused={paused || undefined}
              data-reverse={row.reverse || undefined}
              style={{ '--marquee-duration': row.duration } as CSSProperties}
            >
              {/* A lista aparece quatro vezes: o loop anda meia faixa (duas cópias), que precisa ser mais larga que a tela (cobre até ~4.500 px de CSS). */}
              {[0, 1, 2, 3].map((copy) =>
                row.icons.map((icon) => (
                  <li
                    key={`${copy}-${icon.slug}`}
                    aria-hidden={copy > 0 || undefined}
                    className="group hover:border-beni mr-3 flex shrink-0 items-center gap-3 rounded-full border px-5 py-3 motion-reduce:max-md:mr-0 md:mr-6 md:gap-4 md:px-8 md:py-5"
                  >
                    <SimpleIconSvg icon={icon} className="text-kinari group-hover:text-beni size-6 md:size-9" />
                    <span className="font-display text-xl tracking-wide md:text-3xl">{icon.title}</span>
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
