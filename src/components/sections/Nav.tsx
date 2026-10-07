import { navLinks } from '@/data/site'

/** Barra fixa com mix-blend-difference: fica legível tanto no fundo grafite quanto no creme. */
export function Nav() {
  return (
    <header className="text-cream pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-5 mix-blend-difference md:px-12">
      <a href="#inicio" className="font-display pointer-events-auto text-2xl tracking-wide">
        ML.dev
      </a>
      <nav aria-label="Seções">
        <ul className="pointer-events-auto flex gap-5 text-sm md:gap-8">
          {navLinks.map((link) => (
            <li key={link.href} className={link.href === '#contato' ? '' : 'hidden md:block'}>
              <a href={link.href} className="font-display tracking-[0.2em] opacity-80 transition-opacity hover:opacity-100">
                {link.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
