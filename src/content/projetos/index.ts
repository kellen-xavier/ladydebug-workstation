import { pageHref } from "../site";

export type CaseAction = {
  label: string;
  href: string;
  external?: boolean;
};

export type CaseOverviewItem = {
  label: string;
  value: string;
};

export type CaseMetric = {
  value: string;
  label: string;
};

export type CaseFlowStep = {
  title: string;
  detail: string;
};

export type CaseDemo = {
  id: string;
  triggerLabel: string;
  summary: string;
  paragraphs: string[];
};

export type CasePanel = {
  summary: string;
  body: string;
  defaultOpen?: boolean;
  link?: CaseAction;
};

export type CaseChapter = {
  id: string;
  tocLabel: string;
  eyebrow: string;
  title: string;
  body: string;
  flow?: CaseFlowStep[];
  demo?: CaseDemo;
  panelsHeading?: string;
  panels?: CasePanel[];
  link?: CaseAction;
};

export type ProjectCaseDetail = {
  category: string;
  titleLead: string;
  titleEmphasis?: string;
  lead: string;
  artworkAlt: string;
  primaryAction: CaseAction;
  secondaryAction?: CaseAction;
  endPrimaryLabel?: string;
  overview: CaseOverviewItem[];
  metrics?: CaseMetric[];
  chapters: CaseChapter[];
  endMeta: string;
};

export const projectCaseDetails: Record<string, ProjectCaseDetail> = {
  workstation: {
    category: "Projeto pessoal · 2026",
    titleLead: "LadyDebug",
    titleEmphasis: "Workstation",
    lead: "Como organizei meus projetos, relatos de trabalho e evidências de testes em um portfólio que você pode explorar por assunto.",
    artworkAlt: "Computador retrô em pixel art com código na tela, um vaso e uma caneca rosa",
    primaryAction: {
      label: "Visitar site ↗",
      href: "https://kellen-xavier.github.io/ladydebug-workstation/",
      external: true,
    },
    secondaryAction: {
      label: "Ver no GitHub ↗",
      href: "https://github.com/kellen-xavier/ladydebug-workstation",
      external: true,
    },
    endPrimaryLabel: "↗ Visitar o site",
    overview: [
      { label: "Projeto", value: "Portfólio de engenharia de software e qualidade." },
      {
        label: "Minha atuação",
        value: "Desenvolvimento front-end, conteúdo e automação de testes.",
      },
      { label: "Entrega", value: "Site estático com publicação automatizada no GitHub Pages." },
      { label: "Tecnologias", value: "React 19, TypeScript, Bun, CSS e Playwright." },
    ],
    metrics: [
      { value: "11", label: "páginas registradas" },
      { value: "6", label: "relatos de trabalho" },
      { value: "10", label: "arquivos de testes E2E" },
      { value: "4", label: "larguras de tela testadas pela suíte" },
    ],
    chapters: [
      {
        id: "contexto",
        tocLabel: "Contexto",
        eyebrow: "01 / Contexto",
        title: "Como mostrar o trabalho por trás de cada entrega?",
        body: `Quem chega ao meu portfólio pode querer conhecer um projeto em poucos segundos ou investigar como testei uma integração. Para atender às duas buscas, separei os projetos dos relatos de trabalho.

Em [Projetos e Estudos](${pageHref.projetos}), você encontra os projetos para explorar. Em [Trabalhos](${pageHref.pratica}), pode ir direto às contribuições em web, mobile, backend e Unity.`,
      },
      {
        id: "arquitetura",
        tocLabel: "Arquitetura",
        eyebrow: "02 / Arquitetura",
        title: "Uma página nova começa no registro de rotas.",
        body: "Concentrei o endereço, o título, a descrição e o componente de cada página em `src/pages.ts`. O script de geração usa esse registro para criar as entradas HTML e os scripts de inicialização.\n\nOs relatos ficam em Markdown. Assim, posso revisar um texto e manter a mesma apresentação nas outras páginas que usam o componente de leitura.",
        flow: [
          { title: "Registro", detail: "pages.ts" },
          { title: "Geração", detail: "generate-pages.ts" },
          { title: "Página", detail: "HTML + React" },
        ],
        link: {
          label: "Consultar o registro de páginas ↗",
          href: "https://github.com/kellen-xavier/ladydebug-workstation/blob/main/src/pages.ts",
          external: true,
        },
      },
      {
        id: "navegacao",
        tocLabel: "Navegação",
        eyebrow: "03 / Decisão técnica",
        title: "Um link precisa abrir o relato certo.",
        body: "Um endereço com âncora pode levar até uma seção fechada. Para que o conteúdo fique visível, o hook `useHashReveal` identifica o destino, abre o elemento `details` e só então rola a página até ele.",
        demo: {
          id: "ancora",
          triggerLabel: "Testar o link direto para o relato ↓",
          summary: "Exemplo de relato · Navegação",
          paragraphs: [
            "O link abriu este painel e trouxe o conteúdo para a área de leitura. Feche o painel e teste o mesmo link novamente.",
            "Este exemplo reproduz o comportamento de abertura implementado no portfólio.",
          ],
        },
        link: {
          label: "Ver implementação no GitHub ↗",
          href: "https://github.com/kellen-xavier/ladydebug-workstation/blob/main/src/hooks/useHashReveal.ts",
          external: true,
        },
      },
      {
        id: "qualidade",
        tocLabel: "Qualidade",
        eyebrow: "04 / Qualidade",
        title: "O que verifico antes de publicar?",
        body: "A suíte separa os testes por fluxo. Para conferir se o site funciona em diferentes tamanhos de tela, os testes de navegador usam larguras de 320, 390, 768 e 1440 pixels.",
        panelsHeading: "Verificações do projeto",
        panels: [
          {
            summary: "Conteúdo e renderização",
            defaultOpen: true,
            body: "Os testes com Bun verificam conteúdo, renderização e navegação. A validação também inclui análise estática com Biome e checagem dos tipos com TypeScript.",
            link: {
              label: "Explorar testes ↗",
              href: "https://github.com/kellen-xavier/ladydebug-workstation/tree/main/tests",
              external: true,
            },
          },
          {
            summary: "Jornadas no navegador",
            body: "Os cenários Playwright incluem abrir relatórios, navegar por âncoras, baixar arquivos e copiar informações para a área de transferência. O comando `bun run test:browser:production` usa a versão estática gerada para publicação.",
            link: {
              label: "Consultar cenários E2E ↗",
              href: "https://github.com/kellen-xavier/ladydebug-workstation/tree/main/e2e",
              external: true,
            },
          },
          {
            summary: "Integração contínua",
            body: "Em pull requests para a branch principal, o GitHub Actions executa lint, checagem de tipos, testes Bun e testes de navegador. O histórico de cada execução permite verificar o resultado real.",
            link: {
              label: "Consultar execuções ↗",
              href: "https://github.com/kellen-xavier/ladydebug-workstation/actions",
              external: true,
            },
          },
        ],
      },
      {
        id: "entrega",
        tocLabel: "Entrega",
        eyebrow: "05 / Entrega",
        title: "Do código ao GitHub Pages.",
        body: "Depois de uma alteração na branch principal, o fluxo repete as verificações e publica o conteúdo validado de `dist/`. Assim, a versão que chega ao site passou pelos testes de navegador sobre o próprio build.",
        link: {
          label: "Ver fluxo de publicação ↗",
          href: "https://github.com/kellen-xavier/ladydebug-workstation/blob/main/.github/workflows/pages.yml",
          external: true,
        },
      },
    ],
    endMeta: "Desenvolvimento front-end e automação de testes · 2026",
  },
  "bot-planner": {
    category: "Comunicação assíncrona · 2026",
    titleLead: "LadyDebug",
    titleEmphasis: "Bot Planner",
    lead: "Um bot para Discord que registra notas, tarefas, links e pull requests ao longo do dia e gera um relatório consolidado ao final do expediente.",
    artworkAlt: "Ilustração do robô LadyDebug Bot Planner",
    primaryAction: {
      label: "Ver no GitHub ↗",
      href: "https://github.com/kellen-xavier/ladydebug-bot-planner",
      external: true,
    },
    endPrimaryLabel: "↗ Ver repositório no GitHub",
    overview: [
      { label: "Projeto", value: "Assistente de comunicação assíncrona e resumo diário." },
      { label: "Minha atuação", value: "Arquitetura, implementação em Python e testes." },
      { label: "Entrega", value: "Bot para Discord com persistência em SQLite e relatórios." },
      { label: "Tecnologias", value: "Python, SQLite, pytest e Ports & Adapters." },
    ],
    chapters: [
      {
        id: "contexto",
        tocLabel: "Contexto",
        eyebrow: "01 / Contexto",
        title: "Como registrar o trabalho sem quebrar o foco?",
        body: "Em rotinas assíncronas, notas rápidas, links de documentação e pull requests ficam espalhados entre abas e mensagens. O projeto nasceu para centralizar esses registros curtos durante o dia e gerar um resumo estruturado no fim do expediente.",
      },
      {
        id: "arquitetura",
        tocLabel: "Arquitetura",
        eyebrow: "02 / Arquitetura",
        title: "Núcleo desacoplado com Ports & Adapters.",
        body: "Separei as regras de registro e geração de relatório dos adaptadores de mensagem e banco de dados. Assim, o fluxo principal não depende diretamente da API do Discord e permite evoluir o mesmo domínio para outras plataformas, como o Slack.",
        flow: [
          { title: "Entrada", detail: "Comandos no Discord" },
          { title: "Domínio", detail: "Serviços e portas" },
          { title: "Persistência", detail: "SQLite + relatório" },
        ],
      },
      {
        id: "qualidade",
        tocLabel: "Qualidade",
        eyebrow: "03 / Qualidade",
        title: "Testes automatizados sobre regras e persistência.",
        body: "A suíte em `pytest` valida o ciclo completo de registro de notas, tarefas, links e formatação do relatório diário sem depender de chamadas externas ao Discord.",
        link: {
          label: "Explorar código no GitHub ↗",
          href: "https://github.com/kellen-xavier/ladydebug-bot-planner",
          external: true,
        },
      },
    ],
    endMeta: "Engenharia de software em Python e testes · 2026",
  },
  "qa-readme": {
    category: "Quality Engineering · 2023",
    titleLead: "QA",
    titleEmphasis: "Readme",
    lead: "Um guia compartilhado para escrever casos de teste, registrar defeitos e organizar evidências, com exemplos práticos de BDD e consultas SQL.",
    artworkAlt: "Ilustração do caderno técnico QA Readme",
    primaryAction: {
      label: "Ver no GitHub ↗",
      href: "https://github.com/kellen-xavier/qa-readme",
      external: true,
    },
    endPrimaryLabel: "↗ Consultar guia no GitHub",
    overview: [
      { label: "Projeto", value: "Guia aberto de referência para engenharia de qualidade." },
      { label: "Minha atuação", value: "Curadoria técnica, escrita e exemplos práticos." },
      { label: "Entrega", value: "Modelos de casos de teste, relatos de bugs, BDD e SQL." },
      { label: "Ferramentas", value: "Markdown, BDD, Gherkin e SQL." },
    ],
    chapters: [
      {
        id: "contexto",
        tocLabel: "Contexto",
        eyebrow: "01 / Contexto",
        title: "Referências práticas consultáveis no dia a dia.",
        body: "O repositório reúne padrões reutilizáveis que aceleram o onboarding e mantêm consistência na escrita de cenários, na coleta de evidências e na investigação de defeitos em bancos de dados.",
      },
      {
        id: "estrutura",
        tocLabel: "Estrutura",
        eyebrow: "02 / Estrutura",
        title: "Documentação organizada por tarefa de QA.",
        body: "Cada tópico apresenta um modelo enxuto acompanhado de exemplo concreto: estrutura de casos de teste, critérios de reprodução em relatos de defeito, cenários comportamentais em BDD e consultas SQL para validação de estado.",
        link: {
          label: "Abrir documentação no GitHub ↗",
          href: "https://github.com/kellen-xavier/qa-readme",
          external: true,
        },
      },
    ],
    endMeta: "Quality Engineering e documentação técnica · 2023",
  },
  "wiki-projects": {
    category: "Study in progress · 2026",
    titleLead: "Wiki",
    titleEmphasis: "Projects",
    lead: "Estudo sobre como organizar regras de negócio e documentação em uma wiki com Markdown e apoio de inteligência artificial.",
    artworkAlt: "Ilustração de livros e documentação da Wiki Projects",
    primaryAction: {
      label: "Ver no GitHub ↗",
      href: "https://github.com/kellen-xavier/ladydebug-wiki-projects",
      external: true,
    },
    endPrimaryLabel: "↗ Acompanhar estudo no GitHub",
    overview: [
      { label: "Projeto", value: "Estudo de documentação viva e regras de negócio." },
      { label: "Minha atuação", value: "Pesquisa, modelagem da wiki e fluxos com IA." },
      { label: "Entrega", value: "Estrutura incremental de páginas Markdown e convenções." },
      { label: "Ferramentas", value: "Wiki, Markdown e agentes de IA." },
    ],
    chapters: [
      {
        id: "contexto",
        tocLabel: "Contexto",
        eyebrow: "01 / Contexto",
        title: "Manter regras de negócio vivas junto ao produto.",
        body: "A documentação de negócio costuma perder sincronia quando fica desconectada do ciclo de desenvolvimento. Este estudo investiga formatos de wiki simples de versionar e fáceis de consultar tanto por pessoas quanto por agentes de código.",
      },
      {
        id: "abordagem",
        tocLabel: "Abordagem",
        eyebrow: "02 / Abordagem",
        title: "Fluxo incremental com Markdown e revisão assistida.",
        body: "Estruturei páginas por contexto de domínio, decisões e restrições para testar como agentes de IA podem ajudar a manter referências cruzadas sem substituir a revisão humana.",
        link: {
          label: "Ver repositório de estudo ↗",
          href: "https://github.com/kellen-xavier/ladydebug-wiki-projects",
          external: true,
        },
      },
    ],
    endMeta: "Pesquisa em documentação técnica e IA · 2026",
  },
  "my-skills": {
    category: "Developer tooling · 2026",
    titleLead: "My",
    titleEmphasis: "Skills",
    lead: "Repositório central de skills compartilhadas para agentes de código, padronizando rotinas entre diferentes ferramentas de desenvolvimento.",
    artworkAlt: "Ilustração de terminal para o repositório My Skills",
    primaryAction: {
      label: "Ver no GitHub ↗",
      href: "https://github.com/kellen-xavier/my-skills",
      external: true,
    },
    endPrimaryLabel: "↗ Ver skills no GitHub",
    overview: [
      { label: "Projeto", value: "Catálogo centralizado de instruções para agentes." },
      { label: "Minha atuação", value: "Curadoria, versionamento e distribuição via CLI." },
      { label: "Entrega", value: "Skills modulares em Markdown reutilizáveis entre projetos." },
      { label: "Ferramentas", value: "CLI, Markdown e agentes de código." },
    ],
    chapters: [
      {
        id: "contexto",
        tocLabel: "Contexto",
        eyebrow: "01 / Contexto",
        title: "Evitar repetir instruções entre ferramentas.",
        body: "Ao alternar entre editores e agentes no terminal, rotinas recorrentes de revisão, testes e documentação acabavam duplicadas. Centralizar essas instruções em um único repositório garante consistência e histórico de evolução.",
      },
      {
        id: "organizacao",
        tocLabel: "Organização",
        eyebrow: "02 / Organização",
        title: "Skills modulares versionadas e sincronizáveis.",
        body: "Cada skill isola um objetivo claro, critérios de ativação e passos objetivos em Markdown, facilitando o reaproveitamento via CLI em qualquer ambiente de engenharia.",
        link: {
          label: "Explorar repositório no GitHub ↗",
          href: "https://github.com/kellen-xavier/my-skills",
          external: true,
        },
      },
    ],
    endMeta: "Developer tooling e automação de fluxo · 2026",
  },
};
