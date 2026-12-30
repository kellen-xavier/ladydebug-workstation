import { describe, expect, it } from "bun:test";
import { existsSync } from "node:fs";
import {
  buildProjectCaseStudy,
  buildWorkCaseStudy,
  type PortfolioStudy,
  resolveStudyHash,
} from "../src/components/case-study/caseStudyModel";
import type { CaseStudyCopy } from "../src/components/case-study/caseStudyTypes";
import {
  parseCaseStudyCopy,
  parseProjectCaseMarkdown,
} from "../src/components/case-study/parseProjectCase";
import type { Project } from "../src/components/projects/ProjectCard";
import { loadProjectCaseEntries } from "../src/components/projects/projectCaseRegistry";
import { buildWebsiteShowcase, WEBSITE_SHOWCASE_COPY } from "../src/components/website-showcase";
import type { WorkCase } from "../src/content/trabalhos";

const fixtureCopy: CaseStudyCopy = {
  backToProjectsLabel: "← Voltar aos projetos",
  backToWorkLabel: "← Voltar aos trabalhos",
  overviewHeading: "Visão geral",
  tocAriaLabel: "Índice",
  tocHeading: "Neste estudo",
  nextProjectLabel: "Próximo projeto",
  nextWorkLabel: "Próximo trabalho",
  defaultProjectLabel: "Projeto",
  defaultRoleLabel: "Minha atuação",
  defaultDeliveryLabel: "Entrega",
  defaultTechLabel: "Tecnologias",
  defaultContextChapterLabel: "Contexto",
  defaultApproachChapterLabel: "Abordagem",
  defaultWorkCategory: "Estudo de caso",
  defaultWorkRole: "Engenharia de software e qualidade",
  defaultGithubLabel: "Ver no GitHub ↗",
  defaultVisitSiteLabel: "Visitar site ↗",
};

const fixtureProject: Project = {
  id: "demo-project",
  title: "Demo Project",
  type: "software",
  color: "plum",
  art: "workstation",
  year: "2026",
  featured: true,
  file: "index.html",
  preview: ["demo"],
  icon: "~/",
  badge: "PROJETO",
  summary: "Resumo curto do projeto.",
  description: "Descrição do projeto.",
  context: "Contexto inicial.",
  approach: "Abordagem técnica.",
  tags: ["TypeScript", "Bun"],
  url: "https://github.com/kellen-xavier/demo-project",
};

describe("parseCaseStudyCopy", () => {
  it("extrai todos os rótulos compartilhados do frontmatter Markdown", () => {
    // Arrange
    const source = `---
backToProjectsLabel: ← Projetos
backToWorkLabel: ← Trabalhos
overviewHeading: Resumo
tocAriaLabel: Sumário
tocHeading: Capítulos
nextProjectLabel: Próximo
nextWorkLabel: Próximo caso
defaultProjectLabel: Projeto
defaultRoleLabel: Papel
defaultDeliveryLabel: Entrega
defaultTechLabel: Stack
defaultContextChapterLabel: Contexto
defaultApproachChapterLabel: Abordagem
defaultWorkCategory: Caso
defaultWorkRole: QA
defaultGithubLabel: GitHub ↗
defaultVisitSiteLabel: Site ↗
---
`;

    // Act
    const result = parseCaseStudyCopy(source);

    // Assert
    expect(result).toEqual({
      backToProjectsLabel: "← Projetos",
      backToWorkLabel: "← Trabalhos",
      overviewHeading: "Resumo",
      tocAriaLabel: "Sumário",
      tocHeading: "Capítulos",
      nextProjectLabel: "Próximo",
      nextWorkLabel: "Próximo caso",
      defaultProjectLabel: "Projeto",
      defaultRoleLabel: "Papel",
      defaultDeliveryLabel: "Entrega",
      defaultTechLabel: "Stack",
      defaultContextChapterLabel: "Contexto",
      defaultApproachChapterLabel: "Abordagem",
      defaultWorkCategory: "Caso",
      defaultWorkRole: "QA",
      defaultGithubLabel: "GitHub ↗",
      defaultVisitSiteLabel: "Site ↗",
    });
  });

  it("lança erro quando falta um rótulo obrigatório no arquivo de configuração", () => {
    // Arrange
    const incompleteSource = "---\nbackToProjectsLabel: ← Projetos\n---\n";

    // Act & Assert
    expect(() => parseCaseStudyCopy(incompleteSource)).toThrow(/Missing case study copy key/);
  });
});

describe("parseProjectCaseMarkdown", () => {
  it("interpreta abertura, visão geral, indicadores e capítulos completos a partir de Markdown", () => {
    // Arrange
    const markdown = `---
category: Projeto pessoal · 2026
titleLead: LadyDebug
titleEmphasis: Workstation
lead: Resumo principal do estudo.
artworkAlt: Computador retrô
primaryLabel: Visitar site ↗
primaryHref: https://example.com/site
secondaryLabel: Ver no GitHub ↗
secondaryHref: https://github.com/kellen-xavier/demo
endPrimaryLabel: ↗ Abrir site
endMeta: Engenharia e QA · 2026
---

## Visão geral

- Projeto: Portfólio técnico.
- Minha atuação: Front-end e testes.
- Entrega: Site estático.
- Tecnologias: React, TypeScript.

## Indicadores

- 11: páginas registradas
- 4: larguras testadas

## 01 / Arquitetura {#arquitetura}

### Como uma página nasce.

Descrição em **Markdown**.

#### Fluxo
- Registro: pages.ts
- Geração: generate-pages.ts

[Ver código ↗](https://github.com/kellen-xavier/demo/blob/main/src/pages.ts)

## 02 / Decisão técnica {#navegacao | Navegação}

### Abrir painel fechado.

Texto explicativo sobre \`useHashReveal\`.

#### Demo {#ancora}
- gatilho: Testar link ↓
- titulo: Painel de exemplo

Primeiro parágrafo do demo.

Segundo parágrafo do demo.

## 03 / Qualidade {#qualidade}

### Verificações automáticas.

Resumo da suíte.

#### Painéis: Verificações do projeto

##### Testes unitários [open]
Validação com Bun.

[Explorar testes ↗](https://github.com/kellen-xavier/demo/tree/main/tests)

##### Testes E2E
Validação no Playwright.
`;

    // Act
    const detail = parseProjectCaseMarkdown(markdown, "workstation");

    // Assert
    expect(detail.category).toBe("Projeto pessoal · 2026");
    expect(detail.titleLead).toBe("LadyDebug");
    expect(detail.titleEmphasis).toBe("Workstation");
    expect(detail.primaryAction).toEqual({
      label: "Visitar site ↗",
      href: "https://example.com/site",
      external: true,
    });
    expect(detail.secondaryAction).toEqual({
      label: "Ver no GitHub ↗",
      href: "https://github.com/kellen-xavier/demo",
      external: true,
    });
    expect(detail.endPrimaryLabel).toBe("↗ Abrir site");
    expect(detail.overview).toHaveLength(4);
    expect(detail.overview[0]).toEqual({ label: "Projeto", value: "Portfólio técnico." });
    expect(detail.metrics).toEqual([
      { value: "11", label: "páginas registradas" },
      { value: "4", label: "larguras testadas" },
    ]);
    expect(detail.chapters).toHaveLength(3);
    expect(detail.chapters[0]).toMatchObject({
      id: "arquitetura",
      tocLabel: "Arquitetura",
      eyebrow: "01 / Arquitetura",
      title: "Como uma página nasce.",
      flow: [
        { title: "Registro", detail: "pages.ts" },
        { title: "Geração", detail: "generate-pages.ts" },
      ],
      link: {
        label: "Ver código ↗",
        href: "https://github.com/kellen-xavier/demo/blob/main/src/pages.ts",
        external: true,
      },
    });
    expect(detail.chapters[1]).toMatchObject({
      id: "navegacao",
      tocLabel: "Navegação",
      eyebrow: "02 / Decisão técnica",
      demo: {
        id: "ancora",
        triggerLabel: "Testar link ↓",
        summary: "Painel de exemplo",
        paragraphs: ["Primeiro parágrafo do demo.", "Segundo parágrafo do demo."],
      },
    });
    expect(detail.chapters[2]).toMatchObject({
      id: "qualidade",
      panelsHeading: "Verificações do projeto",
      panels: [
        {
          summary: "Testes unitários",
          defaultOpen: true,
          body: "Validação com Bun.",
          link: {
            label: "Explorar testes ↗",
            href: "https://github.com/kellen-xavier/demo/tree/main/tests",
            external: true,
          },
        },
        {
          summary: "Testes E2E",
          defaultOpen: false,
          body: "Validação no Playwright.",
        },
      ],
    });
  });

  it("omite indicadores quando a seção não existe no Markdown", () => {
    // Arrange
    const markdown = `---
category: Estudo · 2026
titleLead: Wiki
titleEmphasis: Projects
lead: Resumo.
artworkAlt: Ilustração
primaryLabel: GitHub ↗
primaryHref: https://github.com/kellen-xavier/wiki
endMeta: Estudo · 2026
---

## Visão geral

- Projeto: Wiki técnica.

## 01 / Contexto {#contexto}

### Objetivo

Corpo do capítulo.
`;

    // Act
    const detail = parseProjectCaseMarkdown(markdown, "wiki");

    // Assert
    expect(detail.metrics).toBeUndefined();
    expect(detail.secondaryAction).toBeUndefined();
    expect(detail.chapters).toHaveLength(1);
  });

  it("lança erro quando metadados obrigatórios do frontmatter estão ausentes", () => {
    // Arrange
    const invalidMarkdown = "# Sem frontmatter\n\nTexto solto.";

    // Act & Assert
    expect(() => parseProjectCaseMarkdown(invalidMarkdown, "broken")).toThrow(
      /Missing project case metadata: broken/,
    );
  });
});

describe("loadProjectCaseEntries", () => {
  it("carrega os cinco estudos de projeto exclusivamente de arquivos Markdown sem src/content/projetos/index.ts", () => {
    // Arrange
    const legacyIndexPath = new URL("../src/content/projetos/index.ts", import.meta.url).pathname;

    // Act
    const entries = loadProjectCaseEntries();

    // Assert
    expect(existsSync(legacyIndexPath)).toBe(false);
    expect([...entries.keys()]).toEqual([
      "workstation",
      "bot-planner",
      "qa-readme",
      "wiki-projects",
      "my-skills",
    ]);
    expect(entries.get("workstation")?.kind).toBe("website");

    const botPlanner = entries.get("bot-planner");
    expect(botPlanner?.kind).toBe("case-study");
    if (botPlanner?.kind === "case-study") {
      expect(botPlanner.detail.overview).toHaveLength(4);
      expect(botPlanner.detail.chapters).toHaveLength(3);
    }
  });
});

describe("buildProjectCaseStudy", () => {
  it("combina metadados do projeto com o detalhe em Markdown e gera destino do próximo projeto", () => {
    // Arrange
    const entry = loadProjectCaseEntries().get("bot-planner");
    const detail = entry?.kind === "case-study" ? entry.detail : undefined;
    const nextProject: Project = { ...fixtureProject, id: "next-proj", title: "Next Proj" };

    // Act
    const study = buildProjectCaseStudy(fixtureProject, {
      detail,
      nextProject,
      copy: fixtureCopy,
    });

    // Assert
    expect(study.id).toBe("demo-project");
    expect(study.chapters[0]?.sectionId).toBe("demo-project-contexto");
    expect(study.chapters[0]?.numberLabel).toBe("01");
    expect(study.next).toEqual({
      eyebrow: "Próximo projeto",
      title: "Next Proj",
      description: "Descrição do projeto.",
      href: "#next-proj",
    });
  });

  it("omite a faixa de próximo projeto quando não existe outro projeto válido", () => {
    // Arrange & Act
    const study = buildProjectCaseStudy(fixtureProject, {
      nextProject: fixtureProject,
      copy: fixtureCopy,
    });

    // Assert
    expect(study.next).toBeUndefined();
    expect(study.chapters).toHaveLength(2);
  });
});

describe("buildWorkCaseStudy", () => {
  it.each([
    ["Sobre este relato", true],
    ["Origem e referências do relatório", true],
    ["References", true],
    ["Problema e decisões técnicas", false],
  ])(
    "classifica a seção '%s' como disclosure de proveniência=%s",
    (heading, expectedProvenance) => {
      // Arrange
      const work: WorkCase = {
        id: "sample",
        stack: "TypeScript",
        period: "2026",
        summary: "Resumo do caso.",
        content: `# Caso de exemplo\n\nIntrodução.\n\n## ${heading}\n\nDetalhes da seção.`,
      };

      // Act
      const study = buildWorkCaseStudy(work, { copy: fixtureCopy });
      const chapter = study.chapters[1];

      // Assert
      expect(Boolean(chapter?.provenanceSummary)).toBe(expectedProvenance);
    },
  );
});

describe("resolveStudyHash", () => {
  const workstationEntry = loadProjectCaseEntries().get("workstation");
  const botEntry = loadProjectCaseEntries().get("bot-planner");
  const studies: PortfolioStudy[] = [
    ...(workstationEntry?.kind === "website"
      ? [
          buildWebsiteShowcase(workstationEntry.document, {
            backHref: "#projetos",
            copy: WEBSITE_SHOWCASE_COPY,
          }),
        ]
      : []),
    buildProjectCaseStudy(
      { ...fixtureProject, id: "bot-planner" },
      { detail: botEntry?.kind === "case-study" ? botEntry.detail : undefined, copy: fixtureCopy },
    ),
  ];

  it.each([
    ["", { studyId: null, targetId: null }],
    ["#projetos", { studyId: null, targetId: null }],
    ["#workstation", { studyId: "workstation", targetId: null }],
    ["#workstation-resumo", { studyId: "workstation", targetId: "workstation-resumo" }],
    ["#workstation-projetos", { studyId: "workstation", targetId: "workstation-projetos" }],
    ["#project/bot-planner", { studyId: "bot-planner", targetId: null }],
    ["#bot-planner-arquitetura", { studyId: "bot-planner", targetId: "bot-planner-arquitetura" }],
    ["#desconhecido", { studyId: null, targetId: null }],
  ])("resolve o hash '%s' para o estudo e âncora esperados", (hash, expected) => {
    // Arrange & Act
    const resolved = resolveStudyHash(hash, studies, ["project/"]);

    // Assert
    expect(resolved).toEqual(expected);
  });
});
