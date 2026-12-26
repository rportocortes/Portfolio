// Todo texto da página, nos dois idiomas. O inglês precisa ter as mesmas chaves do português.
const pt = {
  titulo: 'Rafael Porto | Desenvolvedor Back-End',
  descricao:
    'Rafael Porto, desenvolvedor Back-End em Anápolis. APIs, integrações entre sistemas e automações com IA.',
  menu: {
    nome: 'Principal',
    cargo: 'Desenvolvedor Back-End',
    lugar: 'Anápolis, Goiás',
    agora: 'agora',
    idioma: 'Idioma',
  },
  secoes: {
    servicos: 'Serviços',
    tecnologias: 'Tecnologias',
    trajetoria: 'Trajetória',
    projetos: 'Projetos',
    contato: 'Contato',
  },
  inicio: {
    rotulo: 'Início',
    frase: ['Você vê a tela.', 'Eu faço o resto', 'funcionar.'],
    resumo:
      'Sou desenvolvedor Back-End na Engrenagem Digital. Crio APIs, ligo sistemas que não se falavam e automatizo com IA o trabalho que ninguém quer repetir.',
    falar: 'Falar comigo',
    curriculo: 'Baixar currículo',
  },
  maquina: {
    descricao:
      'Um pedido sai da tela, passa pela API, é guardado no banco, vai para a IA e a resposta volta para a tela.',
    nos: ['Tela', 'API', 'Banco', 'IA'],
    passos: [
      'Alguém clica em enviar.',
      'A API confere e aplica a regra.',
      'O banco guarda o dado.',
      'A IA cuida da parte repetitiva.',
    ],
    botao: 'Mandar um pedido',
  },
  servicos: {
    titulo: 'O que eu faço',
    itens: [
      {
        nome: 'APIs e Back-End',
        texto:
          'Construo a parte que recebe o pedido, aplica a regra do negócio, guarda o dado e devolve a resposta certa.',
      },
      {
        nome: 'Integrações',
        texto:
          'Ligo os sistemas que a empresa já usa, para a informação andar sozinha e ninguém precisar digitar duas vezes.',
      },
      {
        nome: 'Automações com IA',
        texto:
          'Crio fluxos e agentes que assumem tarefas repetitivas, e acompanho para que continuem funcionando.',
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
    {
      quando: 'Set 2025 – dez 2027',
      papel: 'Análise e Desenvolvimento de Sistemas',
      texto: 'Curso superior de tecnologia, em andamento.',
    },
    { quando: 'Dez 2024 – jun 2025', papel: 'Auxiliar de Produção e Logística', texto: '' },
  ],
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
  menu: {
    nome: 'Main',
    cargo: 'Back-End Developer',
    lugar: 'Anápolis, Brazil',
    agora: 'now',
    idioma: 'Language',
  },
  secoes: {
    servicos: 'Services',
    tecnologias: 'Tech stack',
    trajetoria: 'Journey',
    projetos: 'Projects',
    contato: 'Contact',
  },
  inicio: {
    rotulo: 'Intro',
    frase: ['You see the screen.', 'I make the rest', 'of it work.'],
    resumo:
      'I’m a Back-End developer at Engrenagem Digital. I build APIs, connect systems that never talked to each other and use AI to automate the work nobody wants to repeat.',
    falar: 'Get in touch',
    curriculo: 'Résumé (Portuguese)',
  },
  maquina: {
    descricao:
      'A request leaves the screen, goes through the API, is stored in the database, reaches the AI and the answer returns to the screen.',
    nos: ['Screen', 'API', 'Database', 'AI'],
    passos: [
      'Someone hits send.',
      'The API checks it and applies the rule.',
      'The database stores the data.',
      'AI handles the repetitive part.',
    ],
    botao: 'Send a request',
  },
  servicos: {
    titulo: 'What I do',
    itens: [
      {
        nome: 'APIs and Back-End',
        texto:
          'I build the part that takes the request, applies the business rule, stores the data and returns the right answer.',
      },
      {
        nome: 'Integrations',
        texto:
          'I connect the systems a company already uses, so information moves on its own and nobody types it twice.',
      },
      {
        nome: 'AI automations',
        texto:
          'I create workflows and agents that take over repetitive tasks, and I keep an eye on them so they keep working.',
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
    {
      quando: 'Sep 2025 – Dec 2027',
      papel: 'Systems Analysis and Development',
      texto: 'Technology degree, in progress.',
    },
    { quando: 'Dec 2024 – Jun 2025', papel: 'Production and Logistics Assistant', texto: '' },
  ],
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
