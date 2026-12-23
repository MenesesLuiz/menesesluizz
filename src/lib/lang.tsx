import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getContent } from '@/data/site'
import { ScrollTrigger } from '@/lib/gsap'

export type Lang = 'en' | 'pt'

const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({ lang: 'en', setLang: () => {} })

/** O idioma mora na URL: sem parâmetro é inglês (padrão); ?lang=pt abre em português e serve para compartilhar. */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (new URLSearchParams(location.search).get('lang') === 'pt' ? 'pt' : 'en'))

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
    const url = new URL(location.href)
    if (lang === 'pt') url.searchParams.set('lang', 'pt')
    else url.searchParams.delete('lang')
    history.replaceState(history.state, '', url)
    // Os textos mudam de altura: recalcula o pin da galeria e os reveals.
    ScrollTrigger.refresh()
  }, [lang])

  return <LangContext value={{ lang, setLang }}>{children}</LangContext>
}

export const useLang = () => useContext(LangContext)
export const useContent = () => getContent(useLang().lang)
