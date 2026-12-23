import { useEffect, useState } from 'react'
import { Hanko } from '@/components/ui/kanji'
import { useContent, useLang, type Lang } from '@/lib/lang'
import { cn } from '@/lib/utils'

const LANGS: { code: Lang; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'pt', name: 'Português' },
]

/** Barra fixa com fundo sumi sólido e selo vermelho no logo. Abaixo de lg os links ficam no painel do botão Menu. */
export function Nav() {
  const { navLinks, ui } = useContent()
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="bg-sumi text-kinari border-kinari fixed inset-x-0 top-0 z-50 border-b">
      <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-12">
        <a href="#home" className="font-display flex items-center gap-2 text-2xl tracking-wide" onClick={() => setOpen(false)}>
          <Hanko className="text-[0.6rem]">進歩</Hanko>
          ML.dev
        </a>

        <div className="flex items-center gap-3 lg:gap-8">
          <nav aria-label={ui.sections} className="hidden lg:block">
            <ul className="flex gap-6 text-sm xl:gap-8">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="font-display hover:text-beni inline-block py-3 tracking-[0.15em] xl:tracking-[0.2em]">
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div role="group" aria-label={ui.language} className="border-kinari flex border">
            {LANGS.map(({ code, name }) => (
              <button
                key={code}
                type="button"
                lang={code}
                aria-label={name}
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
                className={cn(
                  'font-display h-10 w-11 cursor-pointer text-lg tracking-wider',
                  lang === code ? 'bg-kinari text-sumi' : 'hover:bg-beni',
                )}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
            className="font-display h-10 min-w-14 cursor-pointer text-right text-lg tracking-wider lg:hidden"
          >
            {open ? ui.close : ui.menu}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu" aria-label={ui.sections} className="border-kinari max-h-[calc(100svh-4rem)] overflow-y-auto border-t px-4 py-2 md:px-12 lg:hidden" data-lenis-prevent>
          <ul>
            {navLinks.map((link) => (
              <li key={link.href} className="border-b last:border-b-0">
                <a href={link.href} onClick={() => setOpen(false)} className="font-display hover:text-beni block py-3 text-3xl">
                  {link.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
