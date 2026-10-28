import { Hanko } from '@/components/ui/kanji'
import { navLinks } from '@/data/site'

/** Barra fixa com fundo sumi sólido e selo vermelho no logo. */
export function Nav() {
  return (
    <header className="bg-sumi text-kinari border-kinari fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b px-4 py-4 md:px-12">
      <a href="#inicio" className="font-display flex items-center gap-2 text-2xl tracking-wide">
        <Hanko className="text-[0.6rem]">進歩</Hanko>
        ML.dev
      </a>
      <nav aria-label="Seções">
        <ul className="flex gap-5 text-sm md:gap-8">
          {navLinks.map((link) => (
            <li key={link.href} className={link.href === '#contato' ? '' : 'hidden lg:block'}>
              <a href={link.href} className="font-display hover:text-beni tracking-[0.2em]">
                {link.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
