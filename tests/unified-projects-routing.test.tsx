import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { CareerPage } from "../src/components/career/CareerPage";
import { buildWorkCaseStudy } from "../src/components/case-study/caseStudyModel";
import type { CaseStudyCopy } from "../src/components/case-study/caseStudyTypes";
import { FocusArea } from "../src/components/home/FocusArea";
import type { Project } from "../src/components/projects/ProjectCard";
import { ProjectsAndStudiesPage } from "../src/components/projects/ProjectsAndStudiesPage";
import { buildUnifiedStudies } from "../src/components/projects/portfolioStudies";
import type { WebsiteShowcaseCopy } from "../src/components/website-showcase";
import { parseWorkflow } from "../src/components/workflow/Workflow";
import { WorkflowPage } from "../src/components/workflow/WorkflowPage";
import type { WorkCase } from "../src/content/trabalhos";
import { pages } from "../src/pages";

const caseCopy: CaseStudyCopy = {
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
  defaultWorkCategory: "Engenharia & Qualidade",
  defaultWorkRole: "Desenvolvimento e QA",
  defaultVisitSiteLabel: "↗ Visitar site",
  defaultContextChapterLabel: "Contexto",
  defaultApproachChapterLabel: "Abordagem",
  defaultGithubLabel: "GitHub ↗",
};

const websiteCopy: WebsiteShowcaseCopy = {
  backToProjectsLabel: "← Voltar aos projetos",
  backToWorkLabel: "← Voltar aos trabalhos",
  summaryLabel: "Visão geral",
  downAriaLabel: "Ler a visão geral",
  processLabel: "Processo",
  processHeading: "Da estrutura à entrega.",
  rolesHeading: "Minha atuação",
  timelineHeading: "Linha do tempo",
  nextProjectLabel: "Próximo projeto",
  nextWorkLabel: "Próximo trabalho",
  themeLightLabel: "Ativar tema claro",
  themeDarkLabel: "Ativar tema escuro",
  galleryAriaLabel: "Galeria de telas",
  galleryPrevLabel: "Anterior",
  galleryNextLabel: "Próxima",
  galleryZoomLabel: "Zoom",
  galleryCloseLabel: "Fechar galeria",
  zoomPrefix: "Ampliar —",
};

const fixtureProject: Project = {
  id: "demo-project",
  title: "Demo Project",
  type: "software",
  color: "rose",
  icon: "LD",
  badge: "TS",
  file: "demo.ts",
  summary: "Resumo do projeto técnico.",
  description: "Projeto técnico de teste.",
  tags: ["TypeScript"],
  preview: ["export const ok = true;"],
  context: "Contexto.",
  approach: "Abordagem.",
  url: "https://github.com/kellen-xavier/demo",
  featured: true,
};

const fixtureWorkCase: WorkCase = {
  id: "web",
  stack: "Vue · Playwright",
  period: "2026",
  summary: "Correção de corrida de sessão.",
  content: "# Área de clientes\n\n## Contexto\n\nDescrição do caso.",
};

const fixtureWebsiteWork: WorkCase = {
  id: "site-web",
  stack: "React · Decap CMS",
  period: "2026",
  summary: "Site institucional com CMS.",
  content: "# Site de serviços\n\n## Contexto\n\nDescrição.",
  rawSource: `---
template: website
category: Website · 2026
titleLead: Site
titleEmphasis: Serviços
lead: Website institucional.
endMeta: Website · 2026
---

## Visão geral

- Projeto: Site institucional

## 01 / Contexto {#contexto}

### Abertura

Descrição do site.
`,
};

describe("pages registry without pratica.html", () => {
  it("não registra mais a página pratica.html e mantém projetos-e-estudos.html como catálogo único", () => {
    // Arrange & Act
    const slugs = pages.map((page) => page.slug);
    const paths = pages.map((page) => page.path);

    // Assert
    expect(slugs).not.toContain("pratica");
    expect(paths).not.toContain("/pratica.html");
    expect(slugs).toContain("projetos-e-estudos");
  });
});

describe("buildUnifiedStudies", () => {
  it("unifica projetos e casos de trabalho sob backHref #projetos suportando template website e case-study", () => {
    // Arrange & Act
    const studies = buildUnifiedStudies({
      projects: [fixtureProject],
      projectEntries: new Map(),
      workCases: [fixtureWorkCase, fixtureWebsiteWork],
      caseCopy,
      websiteCopy,
    });

    // Assert
    expect(studies.map((study) => study.id)).toEqual(["demo-project", "web", "site-web"]);
    expect(studies.every((study) => study.backHref === "#projetos")).toBe(true);
    expect(studies[1]?.template).toBeUndefined();
    expect(studies[2]?.template).toBe("website");
    expect(studies[1]?.next?.href).toBe("#site-web");
    expect(studies[2]?.next?.href).toBe("#demo-project");
  });
});

describe("buildWorkCaseStudy", () => {
  it("retorna ao catálogo unificado #projetos ao encerrar um relato de trabalho", () => {
    // Arrange & Act
    const study = buildWorkCaseStudy(fixtureWorkCase, { copy: caseCopy });

    // Assert
    expect(study.backHref).toBe("#projetos");
    expect(study.backLabel).toBe("← Voltar aos projetos");
  });
});

describe("parseWorkflow", () => {
  it("aponta links de casos práticos para páginas internas em projetos-e-estudos.html", () => {
    // Arrange
    const source = `---
title: Workflow
---

## Verificar
- subtitulo: Validar API
- descricao: Garantir contratos.
- caso: backend
- link: Ver estudo de caso
`;

    // Act
    const parsed = parseWorkflow(source, "");

    // Assert
    expect(parsed.steps[0]?.link).toEqual({
      href: "./projetos-e-estudos.html#backend",
      label: "Ver estudo de caso",
    });
  });
});

describe("redirecionamento para projetos-e-estudos.html e páginas internas", () => {
  it.each([
    ["FocusArea", () => renderToStaticMarkup(<FocusArea />), "./projetos-e-estudos.html"],
    ["WorkflowPage", () => renderToStaticMarkup(<WorkflowPage />), "./projetos-e-estudos.html"],
    ["CareerPage", () => renderToStaticMarkup(<CareerPage />), "./projetos-e-estudos.html"],
  ])(
    "remove links para pratica.html em %s e redireciona para %s",
    (_name, render, expectedHref) => {
      // Arrange & Act
      const html = render();

      // Assert
      expect(html).not.toContain("pratica.html");
      expect(html).toContain(`href="${expectedHref}"`);
    },
  );

  it("renderiza todos os casos de trabalho como páginas internas em ProjectsAndStudiesPage com links #id", () => {
    // Arrange & Act
    const html = renderToStaticMarkup(<ProjectsAndStudiesPage />);

    // Assert
    expect(html).not.toContain("pratica.html");
    for (const id of [
      "workstation",
      "bot-planner",
      "web",
      "backend",
      "mobile",
      "site-web",
      "menu-salgados",
      "cadastro",
      "unity",
    ]) {
      expect(html).toContain(`href="#${id}"`);
      expect(html).toContain(`id="${id}"`);
    }
  });
});
