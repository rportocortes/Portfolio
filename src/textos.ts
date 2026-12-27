// Todo texto da página, nos dois idiomas. O inglês precisa ter as mesmas chaves do português.
type Passo = { nome: string; detalhe: string }
type Caminho = { nome: string; passos: Passo[] }
type Projeto = {
  nome: string
  resumo: string
  problema: string
  parte: string
  /** O que vem depois de problema e contribuição: tecnologias ou contexto. */
  extra: [string, string]
  link: string
  legenda: string
  caminhos: Caminho[]
}

const pt = {
  titulo: 'Rafael Porto | Desenvolvedor Back-End',
  descricao:
    'Rafael Porto, desenvolvedor Back-End em Anápolis. APIs, integrações entre sistemas e automações com IA.',
  menu: {
    nome: 'Principal',
    projetos: 'Projetos',
    experiencia: 'Experiência',
    contato: 'Contato',
  },
  inicio: {
    rotulo: 'Início',
    cargo: 'Desenvolvedor Back-End',
    resumo: 'Desenvolvo APIs, integro sistemas e automatizo processos com software e IA.',
    projetos: 'Ver projetos',
    curriculo: 'Baixar currículo',
  },
  projetos: {
    titulo: 'Projetos',
    problema: 'Problema',
    parte: 'Minha parte',
    itens: [
      {
        nome: 'AutoCare',
        resumo: '1º lugar no Startup Weekend Anápolis',
        problema:
          'Manutenção preventiva de veículos. A equipe foi a campo ouvir pessoas reais antes de decidir o que construir.',
        parte:
          'Participei da validação da ideia, do desenvolvimento do MVP e da apresentação final.',
        extra: ['Prazo', '72 horas, da ideia ao pitch'],
        link: 'Ver post no LinkedIn',
        legenda: 'O caminho da equipe nas 72 horas',
        caminhos: [
          {
            nome: '',
            passos: [
              { nome: 'Descoberta', detalhe: 'Definir o problema' },
              { nome: 'Validação', detalhe: 'Ouvir pessoas reais' },
              { nome: 'Solução', detalhe: 'Estruturar a ideia' },
              { nome: 'MVP', detalhe: 'Construir a primeira versão' },
              { nome: 'Pitch', detalhe: '1º lugar' },
            ],
          },
        ],
      },
      {
        nome: 'IvyAIDevelopment',
        resumo: 'Método de Ivy Gabriel para criar software com agentes de IA',
        problema:
          'Agentes escrevem código depressa, mas alguém precisa decidir o que pode entrar no produto e o que espera uma pessoa.',
        parte: 'Uso o método no dia a dia e ajudo a construir.',
        extra: ['Tecnologias', 'Claude Code, Node.js, GitHub'],
        link: 'Ver repositório do método',
        legenda: 'Escolha o arquivo alterado e veja quem autoriza',
        caminhos: [
          {
            nome: 'src/agenda/filtro.js',
            passos: [
              { nome: 'PR #10', detalhe: 'A Builder propõe a mudança' },
              { nome: 'CI', detalhe: 'Nenhuma área sensível' },
              { nome: 'Revisão', detalhe: 'Código e testes' },
              { nome: 'main', detalhe: 'A Lead integra' },
            ],
          },
          {
            nome: 'src/auth/login.js',
            passos: [
              { nome: 'PR #12', detalhe: 'A Builder propõe a mudança' },
              { nome: 'CI', detalhe: 'Toca autenticação' },
              { nome: 'Revisão', detalhe: 'Código, testes e segurança' },
              { nome: 'main', detalhe: 'Espera a pessoa escrever “aprovo #12”' },
            ],
          },
        ],
      },
      {
        nome: 'Gerenciador de Tarefas',
        resumo: 'Aplicação de terminal com dados salvos em arquivo',
        problema:
          'Criar, editar e excluir tarefas sem sair do terminal, e encontrar tudo no lugar ao abrir de novo.',
        parte: 'Projeto pessoal: escrevi os menus, as regras e a gravação dos dados.',
        extra: ['Tecnologias', 'JavaScript, Node.js'],
        link: 'Ver no GitHub',
        legenda: 'Escolha uma ação e siga a chamada no código',
        caminhos: [
          {
            nome: 'Criar',
            passos: [
              { nome: 'create.js', detalhe: 'Recusa nome repetido' },
              { nome: 'tasks.js', detalhe: 'Guarda no Map' },
              { nome: 'tasks.json', detalhe: 'Grava no arquivo' },
            ],
          },
          {
            nome: 'Mudar status',
            passos: [
              { nome: 'update.js', detalhe: 'Oferece os outros dois status' },
              { nome: 'tasks.js', detalhe: 'Troca a tarefa no Map' },
              { nome: 'tasks.json', detalhe: 'Grava no arquivo' },
            ],
          },
          {
            nome: 'Excluir',
            passos: [
              { nome: 'update.js', detalhe: 'Recebe o nome da tarefa' },
              { nome: 'tasks.js', detalhe: 'Remove do Map' },
              { nome: 'tasks.json', detalhe: 'Grava no arquivo' },
            ],
          },
        ],
      },
    ] as Projeto[],
  },
  sobre: {
    titulo: 'Sobre mim',
    frases: [
      'Trabalho na parte do sistema que ninguém vê: a regra do negócio, o banco de dados e a conversa entre um sistema e outro.',
      'Programo com agentes de IA todos os dias, com testes e revisão.',
    ],
    apoio:
      'Moro em Anápolis, Goiás. No Startup Weekend, aprendi que não basta achar que um problema existe: é preciso ouvir, testar, errar e ajustar.',
  },
  experiencia: {
    titulo: 'Experiência e formação',
    atual: {
      quando: 'Mar 2026 – hoje',
      papel: 'Assistente de Desenvolvimento de Software',
      feitos: [
        ['Produto SaaS', 'Desenvolvo funcionalidades, corrijo bugs e mantenho aplicações em uso.'],
        ['APIs e integrações', 'Construo APIs e faço sistemas diferentes trocarem dados.'],
        ['Automações e IA', 'Crio, testo e mantenho fluxos no n8n e soluções com IA.'],
      ],
    },
    curso: {
      quando: 'Set 2025 – dez 2027',
      papel: 'Análise e Desenvolvimento de Sistemas, em andamento',
    },
    certificados: [
      ['Startup Weekend Anápolis', '1º lugar com a equipe AutoCare'],
      ['Getting Started with Generative AI', 'Fundamentos de IA generativa'],
    ],
    rotuloCertificados: 'Certificados',
    antes: 'Antes',
    anterior: 'Auxiliar de Produção e Logística na Distral Sorvetes, dez 2024 – jun 2025',
  },
  tecnologias: {
    titulo: 'Tecnologias',
    principais: ['Linguagem', 'Servidor', 'Linguagem', 'Banco de dados'],
    grupos: ['Também uso', 'Bancos de dados', 'Inteligência artificial', 'Ferramentas', 'Práticas'],
    apis: 'APIs REST',
    agentes: 'Arquitetura de agentes',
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
  menu: { nome: 'Main', projetos: 'Projects', experiencia: 'Experience', contato: 'Contact' },
  inicio: {
    rotulo: 'Intro',
    cargo: 'Back-End Developer',
    resumo: 'I build APIs, integrate systems and automate processes with software and AI.',
    projetos: 'View projects',
    curriculo: 'Résumé (Portuguese)',
  },
  projetos: {
    titulo: 'Projects',
    problema: 'Problem',
    parte: 'My part',
    itens: [
      {
        nome: 'AutoCare',
        resumo: '1st place at Startup Weekend Anápolis',
        problema:
          'Preventive vehicle maintenance. The team went out to hear from real people before deciding what to build.',
        parte: 'I took part in validating the idea, building the MVP and giving the final pitch.',
        extra: ['Deadline', '72 hours, from idea to pitch'],
        link: 'See the LinkedIn post',
        legenda: 'The team’s path over the 72 hours',
        caminhos: [
          {
            nome: '',
            passos: [
              { nome: 'Discovery', detalhe: 'Define the problem' },
              { nome: 'Validation', detalhe: 'Hear from real people' },
              { nome: 'Solution', detalhe: 'Shape the idea' },
              { nome: 'MVP', detalhe: 'Build the first version' },
              { nome: 'Pitch', detalhe: '1st place' },
            ],
          },
        ],
      },
      {
        nome: 'IvyAIDevelopment',
        resumo: 'Ivy Gabriel’s method for building software with AI agents',
        problema:
          'Agents write code fast, but someone has to decide what can go into the product and what waits for a person.',
        parte: 'I use the method every day and help build it.',
        extra: ['Technologies', 'Claude Code, Node.js, GitHub'],
        link: 'See the method repository',
        legenda: 'Pick the changed file and see who approves it',
        caminhos: [
          {
            nome: 'src/agenda/filtro.js',
            passos: [
              { nome: 'PR #10', detalhe: 'The Builder proposes the change' },
              { nome: 'CI', detalhe: 'No sensitive area' },
              { nome: 'Review', detalhe: 'Code and tests' },
              { nome: 'main', detalhe: 'The Lead merges it' },
            ],
          },
          {
            nome: 'src/auth/login.js',
            passos: [
              { nome: 'PR #12', detalhe: 'The Builder proposes the change' },
              { nome: 'CI', detalhe: 'Touches authentication' },
              { nome: 'Review', detalhe: 'Code, tests and security' },
              { nome: 'main', detalhe: 'Waits for a person to write “aprovo #12”' },
            ],
          },
        ],
      },
      {
        nome: 'Task Manager',
        resumo: 'Terminal app with data saved to a file',
        problema:
          'Create, edit and delete tasks without leaving the terminal, and find everything in place next time.',
        parte: 'Personal project: I wrote the menus, the rules and the data storage.',
        extra: ['Technologies', 'JavaScript, Node.js'],
        link: 'See it on GitHub',
        legenda: 'Pick an action and follow the call through the code',
        caminhos: [
          {
            nome: 'Create',
            passos: [
              { nome: 'create.js', detalhe: 'Rejects a repeated name' },
              { nome: 'tasks.js', detalhe: 'Stores it in the Map' },
              { nome: 'tasks.json', detalhe: 'Writes to the file' },
            ],
          },
          {
            nome: 'Change status',
            passos: [
              { nome: 'update.js', detalhe: 'Offers the other two statuses' },
              { nome: 'tasks.js', detalhe: 'Replaces the task in the Map' },
              { nome: 'tasks.json', detalhe: 'Writes to the file' },
            ],
          },
          {
            nome: 'Delete',
            passos: [
              { nome: 'update.js', detalhe: 'Receives the task name' },
              { nome: 'tasks.js', detalhe: 'Removes it from the Map' },
              { nome: 'tasks.json', detalhe: 'Writes to the file' },
            ],
          },
        ],
      },
    ],
  },
  sobre: {
    titulo: 'About me',
    frases: [
      'I work on the part of the system nobody sees: the business rules, the database and the conversation between one system and another.',
      'I code with AI agents every day, with tests and review.',
    ],
    apoio:
      'I live in Anápolis, Brazil. At Startup Weekend I learned that believing a problem exists is not enough: you have to listen, test, fail and adjust.',
  },
  experiencia: {
    titulo: 'Experience and education',
    atual: {
      quando: 'Mar 2026 – present',
      papel: 'Software Development Assistant',
      feitos: [
        ['SaaS product', 'I build features, fix bugs and maintain applications in use.'],
        ['APIs and integrations', 'I build APIs and get different systems to exchange data.'],
        ['Automation and AI', 'I create, test and maintain n8n workflows and AI solutions.'],
      ],
    },
    curso: {
      quando: 'Sep 2025 – Dec 2027',
      papel: 'Systems Analysis and Development, in progress',
    },
    certificados: [
      ['Startup Weekend Anápolis', '1st place with the AutoCare team'],
      ['Getting Started with Generative AI', 'Generative AI fundamentals'],
    ],
    rotuloCertificados: 'Certificates',
    antes: 'Before',
    anterior: 'Production and Logistics Assistant at Distral Sorvetes, Dec 2024 – Jun 2025',
  },
  tecnologias: {
    titulo: 'Tech stack',
    principais: ['Language', 'Runtime', 'Language', 'Database'],
    grupos: ['I also use', 'Databases', 'Artificial intelligence', 'Tools', 'Practices'],
    apis: 'REST APIs',
    agentes: 'Agent architecture',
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
