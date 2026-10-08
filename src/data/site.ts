/**
 * Conteúdo do site. Para trocar textos, projetos e contatos, edite só este arquivo.
 * TODO: preencher os links de contato e os projetos reais.
 */

export const navLinks = [
  { title: 'Trabalhos', href: '#trabalhos' },
  { title: 'Formação', href: '#formacao' },
  { title: 'Stack', href: '#stack' },
  { title: 'Certificados', href: '#certificados' },
  { title: 'Contato', href: '#contato' },
]

export interface Project {
  title: string
  category: string
  year: string
  tags: string[]
  /** Link do site no ar. Sem link, o card mostra "Em breve". */
  url?: string
  /** Print do site (ex.: /projetos/ritmostudio.webp). Sem imagem, usa a prévia gerada. */
  image?: string
  accent: 'sage' | 'lilac' | 'crimson' | 'bone'
}

export const projects: Project[] = [
  { title: 'Projeto 01', category: 'Site institucional', year: '2026', tags: ['React', 'GSAP', 'Lenis'], accent: 'crimson' },
  { title: 'Projeto 02', category: 'Landing page', year: '2026', tags: ['React', 'Tailwind'], accent: 'sage' },
  { title: 'Projeto 03', category: 'Portfolio criativo', year: '2026', tags: ['three.js', 'GSAP'], accent: 'lilac' },
  { title: 'Projeto 04', category: 'E-commerce', year: '2026', tags: ['React', 'TypeScript'], accent: 'bone' },
]

export const education = [
  {
    course: 'Engenharia de Software',
    institution: 'UEPA',
    institutionFull: 'Universidade do Estado do Pará',
    period: '2024 — 2028',
  },
  {
    course: 'Defesa Cibernética',
    institution: 'FIAP',
    institutionFull: 'Faculdade de Informática e Administração Paulista',
    period: '2026 — 2027',
  },
]

export interface Certificate {
  title: string
  issuer: string
  year: string
  /** Imagem do certificado (ex.: /certificados/nome.webp). */
  image?: string
  url?: string
}

/** Vazio por enquanto: o carrossel mostra espaços reservados. */
export const certificates: Certificate[] = []

export const contacts = {
  email: '', // TODO: e-mail de contato
  whatsapp: '', // TODO: número no formato 5591999999999
  github: '', // TODO: https://github.com/usuario
  linkedin: '', // TODO: https://www.linkedin.com/in/usuario
}
