import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildWebsiteShowcase,
  classifyShowcaseSection,
  parseBreakSection,
  parseLiveAction,
  parseRequiredMetadata,
  parseWebsiteDocument,
  type WebsiteDocument,
  type WebsiteShowcaseCopy,
  WebsiteShowcaseView,
} from "../src/components/website-showcase";
import workstationSource from "../src/content/projetos/workstation.md" with { type: "text" };
import menuSalgadosSource from "../src/content/trabalhos/menu-salgados-da-jacque.md" with {
  type: "text",
};
import siteWebSource from "../src/content/trabalhos/site-web-elementar-projetos.md" with {
  type: "text",
};

const fixtureCopy: WebsiteShowcaseCopy = {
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

const baseDocument: WebsiteDocument = {
  id: "site-demo",
  category: "Website · 2026",
  titleLead: "Site",
  lead: "Descrição curta.",
  summary: [],
  leadParagraphs: [],
  chapters: [],
  roles: [],
  timeline: [],
  endMeta: "Entrega · 2026",
  galleryShots: [],
};

const minimalFrontmatter = `---
template: website
category: Website · 2026
titleLead: Site
titleEmphasis: Institucional
lead: Descrição principal do website.
endMeta: Desenvolvimento front-end · 2026
---`;

describe("parseRequiredMetadata", () => {
  it("retorna os metadados obrigatórios tipados quando todos os campos estão presentes", () => {
    // Arrange
    const meta = {
      category: "Portfólio pessoal · 2026",
      titleLead: "LadyDebug",
      lead: "Um espaço para explorar projetos.",
      endMeta: "Front-end e QA · 2026",
    };

    // Act
    const result = parseRequiredMetadata(meta, "workstation");

    // Assert
    expect(result).toEqual(meta);
  });

  it.each(["category", "titleLead", "lead", "endMeta"] as const)(
    "lança erro indicando o campo obrigatório ausente (%s)",
    (missingField) => {
      // Arrange
      const meta: Record<string, string> = {
        category: "Site · 2026",
        titleLead: "Projeto",
        lead: "Descrição curta.",
        endMeta: "Entrega · 2026",
      };
      delete meta[missingField];

      // Act & Assert
      expect(() => parseRequiredMetadata(meta, "meu-site")).toThrow(
        `Missing website showcase metadata: meu-site (${missingField})`,
      );
    },
  );
});

describe("parseLiveAction", () => {
  it("retorna undefined quando liveUrl e liveLabel não foram informados", () => {
    // Arrange
    const meta = {};

    // Act
    const action = parseLiveAction(meta);

    // Assert
    expect(action).toBeUndefined();
  });

  it.each([
    [
      { liveUrl: "https://elementarprojetos.com.br", liveLabel: "↗ Visitar o site" },
      { label: "↗ Visitar o site", href: "https://elementarprojetos.com.br", external: true },
    ],
    [
      { liveUrl: "<https://kellen-xavier.github.io/>", liveLabel: "↗ Abrir" },
      { label: "↗ Abrir", href: "https://kellen-xavier.github.io/", external: true },
    ],
    [
      { liveUrl: "./demo.html", liveLabel: "Ver demo" },
      { label: "Ver demo", href: "./demo.html", external: false },
    ],
  ])(
    "monta ação de acesso ao site detectando links externos e autolinks (%#)",
    (meta, expected) => {
      // Arrange & Act
      const action = parseLiveAction(meta);

      // Assert
      expect(action).toEqual(expected);
    },
  );

  it.each([
    [{ liveUrl: "https://example.com" }, "liveLabel"],
    [{ liveLabel: "↗ Visitar" }, "liveUrl"],
  ])("lança erro quando apenas metade da ação ao vivo é informada (%#)", (meta, missingField) => {
    // Arrange & Act & Assert
    expect(() => parseLiveAction(meta)).toThrow(missingField);
  });
});

describe("classifyShowcaseSection", () => {
  it.each([
    ["Capa", "cover"],
    ["Visão geral", "summary"],
    ["Visao geral", "summary"],
    ["Escopo", "scope"],
    ["Indicadores", "scope"],
    ["Demonstração", "stage"],
    ["Introdução", "lead"],
    ["Minha atuação", "roles"],
    ["Linha do tempo", "timeline"],
    ["Transição", "break"],
    ["Transicao", "break"],
    ["Parallax", "break"],
    ["01 / Contexto {#contexto}", "chapter"],
    ["02 / O desafio", "chapter"],
    ["Arquitetura {#arquitetura}", "chapter"],
    ["Resumo errado", "unknown"],
    ["Minha atuação:", "unknown"],
  ] as const)("classifica explicitamente o título de seção '%s' como '%s'", (heading, expected) => {
    // Arrange & Act
    const kind = classifyShowcaseSection(heading);

    // Assert
    expect(kind).toBe(expected);
  });
});

describe("parseWebsiteDocument", () => {
  it("extrai metadados, capa, visão geral e introdução sem depender de copy global ou rotas", () => {
    // Arrange
    const source = `${minimalFrontmatter}

## Capa

![Capa do site](<./cover.webp>)

## Visão geral

- Projeto: Site institucional
- Entrega: Landing page

## Introdução

Primeiro parágrafo.

Segundo parágrafo com *ênfase*.`;

    // Act
    const doc = parseWebsiteDocument(source, "site-demo");

    // Assert
    expect(doc.id).toBe("site-demo");
    expect(doc.category).toBe("Website · 2026");
    expect(doc.titleLead).toBe("Site");
    expect(doc.titleEmphasis).toBe("Institucional");
    expect(doc.coverImage).toBe("./cover.webp");
    expect(doc.summary).toEqual([
      { label: "Projeto", value: "Site institucional" },
      { label: "Entrega", value: "Landing page" },
    ]);
    expect(doc.leadParagraphs).toEqual(["Primeiro parágrafo.", "Segundo parágrafo com *ênfase*."]);
  });

  it("extrai escopo, demonstração, atuação, linha do tempo e ordena galeria de capturas", () => {
    // Arrange
    const source = `---
template: website
category: Portfólio · 2026
titleLead: Workstation
lead: Descrição curta.
scopeLabel: Escopo
scopeHeading: Em números.
endMeta: Entrega · 2026
---

## Escopo

- 11 | Páginas | registradas

## Demonstração

- desktop: ![Home desktop](<./home-d.jpg>)
- mobile: ![Home mobile](<./home-m.jpg>)

## 01 / Telas {#telas}

### Telas principais

![Tela final](<./final.jpg> "Final")

## Minha atuação

- Front-end: Estrutura em React.

## Linha do tempo

- 2026-11-07 | 07 nov | Primeira entrega. | <https://github.com/kellen-xavier>`;

    // Act
    const doc = parseWebsiteDocument(source, "workstation");

    // Assert
    expect(doc.scope).toEqual({
      eyebrow: "Escopo",
      heading: "Em números.",
      stats: [{ value: "11", label: "Páginas", detail: "registradas" }],
    });
    expect(doc.roles).toEqual([{ title: "Front-end", description: "Estrutura em React." }]);
    expect(doc.timeline).toEqual([
      {
        isoDate: "2026-11-07",
        dateLabel: "07 nov",
        description: "Primeira entrega.",
        href: "https://github.com/kellen-xavier",
      },
    ]);
    expect(doc.galleryShots.map((shot) => shot.src)).toEqual([
      "./home-d.jpg",
      "./home-m.jpg",
      "./final.jpg",
    ]);
  });

  it("omite seções opcionais quando ausentes no Markdown", () => {
    // Arrange
    const source = `${minimalFrontmatter}

## Visão geral

- Projeto: Site enxuto`;

    // Act
    const doc = parseWebsiteDocument(source, "site-enxuto");

    // Assert
    expect(doc.coverImage).toBeUndefined();
    expect(doc.scope).toBeUndefined();
    expect(doc.stage).toBeUndefined();
    expect(doc.liveAction).toBeUndefined();
    expect(doc.roles).toEqual([]);
    expect(doc.timeline).toEqual([]);
    expect(doc.chapters).toEqual([]);
    expect(doc.galleryShots).toEqual([]);
  });

  it("lança erro explícito quando encontra um título de seção desconhecido em vez de engolir erro de digitação", () => {
    // Arrange
    const source = `${minimalFrontmatter}

## Resumo errado

- Projeto: Inconsistente`;

    // Act & Assert
    expect(() => parseWebsiteDocument(source, "site-typo")).toThrow(
      /Unknown website showcase section.*Resumo errado/,
    );
  });

  it.each([
    ["workstation", workstationSource, "#workstation-projetos"],
    ["site-web-elementar-projetos", siteWebSource, "#site-web-elementar-projetos-qualidade"],
    ["menu-salgados-da-jacque", menuSalgadosSource, "#menu-salgados-da-jacque-telas"],
  ])(
    "interpreta o conteúdo Markdown real sem fragmentos inválidos (%s)",
    (id, source, expectedInternalHref) => {
      // Arrange & Act
      const doc = parseWebsiteDocument(source, id);

      // Assert
      expect(source).not.toMatch(/\]\(#/);
      const columnHrefs = (doc.chapters[0]?.columns ?? [])
        .map((column) => column.link?.href)
        .filter((href): href is string => Boolean(href));
      expect(columnHrefs).toContain(expectedInternalHref);
    },
  );
});

describe("buildWebsiteShowcase", () => {
  it("aplica rótulos explícitos de copy quando cabeçalhos opcionais não vieram no documento", () => {
    // Arrange & Act
    const showcase = buildWebsiteShowcase(baseDocument, {
      backHref: "#projetos",
      copy: fixtureCopy,
    });

    // Assert
    expect(showcase.template).toBe("website");
    expect(showcase.summarySectionId).toBe("site-demo-resumo");
    expect(showcase.backLabel).toBe("← Voltar aos projetos");
    expect(showcase.processLabel).toBe("Processo");
    expect(showcase.processHeading).toBe("Da estrutura à entrega.");
    expect(showcase.rolesHeading).toBe("Minha atuação");
    expect(showcase.timelineHeading).toBe("Linha do tempo");
  });

  it("prioriza arte válida do documento e usa fallback de configuração quando arte é inválida", () => {
    // Arrange
    const docWithValidArt: WebsiteDocument = { ...baseDocument, artName: "site-web", tint: "#fff" };
    const docWithInvalidArt: WebsiteDocument = { ...baseDocument, artName: "arte-inexistente" };

    // Act
    const valid = buildWebsiteShowcase(docWithValidArt, {
      backHref: "#projetos",
      backLabel: fixtureCopy.backToWorkLabel,
      art: "web",
      tint: "#000",
      copy: fixtureCopy,
    });
    const fallback = buildWebsiteShowcase(docWithInvalidArt, {
      backHref: "#projetos",
      art: "web",
      tint: "#000",
      copy: fixtureCopy,
    });

    // Assert
    expect(valid.art).toBe("site-web");
    expect(valid.tint).toBe("#fff");
    expect(valid.backLabel).toBe("← Voltar aos trabalhos");
    expect(fallback.art).toBe("web");
    expect(fallback.tint).toBe("#000");
  });
});

describe("parseBreakSection", () => {
  it("extrai frase, foto de fundo explícita e fotos clicáveis da seção de transição", () => {
    // Arrange
    const body = `Da presença digital à autonomia editorial.

- fundo: ![Fundo da transição](<./banner.jpg>)
- ![Landing page publicada](<./landing.jpg> "Landing page")
- ![Painel Decap CMS](<./cms.jpg> "Painel editorial")`;

    // Act
    const parsed = parseBreakSection(body);

    // Assert
    expect(parsed).toEqual({
      phrase: "Da presença digital à autonomia editorial.",
      background: "./banner.jpg",
      photos: [
        { src: "./landing.jpg", alt: "Landing page publicada", caption: "Landing page" },
        { src: "./cms.jpg", alt: "Painel Decap CMS", caption: "Painel editorial" },
      ],
    });
  });

  it("usa a primeira foto como fundo parallax quando não houver item fundo explícito", () => {
    // Arrange
    const body = `![Tela principal](<./tela.jpg> "Tela principal")`;

    // Act
    const parsed = parseBreakSection(body);

    // Assert
    expect(parsed).toEqual({
      phrase: undefined,
      background: "./tela.jpg",
      photos: [{ src: "./tela.jpg", alt: "Tela principal", caption: "Tela principal" }],
    });
  });
});

describe("break parallax and photos integration", () => {
  it("registra fotos da seção ## Transição em breakBanner e na galeria do documento", () => {
    // Arrange
    const source = `${minimalFrontmatter.replace("---", "---\nbreakPhrase: Da presença digital à autonomia editorial.")}

## 01 / Contexto {#contexto}

### Contexto

Texto.

## 02 / Desafio {#desafio}

### Desafio

Texto.

## Transição

- ![Landing page](<./landing.jpg> "Landing")
- ![Painel CMS](<./cms.jpg> "CMS")`;

    // Act
    const doc = parseWebsiteDocument(source, "site-web");

    // Assert
    expect(doc.breakBanner).toEqual({
      phrase: "Da presença digital à autonomia editorial.",
      background: "./landing.jpg",
      photos: [
        { src: "./landing.jpg", alt: "Landing page", caption: "Landing" },
        { src: "./cms.jpg", alt: "Painel CMS", caption: "CMS" },
      ],
    });
    expect(doc.galleryShots.map((shot) => shot.src)).toEqual(["./landing.jpg", "./cms.jpg"]);
  });

  it("renderiza camada parallax e fotos clicáveis no bloco de transição", () => {
    // Arrange
    const doc: WebsiteDocument = {
      ...baseDocument,
      chapters: [
        {
          id: "contexto",
          sectionId: "site-demo-contexto",
          stepLabel: "Contexto",
          eyebrow: "01 / Contexto",
          titleLead: "Contexto",
          introParagraphs: [],
          closingParagraphs: [],
        },
        {
          id: "desafio",
          sectionId: "site-demo-desafio",
          stepLabel: "Desafio",
          eyebrow: "02 / Desafio",
          titleLead: "Desafio",
          introParagraphs: [],
          closingParagraphs: [],
        },
      ],
      breakBanner: {
        phrase: "Da presença digital à autonomia editorial.",
        background: "./landing.jpg",
        photos: [{ src: "./landing.jpg", alt: "Landing page", caption: "Landing" }],
      },
      galleryShots: [{ src: "./landing.jpg", alt: "Landing page", caption: "Landing" }],
    };
    const showcase = buildWebsiteShowcase(doc, { backHref: "#projetos", copy: fixtureCopy });

    // Act
    const html = renderToStaticMarkup(
      <WebsiteShowcaseView study={showcase} active className="project-detail" copy={fixtureCopy} />,
    );

    // Assert
    expect(html).toContain("data-ws-break");
    expect(html).toContain("data-ws-break-sky");
    expect(html).toContain("data-ws-break-content");
    expect(html).toContain('class="ws-break-photos"');
    expect(html).toContain('aria-label="Ampliar — Landing page"');
  });

  it("renderiza camada parallax ambiente mesmo quando o bloco só tem breakPhrase sem foto", () => {
    // Arrange
    const doc: WebsiteDocument = {
      ...baseDocument,
      breakPhrase: "Da presença digital à autonomia editorial.",
      chapters: [
        {
          id: "contexto",
          sectionId: "site-demo-contexto",
          stepLabel: "Contexto",
          eyebrow: "01 / Contexto",
          titleLead: "Contexto",
          introParagraphs: [],
          closingParagraphs: [],
        },
        {
          id: "desafio",
          sectionId: "site-demo-desafio",
          stepLabel: "Desafio",
          eyebrow: "02 / Desafio",
          titleLead: "Desafio",
          introParagraphs: [],
          closingParagraphs: [],
        },
      ],
    };
    const showcase = buildWebsiteShowcase(doc, { backHref: "#projetos", copy: fixtureCopy });

    // Act
    const html = renderToStaticMarkup(
      <WebsiteShowcaseView study={showcase} active className="project-detail" copy={fixtureCopy} />,
    );

    // Assert
    expect(html).toContain("data-ws-break");
    expect(html).toContain("data-ws-break-sky");
    expect(html).toContain("ws-sky--ambient");
    expect(html).toContain("data-ws-cover-sky");
    expect(html).toContain("data-ws-down");
  });

  it("inclui capturas reais de elementarprojetos.com.br na demonstração, parallax e comparações", () => {
    // Arrange & Act
    const doc = parseWebsiteDocument(siteWebSource, "site-web");
    const gallerySources = doc.galleryShots.map((shot) => shot.src);

    // Assert
    expect(doc.scope?.stats).toHaveLength(4);
    expect(doc.stage?.desktop.src).toContain("home-desktop");
    expect(doc.stage?.mobile?.src).toContain("home-mobile");
    expect(doc.breakBanner?.background).toContain("processo-desktop");
    expect(doc.breakBanner?.photos).toHaveLength(2);
    expect(gallerySources).toHaveLength(8);
    expect(gallerySources.some((src) => src.includes("servicos-desktop"))).toBe(true);
    expect(gallerySources.some((src) => src.includes("servicos-mobile"))).toBe(true);
    expect(gallerySources.some((src) => src.includes("blog-home-desktop"))).toBe(true);
    expect(gallerySources.some((src) => src.includes("blog-page-desktop"))).toBe(true);
    expect(gallerySources.some((src) => src.includes("orcamento-desktop"))).toBe(true);
  });

  it("inclui capturas reais de menu-salgadosda-jacque sem expor o repositório privado", () => {
    // Arrange & Act
    const doc = parseWebsiteDocument(menuSalgadosSource, "menu-salgados");
    const gallerySources = doc.galleryShots.map((shot) => shot.src);

    // Assert
    expect(doc.liveAction?.href).toBe("https://menu-salgadosda-jacque.web.app");
    expect(doc.scope?.stats).toHaveLength(4);
    expect(doc.stage?.desktop.src).toContain("cozinha-desktop");
    expect(doc.stage?.mobile?.src).toContain("cozinha-mobile");
    expect(doc.breakBanner?.background).toContain("batedeira-desktop");
    expect(doc.breakBanner?.photos).toHaveLength(2);
    expect(gallerySources).toHaveLength(6);
    expect(gallerySources.some((src) => src.includes("preparo-desktop"))).toBe(true);
    expect(gallerySources.some((src) => src.includes("bolo-desktop"))).toBe(true);
    expect(gallerySources.some((src) => src.includes("bolo-mobile"))).toBe(true);
    expect(menuSalgadosSource).not.toContain("lading-menu-salgadosdajacque");
  });
});
