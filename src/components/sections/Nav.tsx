import { navLinks } from '@/data/site'

/** Barra fixa com fundo grafite sólido: legível sobre qualquer seção. */
export function Nav() {
  return (
    <header className="bg-graphite text-cream border-cream fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b px-4 py-4 md:px-12">
      <a href="#inicio" className="font-display text-2xl tracking-wide">
        ML.dev
      </a>
      <nav aria-label="Seções">
        <ul className="flex gap-5 text-sm md:gap-8">
          {navLinks.map((link) => (
            <li key={link.href} className={link.href === '#contato' ? '' : 'hidden md:block'}>
              <a href={link.href} className="font-display hover:text-flame tracking-[0.2em]">
                {link.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
