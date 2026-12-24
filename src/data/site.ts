import type { Lang } from '@/lib/lang'

/**
 * Conteúdo do site. Para trocar textos, projetos e contatos, edite só este arquivo.
 * Cada texto é t('inglês', 'português'); o que não muda de idioma (nomes, links, imagens) fica fora do t().
 */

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
  cover?: 'vigisoc' | 'chatpay' | 'context-keeper' | 'honeypot'
  accent: 'ai' | 'nezumi' | 'beni' | 'kinari'
}

export interface Certificate {
  title: string
  issuer: string
  year: string
  /** Imagem do certificado (ex.: /certificados/nome.webp). */
  image: string
  /** Selo quadrado, não folha: a prévia sai menor para não pesar mais que as outras. */
  badge?: boolean
  url?: string
}

function build(lang: Lang) {
  const t = (en: string, pt: string) => (lang === 'pt' ? pt : en)

  const projects: Project[] = [
    {
      title: 'RitmoStudio',
      category: t('Audiovisual production company', 'Produtora audiovisual'),
      year: '2026',
      tags: ['Next.js', 'GSAP', 'Lenis'],
      description: t(
        'Website in three languages for a producer of aftermovies and live sets, with a video page and a photo gallery.',
        'Site em três idiomas para uma produtora de aftermovies e live sets, com página de vídeos e galeria de fotos.',
      ),
      url: 'https://ritmostudionew.vercel.app/',
      image: '/projetos/ritmostudio.webp',
      accent: 'beni',
    },
    {
      title: 'OHMS Engenharia',
      category: t('Corporate website', 'Site institucional'),
      year: '2026',
      tags: ['Astro', 'GSAP', 'Lenis', 'three.js'],
      description: t(
        'Website for an engineering company, with a hero video, service pages and a résumé submission form.',
        'Site de empresa de engenharia, com vídeo no hero, páginas de serviços e cadastro de currículos.',
      ),
      url: 'https://ohmsengenharia.vercel.app/',
      image: '/projetos/ohms.webp',
      accent: 'ai',
    },
    {
      title: 'Biomédica Belém',
      category: t('Corporate website', 'Site institucional'),
      year: '2026',
      tags: ['Next.js', 'React'],
      description: t(
        'Website for a supplier of laboratory products and services, with a product catalog and partners.',
        'Site de fornecedora de produtos e serviços para laboratórios, com catálogo de produtos e parceiros.',
      ),
      url: 'https://www.biomedica.bio.br/',
      image: '/projetos/biomedica.webp',
      accent: 'nezumi',
    },
    {
      title: 'Clinical Distribuidora',
      category: t('Corporate website', 'Site institucional'),
      year: '2025',
      tags: ['Next.js', 'React'],
      description: t(
        'Website for a distributor of products and equipment for clinical analysis laboratories in northern Brazil.',
        'Site de distribuidora de produtos e equipamentos para laboratórios de análises clínicas no Pará e no Amapá.',
      ),
      url: 'https://www.clinicaldistribuidora.com.br/',
      image: '/projetos/clinical.webp',
      accent: 'kinari',
    },
  ]

  /** Projeto principal, em destaque no topo da seção Projetos. */
  const featured: Project & { highlights: string[] } = {
    title: 'VigiSOC',
    category: t('AI agent for security alert triage', 'Agente de IA para triagem de alertas de segurança'),
    year: '2026',
    tags: ['TypeScript', 'AWS CDK', 'AWS KMS', 'Cognito', 'x402', 'Semgrep', 'CodeQL'],
    description: t(
      'It sorts security alerts and only buys threat intelligence when that can change the decision, without going over the budget. Tested on 40 simulated alerts, with test payments only.',
      'Tria alertas de segurança e só compra inteligência de ameaças quando ela pode mudar a decisão, sem passar do orçamento. Testado em 40 alertas simulados, só com pagamentos de teste.',
    ),
    highlights: [
      t(
        'The budget per task is enforced in the backend, not left to the model.',
        'O teto de gasto por tarefa é garantido no backend, não deixado para o modelo.',
      ),
      t(
        'Payments are signed with an AWS KMS key, and access is by invitation, through Cognito.',
        'Pagamentos assinados com uma chave no AWS KMS e acesso só para convidados, pelo Cognito.',
      ),
      t(
        'Every pull request goes through Semgrep, CodeQL, secret scanning and dependency review.',
        'Todo pull request passa por Semgrep, CodeQL, busca de segredos e revisão de dependências.',
      ),
    ],
    url: t('https://github.com/MenesesLuiz/VigiSOC/blob/main/README.en.md', 'https://github.com/MenesesLuiz/VigiSOC'),
    cover: 'vigisoc',
    accent: 'ai',
  }

  /** Demais projetos autorais: exatamente 3 cards. */
  const sideProjects: Project[] = [
    {
      title: 'ChatPay',
      category: t('AI payment chatbot', 'Chatbot de pagamentos com IA'),
      year: '2026',
      tags: ['Python', 'FastAPI', 'MCP', 'Ollama', 'React'],
      description: t(
        'A local LLM that calls 4 tools of an MCP server on its own: catalog, purchase intent, purchase and history. Simulated Pix or card payments with atomic transactions, limit checks and session isolation; authentication with JWT and Argon2.',
        'LLM local que aciona sozinho 4 ferramentas de um servidor MCP: catálogo, intenção de compra, compra e histórico. Pix ou cartão simulados, com transação atômica, checagem de limite e isolamento de sessão; autenticação com JWT e Argon2.',
      ),
      url: 'https://github.com/MenesesLuiz/Chatbot-pagamentos-MCP',
      cover: 'chatpay',
      accent: 'beni',
    },
    {
      title: 'Context Keeper',
      category: t('Open source plugin for Claude Code', 'Plugin open source para Claude Code'),
      year: '2026',
      tags: ['Claude Code', t('AI agents', 'Agentes de IA'), 'Open source'],
      description: t(
        'Persistent memory for AI agents: a local knowledge base the AI loads and updates by itself, with hooks that reload the context after compaction and layered loading to save tokens.',
        'Memória persistente para agentes de IA: base local que a IA carrega e atualiza sozinha, com hooks que recarregam o contexto após compactação e carregamento em camadas para economizar tokens.',
      ),
      url: 'https://github.com/MenesesLuiz/Context-Keeper',
      cover: 'context-keeper',
      accent: 'ai',
    },
    {
      title: 'Honeypot TCP',
      category: t('Security on AWS', 'Segurança na AWS'),
      year: '2026',
      tags: ['Python', 'AWS EC2', 'MySQL', 'Linux'],
      description: t(
        'TCP sensor on EC2 that logs incoming connections to MySQL, running as a systemd service with minimal database permissions.',
        'Sensor TCP em EC2 que registra conexões no MySQL, como serviço systemd e com permissão mínima no banco.',
      ),
      url: 'https://github.com/MenesesLuiz/HoneyPotTCP-AWS',
      cover: 'honeypot',
      accent: 'nezumi',
    },
  ]

  const experience = [
    {
      role: t('Intern, AWS AI FDE Agentic Payments', 'Estagiário de Projetos'),
      organization: t('Compass UOL (AI/R) · Fellowship · Remote', 'Compass UOL (AI/R) · Fellowship FDE AI Agentic Payments · Remoto'),
      period: t('Oct 2026 — Present', '10/2026 — Atual'),
      highlights: [
        t(
          'AI agents built with the Strands Agents framework and LLMs: natural language understanding, tool use, context management and multi-step orchestration.',
          'Desenvolvimento de agentes de IA com o framework Strands Agents e LLMs: interpretação de linguagem natural, tool use, gerenciamento de contexto e orquestração de múltiplos passos.',
        ),
        t(
          'Agents connected, through MCP, to mocked Pix and card payments: no real money or real payment provider.',
          'Integração de agentes, via MCP, a pagamentos com Pix e cartão mockados: sem dinheiro real nem provedor de pagamento real.',
        ),
        t(
          'Security from the start: API authentication and authorization, secret protection, input validation, least-privilege AWS IAM and an auditable record of the actions taken by the model.',
          'Segurança desde o início: autenticação e autorização nas APIs, proteção de segredos, validação de entradas, AWS IAM com menor privilégio e registro auditável das ações executadas pelo modelo.',
        ),
      ],
    },
    {
      role: t('Freelance Web Developer', 'Desenvolvedor Web Freelancer'),
      organization: t('Self-employed', 'Autônomo'),
      period: t('2025 — Present', '2025 — Atual'),
      highlights: [
        t(
          'About 5 websites delivered to clients in different industries, from requirements to deployment on Vercel.',
          'Cerca de 5 sites entregues para clientes de diferentes segmentos, do levantamento de requisitos ao deploy na Vercel.',
        ),
        t(
          'React, TypeScript, Astro, GSAP and three.js, with a focus on performance and responsiveness; AI-first workflow with Claude Code and Codex.',
          'React, TypeScript, Astro, GSAP e three.js, com foco em desempenho e responsividade; fluxo de desenvolvimento AI-first com Claude Code e Codex.',
        ),
      ],
    },
    {
      role: t('Technical Support', 'Suporte Técnico'),
      organization: 'Biomédica Belém',
      period: t('Jan — Nov 2024', '01/2024 — 11/2024'),
      highlights: [
        t(
          'Network support, maintenance of computers and hospital equipment, MySQL databases and customer service.',
          'Suporte a redes, manutenção de computadores e de equipamentos hospitalares, banco de dados MySQL e atendimento ao cliente.',
        ),
      ],
    },
  ]

  const education = [
    {
      course: t('BSc in Software Engineering', 'Bacharelado em Engenharia de Software'),
      institution: 'UEPA',
      institutionFull: t('State University of Pará, Brazil', 'Universidade do Estado do Pará'),
      period: '2024 — 2028',
    },
    {
      course: t('Technologist Degree in Cyber Defense', 'Tecnólogo em Defesa Cibernética'),
      institution: 'FIAP',
      institutionFull: t('Faculty of Informatics and Administration of São Paulo, Brazil', 'Faculdade de Informática e Administração Paulista'),
      period: '2026 — 2027',
    },
  ]

  const certificates: Certificate[] = [
    { title: t('Cybersecurity Professional Qualification', 'Qualificação Profissional em Cibersegurança'), issuer: 'FIAP', year: '2026', image: '/certificados/fiap.jpg' },
    { title: t('AWS AI FDE Agentic Payments Bootcamp', 'Bootcamp AWS AI FDE Agentic Payments'), issuer: 'AI/R', year: '2026', image: '/certificados/air.jpg' },
    {
      title: t('Wazuh Hands-on: Threat Monitoring and Response', 'Hands-on de Wazuh: Monitoramento e Resposta a Ameaças'),
      issuer: 'MuiraAcademy',
      year: '2026',
      image: '/certificados/wazuh.jpg',
    },
    {
      title: t('Python Programming with Object Orientation', 'Aprenda a programar em Python com Orientação a Objetos'),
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
      badge: true,
      url: 'https://www.credly.com/badges/1d759f1f-bf50-4a77-b23c-aab152bd6a40',
    },
  ]

  return {
    projects,
    featured,
    sideProjects,
    experience,
    education,
    certificates,
    summary: t(
      'Software Engineering (UEPA) and Cyber Defense (FIAP) student, and intern in the Agentic Payments fellowship at Compass UOL (AI/R), where I build AI agents with LLMs, MCP and AWS. I like to build software from end to end and to find where it can fail: secure, auditable agents connected to real systems, using Python and TypeScript. Advanced English.',
      'Estudante de Engenharia de Software (UEPA) e de Defesa Cibernética (FIAP), estagiário no programa de fellowship em Agentic Payments da Compass UOL (AI/R), onde desenvolvo agentes de IA com LLMs, MCP e AWS. Gosto de construir software de ponta a ponta e de descobrir onde ele pode falhar: agentes seguros, auditáveis e conectados a sistemas reais, com Python e TypeScript. Inglês avançado.',
    ),
    navLinks: [
      { title: t('Projects', 'Projetos'), href: '#projects' },
      { title: t('Work', 'Trabalhos'), href: '#work' },
      { title: 'Stack', href: '#stack' },
      { title: t('Experience', 'Experiência'), href: '#experience' },
      { title: t('Certificates', 'Certificados'), href: '#certificates' },
      { title: t('Education', 'Formação'), href: '#education' },
      { title: t('Contact', 'Contato'), href: '#contact' },
    ],
    // Textos fixos da interface. Título de seção: [parte neutra, parte colorida].
    ui: {
      sections: t('Sections', 'Seções'),
      language: t('Language', 'Idioma'),
      menu: 'Menu',
      close: t('Close', 'Fechar'),
      home: t('Home', 'Início'),
      role: t('Software developer · Application security', 'Desenvolvedor de sistemas · Segurança de aplicações'),
      seeProjects: t('See my projects', 'Ver projetos'),
      workTitle: [t('Selected', 'Trabalhos'), t('work', 'selecionados')],
      workIntro: t(
        'From corporate to creative: websites tailored to each brand, always fast and light.',
        'Do corporativo ao criativo: projetos feitos sob medida para cada marca, sempre rápidos e leves.',
      ),
      scroll: t('Scroll to see →', 'Role para ver →'),
      next: [t('The next one could be', 'O próximo pode ser'), t('yours.', 'o seu.')],
      talk: t("Let's talk", 'Vamos conversar'),
      soon: t('Coming soon', 'Em breve'),
      siteAlt: t('Home page of the website', 'Página inicial do site'),
      stackTitle: [t('Technologies and', 'Tecnologias e'), t('tools', 'ferramentas')],
      projectsTitle: [t('Personal', 'Projetos'), t('projects', 'autorais')],
      projectsIntro: t('Systems and experiments I build on my own.', 'Sistemas e experimentos que construo por conta própria.'),
      seeCode: t('See the code', 'Ver o código'),
      experienceTitle: [t('Professional', 'Experiência'), t('experience', 'profissional')],
      certificatesTitle: [t('Certificates and', 'Certificações e'), t('courses', 'cursos')],
      educationTitle: [t('Academic', 'Formação'), t('education', 'acadêmica')],
      pause: t('Pause', 'Pausar'),
      play: t('Play', 'Continuar'),
      ongoing: t('In progress', 'Em andamento'),
      footerIntro: t(
        'Software built to work well on any device and to hold up when someone tries to break it. Open to internships and freelance projects.',
        'Software feito para funcionar bem em qualquer aparelho e resistir quando alguém tenta quebrar. Aberto a estágios e projetos freelance.',
      ),
      navigation: t('Navigation', 'Navegação'),
      rights: t('All rights reserved.', 'Todos os direitos reservados.'),
      madeWith: t('Made with React, GSAP and Lenis · Kanji strokes:', 'Feito com React, GSAP e Lenis · Traços dos kanji:'),
    },
    // Textos dentro das capas animadas.
    cover: {
      ask: t('BUY THE PRO PLAN', 'COMPRA O PLANO PRO'),
      tools: t('MCP TOOLS', 'FERRAMENTAS MCP'),
      toolNames: [t('CATALOG', 'CATÁLOGO'), t('INTENT', 'INTENÇÃO'), t('PURCHASE', 'COMPRA'), t('HISTORY', 'HISTÓRICO')],
      paid: t('PAID', 'PAGO'),
      session: t('SESSION', 'SESSÃO'),
      context: t('CONTEXT', 'CONTEXTO'),
      compacted: t('COMPACTED', 'COMPACTADO'),
      notes: [t('NOW.MD', 'AGORA.MD'), t('INDEX.MD', 'INDICE.MD'), t('DIARY/', 'DIARIO/')],
      logged: t('LOGGED IN MYSQL', 'REGISTRADO NO MYSQL'),
      alerts: t('40 ALERTS', '40 ALERTAS'),
      dismissed: [t('FALSE POSITIVES', 'FALSOS POSITIVOS'), t('DISMISSED', 'DESCARTADOS')],
      missed: [t('ATTACKS', 'ATAQUES'), t('MISSED', 'DEIXADOS PASSAR')],
    },
  }
}

const content = { en: build('en'), pt: build('pt') }
export const getContent = (lang: Lang) => content[lang]

export const contacts = {
  email: 'menesesluizf@gmail.com',
  github: 'https://github.com/MenesesLuiz',
  linkedin: 'https://www.linkedin.com/in/menesesluizf',
}
