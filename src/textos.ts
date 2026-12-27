// Todo texto da página, nos dois idiomas. O inglês precisa ter as mesmas chaves do português.
const pt = {
  titulo: 'Rafael Porto | Desenvolvedor Back-End',
  descricao:
    'Rafael Porto, desenvolvedor Back-End em Anápolis. APIs, integrações entre sistemas e automações com IA.',
  menu: { nome: 'Principal' },
  secoes: {
    servicos: 'Serviços',
    tecnologias: 'Tecnologias',
    trajetoria: 'Trajetória',
    projetos: 'Projetos',
    contato: 'Contato',
  },
  inicio: {
    rotulo: 'Início',
    frase: ['Oi, eu sou o Rafael.', 'Desenvolvedor Back-End', 'na Engrenagem Digital.'],
    falar: 'Falar comigo',
    curriculo: 'Baixar currículo',
  },
  servicos: {
    titulo: 'O que eu faço',
    itens: [
      {
        nome: 'Crio APIs.',
        texto: 'Elas recebem o pedido, aplicam a regra do negócio e devolvem a resposta certa.',
      },
      {
        nome: 'Conecto sistemas.',
        texto: 'A informação passa de um para o outro sozinha, e ninguém digita duas vezes.',
      },
      {
        nome: 'Automatizo com IA.',
        texto:
          'Fluxos e agentes assumem as tarefas repetitivas, e eu acompanho para que continuem funcionando.',
      },
    ],
  },
  tecnologias: {
    titulo: 'Tecnologias',
    grupos: [
      'Linguagens e Back-End',
      'Bancos de dados',
      'Inteligência artificial',
      'Ferramentas',
      'Práticas',
    ],
    agentes: 'Arquitetura de agentes',
  },
  trajetoria: [
    {
      quando: 'Mar 2026 – hoje',
      papel: 'Assistente de Desenvolvimento de Software',
      texto:
        'Crio funcionalidades, corrijo bugs e cuido de integrações, automações e soluções de IA em aplicações SaaS.',
    },
    { quando: 'Dez 2024 – jun 2025', papel: 'Auxiliar de Produção e Logística', texto: '' },
  ],
  formacao: {
    titulo: 'Formação',
    faculdade: 'Faculdade',
    curso: 'Análise e Desenvolvimento de Sistemas',
    quando: 'Set 2025 – dez 2027, em andamento',
    certificados: 'Certificados',
    premio: '1º lugar com a equipe AutoCare',
    ia: 'Fundamentos de IA generativa',
  },
  projetos: {
    ver: 'Ver',
    itens: [
      {
        nome: 'AutoCare',
        resumo: '1º lugar no Startup Weekend Anápolis',
        texto:
          'Manutenção preventiva de veículos. Participei da validação da ideia, do MVP e da apresentação, em 72 horas.',
        link: 'Ver post no LinkedIn',
      },
      {
        nome: 'IvyAIDevelopment',
        resumo: 'Desenvolvimento com agentes de IA',
        texto:
          'Método de Ivy Gabriel para criar software com agentes no Claude Code, com testes, revisão e aprovação humana. Uso no dia a dia e ajudo a construir.',
        link: 'Ver repositório do método',
      },
      {
        nome: 'Gerenciador de Tarefas',
        resumo: 'JavaScript e Node.js',
        texto:
          'Aplicação de terminal para criar, listar, atualizar e excluir tarefas, com validação e dados salvos em arquivo.',
        link: 'Ver no GitHub',
      },
    ],
  },
  contato: {
    titulo: 'Vamos conversar?',
    texto: 'Tem uma vaga ou um projeto? Me conte o que precisa funcionar.',
    whatsapp: 'Chamar no WhatsApp',
    email: 'E-mail',
    topo: 'Voltar ao início',
  },
}

const en: typeof pt = {
  titulo: 'Rafael Porto | Back-End Developer',
  descricao:
    'Rafael Porto, Back-End developer in Anápolis, Brazil. APIs, system integrations and AI automations.',
  menu: { nome: 'Main' },
  secoes: {
    servicos: 'Services',
    tecnologias: 'Tech stack',
    trajetoria: 'Journey',
    projetos: 'Projects',
    contato: 'Contact',
  },
  inicio: {
    rotulo: 'Intro',
    frase: ['Hi, I’m Rafael.', 'Back-End developer', 'at Engrenagem Digital.'],
    falar: 'Get in touch',
    curriculo: 'Résumé (Portuguese)',
  },
  servicos: {
    titulo: 'What I do',
    itens: [
      {
        nome: 'I build APIs.',
        texto: 'They take the request, apply the business rule and return the right answer.',
      },
      {
        nome: 'I connect systems.',
        texto: 'Information moves from one to the other on its own, and nobody types it twice.',
      },
      {
        nome: 'I automate with AI.',
        texto:
          'Workflows and agents take over repetitive tasks, and I keep an eye on them so they keep working.',
      },
    ],
  },
  tecnologias: {
    titulo: 'Tech stack',
    grupos: [
      'Languages and Back-End',
      'Databases',
      'Artificial intelligence',
      'Tools',
      'Practices',
    ],
    agentes: 'Agent architecture',
  },
  trajetoria: [
    {
      quando: 'Mar 2026 – present',
      papel: 'Software Development Assistant',
      texto:
        'I build features, fix bugs and take care of integrations, automations and AI solutions in SaaS applications.',
    },
    { quando: 'Dec 2024 – Jun 2025', papel: 'Production and Logistics Assistant', texto: '' },
  ],
  formacao: {
    titulo: 'Education',
    faculdade: 'College',
    curso: 'Systems Analysis and Development',
    quando: 'Sep 2025 – Dec 2027, in progress',
    certificados: 'Certificates',
    premio: '1st place with the AutoCare team',
    ia: 'Generative AI fundamentals',
  },
  projetos: {
    ver: 'View',
    itens: [
      {
        nome: 'AutoCare',
        resumo: '1st place at Startup Weekend Anápolis',
        texto:
          'Preventive vehicle maintenance. I took part in validating the idea, building the MVP and pitching it, in 72 hours.',
        link: 'See the LinkedIn post',
      },
      {
        nome: 'IvyAIDevelopment',
        resumo: 'Development with AI agents',
        texto:
          'Ivy Gabriel’s method for building software with agents in Claude Code, with tests, review and human approval. I use it daily and help build it.',
        link: 'See the method repository',
      },
      {
        nome: 'Task Manager',
        resumo: 'JavaScript and Node.js',
        texto:
          'Terminal app to create, list, update and delete tasks, with validation and data saved to a file.',
        link: 'See it on GitHub',
      },
    ],
  },
  contato: {
    titulo: 'Let’s talk',
    texto: 'Have a job or a project? Tell me what needs to work.',
    whatsapp: 'Message on WhatsApp',
    email: 'Email',
    topo: 'Back to top',
  },
}

export const TEXTOS = { pt, en }
export type Idioma = keyof typeof TEXTOS
