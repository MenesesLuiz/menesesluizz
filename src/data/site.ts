/**
 * Conteúdo do site. Para trocar textos, projetos e contatos, edite só este arquivo.
 */

export const navLinks = [
  { title: 'Trabalhos', href: '#trabalhos' },
  { title: 'Stack', href: '#stack' },
  { title: 'Projetos', href: '#projetos' },
  { title: 'Experiência', href: '#experiencia' },
  { title: 'Certificados', href: '#certificados' },
  { title: 'Formação', href: '#formacao' },
  { title: 'Contato', href: '#contato' },
]

export interface Project {
  title: string
  category: string
  year: string
  tags: string[]
  /** Texto curto abaixo do título. */
  description?: string
  /** Link do site no ar. Sem link, o card mostra "Em breve". */
  url?: string
  /** Print do site (ex.: /projetos/ritmostudio.webp). Sem imagem, usa a prévia gerada. */
  image?: string
  /** Capa animada (ProjectCovers.tsx), usada quando não há print. */
  cover?: 'chatpay' | 'context-keeper' | 'honeypot'
  accent: 'ai' | 'nezumi' | 'beni' | 'kinari'
}

export const projects: Project[] = [
  {
    title: 'RitmoStudio',
    category: 'Produtora audiovisual',
    year: '2026',
    tags: ['Next.js', 'GSAP', 'Lenis'],
    description: 'Site em três idiomas para uma produtora de aftermovies e live sets, com página de vídeos e galeria de fotos.',
    url: 'https://ritmostudionew.vercel.app/',
    image: '/projetos/ritmostudio.webp',
    accent: 'beni',
  },
  {
    title: 'OHMS Engenharia',
    category: 'Site institucional',
    year: '2026',
    tags: ['Astro', 'GSAP', 'Lenis', 'three.js'],
    description: 'Site de empresa de engenharia, com vídeo no hero, páginas de serviços e cadastro de currículos.',
    url: 'https://ohmsengenharia.vercel.app/',
    image: '/projetos/ohms.webp',
    accent: 'ai',
  },
  {
    title: 'Biomédica Belém',
    category: 'Site institucional',
    year: '2026',
    tags: ['Next.js', 'React'],
    description: 'Site de fornecedora de produtos e serviços para laboratórios, com catálogo de produtos e parceiros.',
    url: 'https://www.biomedica.bio.br/',
    image: '/projetos/biomedica.webp',
    accent: 'nezumi',
  },
  {
    title: 'Clinical Distribuidora',
    category: 'Site institucional',
    year: '2025',
    tags: ['Next.js', 'React'],
    description: 'Site de distribuidora de produtos e equipamentos para laboratórios de análises clínicas no Pará e no Amapá.',
    url: 'https://www.clinicaldistribuidora.com.br/',
    image: '/projetos/clinical.webp',
    accent: 'kinari',
  },
]

/** Seção Projetos: exatamente 3 cards. */
export const sideProjects: Project[] = [
  {
    title: 'ChatPay',
    category: 'Chatbot de pagamentos com IA',
    year: '2026',
    tags: ['Python', 'FastAPI', 'MCP', 'Ollama', 'React'],
    description:
      'LLM local que aciona sozinho 4 ferramentas de um servidor MCP: catálogo, intenção de compra, compra e histórico. Pix ou cartão com transação atômica, checagem de limite e isolamento de sessão; autenticação com JWT e Argon2.',
    url: 'https://github.com/MenesesLuiz/Chatbot-pagamentos-MCP',
    cover: 'chatpay',
    accent: 'beni',
  },
  {
    title: 'Context Keeper',
    category: 'Plugin open source para Claude Code',
    year: '2026',
    tags: ['Claude Code', 'Agentes de IA', 'Open source'],
    description:
      'Memória persistente para agentes de IA: base local que a IA carrega e atualiza sozinha, com hooks que recarregam o contexto após compactação e carregamento em camadas para economizar tokens.',
    url: 'https://github.com/MenesesLuiz/Context-Keeper',
    cover: 'context-keeper',
    accent: 'ai',
  },
  {
    title: 'Honeypot TCP',
    category: 'Segurança na AWS',
    year: '2026',
    tags: ['Python', 'AWS EC2', 'MySQL', 'Linux'],
    description: 'Sensor TCP em EC2 que registra conexões no MySQL, como serviço systemd e com permissão mínima no banco.',
    url: 'https://github.com/MenesesLuiz/HoneyPotTCP-AWS',
    cover: 'honeypot',
    accent: 'nezumi',
  },
]

export const summary =
  'Estudante de Engenharia de Software (UEPA) e de Defesa Cibernética (FIAP), estagiário no programa de fellowship em Agentic Payments da Compass UOL (AI/R), onde desenvolvo agentes de IA com LLMs, MCP e AWS. Construo e integro soluções de software com IA de ponta a ponta, com foco em agentes seguros, auditáveis e conectados a sistemas reais, usando Python, TypeScript e mentalidade AI-first. Inglês avançado.'

export const experience = [
  {
    role: 'Estagiário de Projetos',
    organization: 'Compass UOL (AI/R) · Fellowship FDE AI Agentic Payments · Remoto',
    period: '10/2026 — Atual',
    highlights: [
      'Desenvolvimento de agentes de IA com o framework Strands Agents e LLMs: interpretação de linguagem natural, tool use, gerenciamento de contexto e orquestração de múltiplos passos.',
      'Integração de agentes, via MCP, a APIs de pagamento simuladas em sandbox (cartão e Pix), aplicando protocolos de agentic payments, idempotência, limites de gasto e rastreabilidade.',
      'Segurança desde o início: autenticação e autorização nas APIs, proteção de segredos, validação de entradas, AWS IAM com menor privilégio e registro auditável das ações executadas pelo modelo.',
    ],
  },
  {
    role: 'Desenvolvedor Web Freelancer',
    organization: 'Autônomo',
    period: '2025 — Atual',
    highlights: [
      'Cerca de 5 sites entregues para clientes de diferentes segmentos, do levantamento de requisitos ao deploy na Vercel.',
      'React, TypeScript, Astro, GSAP e three.js, com foco em desempenho e responsividade; fluxo de desenvolvimento AI-first com Claude Code e Codex.',
    ],
  },
  {
    role: 'Suporte Técnico',
    organization: 'Biomédica Belém',
    period: '01/2024 — 11/2024',
    highlights: ['Suporte a redes, manutenção de computadores e de equipamentos hospitalares, banco de dados MySQL e atendimento ao cliente.'],
  },
]

export const education = [
  {
    course: 'Bacharelado em Engenharia de Software',
    institution: 'UEPA',
    institutionFull: 'Universidade do Estado do Pará',
    period: '2024 — 2028',
  },
  {
    course: 'Tecnólogo em Defesa Cibernética',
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
  image: string
  url?: string
}

export const certificates: Certificate[] = [
  { title: 'Qualificação Profissional em Cibersegurança', issuer: 'FIAP', year: '2026', image: '/certificados/fiap.jpg' },
  { title: 'Bootcamp AWS AI FDE Agentic Payments', issuer: 'AI/R', year: '2026', image: '/certificados/air.jpg' },
  { title: 'Hands-on de Wazuh: Monitoramento e Resposta a Ameaças', issuer: 'MuiraAcademy', year: '2026', image: '/certificados/wazuh.jpg' },
  {
    title: 'Aprenda a programar em Python com Orientação a Objetos',
    issuer: 'Alura',
    year: '2025',
    image: '/certificados/alura.jpg',
    url: 'https://cursos.alura.com.br/degree/certificate/cb7a614c-1728-4a38-a7ba-53c746988781',
  },
  {
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco Networking Academy',
    year: '2025',
    image: '/certificados/cisco.png',
    url: 'https://www.credly.com/badges/1d759f1f-bf50-4a77-b23c-aab152bd6a40',
  },
]

export const contacts = {
  email: 'menesesluizf@gmail.com',
  github: 'https://github.com/MenesesLuiz',
  linkedin: 'https://www.linkedin.com/in/menesesluizf',
}
