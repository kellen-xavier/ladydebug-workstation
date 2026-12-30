import { describe, expect, it } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  isWebsiteTemplate,
  parseChapterHeading,
  parseChapterSection,
  parseMarkdownImage,
  parseWebsiteShowcaseCopy,
  type WebsiteShowcaseCopy,
} from "../src/components/website-showcase";
import {
  scopeInternalAnchor,
  unwrapHref,
} from "../src/components/website-showcase/markdownPrimitives";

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

function collectFilesRecursively(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      results.push(...collectFilesRecursively(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

describe("isWebsiteTemplate", () => {
  it.each([
    ["---\ntemplate: website\ncategory: Site\n---\n", true],
    ["---\ntemplate: WEBSITE\n---\n", true],
    ["---\ncategory: Backend\n---\n", false],
    ["# Sem frontmatter", false],
  ])("identifica corretamente se o Markdown usa template website (%s)", (source, expected) => {
    // Arrange & Act
    const result = isWebsiteTemplate(source);

    // Assert
    expect(result).toBe(expected);
  });
});

describe("unwrapHref", () => {
  it.each([
    ["<https://elementarprojetos.com.br>", "https://elementarprojetos.com.br"],
    ["  <https://github.com/kellen-xavier>  ", "https://github.com/kellen-xavier"],
    ["#projetos", "#projetos"],
    ["./projetos-e-estudos.html", "./projetos-e-estudos.html"],
  ])("remove delimitadores de autolink preservando o endereço (%s)", (raw, expected) => {
    // Arrange & Act
    const result = unwrapHref(raw);

    // Assert
    expect(result).toBe(expected);
  });
});

describe("scopeInternalAnchor", () => {
  it.each([
    ["#projetos", "workstation", "#workstation-projetos"],
    ["#workstation-projetos", "workstation", "#workstation-projetos"],
    ["#", "workstation", "#"],
    ["https://example.com", "workstation", "https://example.com"],
    ["./projetos-e-estudos.html", "workstation", "./projetos-e-estudos.html"],
  ])("escopa apenas âncoras internas ainda não prefixadas (%s)", (href, studyId, expected) => {
    // Arrange & Act
    const result = scopeInternalAnchor(href, studyId);

    // Assert
    expect(result).toBe(expected);
  });
});

describe("parseMarkdownImage", () => {
  it.each([
    [
      '![Home no desktop](./home.jpg "Desktop · 1440 × 900 px")',
      {
        src: "./home.jpg",
        alt: "Home no desktop",
        caption: "Desktop · 1440 × 900 px",
      },
    ],
    [
      '![Painel aberto](<./bundled-panel.jpg> "Exemplo de validação")',
      {
        src: "./bundled-panel.jpg",
        alt: "Painel aberto",
        caption: "Exemplo de validação",
      },
    ],
    [
      "![Sem legenda](./mobile.jpg)",
      {
        src: "./mobile.jpg",
        alt: "Sem legenda",
        caption: undefined,
      },
    ],
  ])("extrai src, alt e legenda opcional de imagens Markdown (%s)", (raw, expected) => {
    // Arrange & Act
    const image = parseMarkdownImage(raw);

    // Assert
    expect(image).toEqual(expected);
  });

  it("retorna null para texto que não representa imagem Markdown", () => {
    // Arrange
    const text = "Apenas um parágrafo comum.";

    // Act
    const image = parseMarkdownImage(text);

    // Assert
    expect(image).toBeNull();
  });
});

describe("parseChapterHeading", () => {
  it.each([
    [
      "01 / Contexto {#contexto}",
      { eyebrow: "01 / Contexto", id: "contexto", stepLabel: "Contexto" },
    ],
    [
      "03 / Engenharia e qualidade {#qualidade | Verificação}",
      { eyebrow: "03 / Engenharia e qualidade", id: "qualidade", stepLabel: "Verificação" },
    ],
    [
      "04 / Entrega final",
      { eyebrow: "04 / Entrega final", id: "entrega-final", stepLabel: "Entrega final" },
    ],
  ])("extrai rótulo, identificador e nome de etapa do título (%s)", (rawHeading, expected) => {
    // Arrange & Act
    const parsed = parseChapterHeading(rawHeading);

    // Assert
    expect(parsed).toEqual(expected);
  });
});

describe("parseChapterSection", () => {
  it("interpreta colunas com âncoras internas escopadas e links relativos", () => {
    // Arrange
    const body = `### O que eu fiz? | Como eu fiz?

#### Coluna: Entregas

Descrição curta.

- link: Explorar telas ↓ | #projetos

#### Coluna: Decisões

Contexto técnico.

- link: Ler relatos ↗ | ./projetos-e-estudos.html#web`;

    // Act
    const chapter = parseChapterSection("01 / Contexto {#contexto}", body, "workstation");

    // Assert
    expect(chapter.columns).toEqual([
      {
        title: "Entregas",
        body: "Descrição curta.",
        link: { label: "Explorar telas ↓", href: "#workstation-projetos", external: false },
      },
      {
        title: "Decisões",
        body: "Contexto técnico.",
        link: {
          label: "Ler relatos ↗",
          href: "./projetos-e-estudos.html#web",
          external: false,
        },
      },
    ]);
  });

  it("interpreta citação em destaque separando parágrafos de abertura e fechamento", () => {
    // Arrange
    const body = `### Como mostrar o trabalho | por trás de cada tela?

Restrição inicial.

> Um clique repetido pode gerar dois cadastros.

Validação necessária.`;

    // Act
    const chapter = parseChapterSection("02 / O desafio {#desafio | Desafio}", body, "workstation");

    // Assert
    expect(chapter.introParagraphs).toEqual(["Restrição inicial."]);
    expect(chapter.quote).toBe("Um clique repetido pode gerar dois cadastros.");
    expect(chapter.closingParagraphs).toEqual(["Validação necessária."]);
  });

  it("interpreta subtítulo e cartões técnicos com autolinks externos e âncoras internas", () => {
    // Arrange
    const body = `### O que a tela mostra. | O que o teste verifica.

#### Subtítulo: Verificações de navegação

Introdução das verificações.

#### Cartão: Registro de páginas ↗

- destino: <https://github.com/kellen-xavier/ladydebug-workstation/blob/main/src/pages.ts>

Cada página reúne endereço e componente.

#### Cartão: Ordem de leitura ↓

- destino: #projetos

Em 1440 px, três colunas; em 390 px, uma coluna.`;

    // Act
    const chapter = parseChapterSection(
      "03 / Engenharia e qualidade {#qualidade | Verificação}",
      body,
      "workstation",
    );

    // Assert
    expect(chapter.subtitle).toBe("Verificações de navegação");
    expect(chapter.findings).toEqual([
      {
        title: "Registro de páginas ↗",
        body: "Cada página reúne endereço e componente.",
        href: "https://github.com/kellen-xavier/ladydebug-workstation/blob/main/src/pages.ts",
        external: true,
      },
      {
        title: "Ordem de leitura ↓",
        body: "Em 1440 px, três colunas; em 390 px, uma coluna.",
        href: "#workstation-projetos",
        external: false,
      },
    ]);
  });

  it("interpreta grupos de comparação com layouts wide e equal além de nota final", () => {
    // Arrange
    const body = `### Dois formatos.

#### Comparação: Projetos [wide]

Comparação principal.

- ![Desktop](<./d.jpg> "Desktop")
- ![Mobile](<./m.jpg> "Mobile")

#### Comparação: Estados [equal]

- ![Fechado](<./closed.jpg>)
- ![Aberto](<./open.jpg>)

Nota: Capturas do protótipo.`;

    // Act
    const chapter = parseChapterSection("04 / Protótipos {#projetos}", body, "workstation");

    // Assert
    expect(chapter.comparisons?.map((group) => group.layout)).toEqual(["wide", "equal"]);
    expect(chapter.comparisons?.[0]?.shots).toHaveLength(2);
    expect(chapter.note).toBe("Capturas do protótipo.");
  });
});

describe("parseWebsiteShowcaseCopy", () => {
  it("extrai todos os rótulos obrigatórios do padrão de apresentação de websites", () => {
    // Arrange
    const source = `---
backToProjectsLabel: ← Voltar aos projetos
backToWorkLabel: ← Voltar aos trabalhos
summaryLabel: Visão geral
downAriaLabel: Ler a visão geral
processLabel: Processo
processHeading: Da estrutura à entrega.
rolesHeading: Minha atuação
timelineHeading: Linha do tempo
nextProjectLabel: Próximo projeto
nextWorkLabel: Próximo trabalho
themeLightLabel: Ativar tema claro
themeDarkLabel: Ativar tema escuro
galleryAriaLabel: Galeria de telas
galleryPrevLabel: Anterior
galleryNextLabel: Próxima
galleryZoomLabel: Zoom
galleryCloseLabel: Fechar galeria
zoomPrefix: Ampliar —
---
`;

    // Act
    const parsed = parseWebsiteShowcaseCopy(source);

    // Assert
    expect(parsed).toEqual(fixtureCopy);
  });

  it("lança erro quando falta um rótulo obrigatório na configuração", () => {
    // Arrange
    const incomplete = "---\nsummaryLabel: Visão geral\n---\n";

    // Act & Assert
    expect(() => parseWebsiteShowcaseCopy(incomplete)).toThrow(/Missing website showcase copy key/);
  });
});

describe("website-showcase modular architecture", () => {
  const stylesDir = join(import.meta.dir, "..", "src", "styles");
  const componentsDir = join(import.meta.dir, "..", "src", "components", "website-showcase");

  it("mantém os módulos desacoplados sem o antigo parser monolítico e abaixo de 200 linhas", () => {
    // Arrange
    const legacyParserPath = join(componentsDir, "parseWebsiteShowcase.ts");
    const files = collectFilesRecursively(componentsDir);

    // Act
    const lineCounts = files.map((filePath) => ({
      filePath,
      lines: readFileSync(filePath, "utf8").split("\n").length,
    }));

    // Assert
    expect(existsSync(legacyParserPath)).toBe(false);
    for (const { lines } of lineCounts) {
      expect(lines).toBeLessThan(200);
    }
  });

  it("organiza o CSS por seções, movimento e responsivo sem concentrar regras em um arquivo único", () => {
    // Arrange
    const entryCss = readFileSync(join(stylesDir, "website-showcase.css"), "utf8");
    const imports = Array.from(entryCss.matchAll(/@import\s+"([^"]+)";/g))
      .map((match) => match[1])
      .filter((file): file is string => Boolean(file));

    // Act
    const sectionPartials = imports.filter(
      (file) => !file.endsWith("motion.css") && !file.endsWith("responsive.css"),
    );

    // Assert
    expect(imports).toEqual([
      "./website-showcase/tokens.css",
      "./website-showcase/cover.css",
      "./website-showcase/overview.css",
      "./website-showcase/chapters.css",
      "./website-showcase/break.css",
      "./website-showcase/credits.css",
      "./website-showcase/gallery.css",
      "./website-showcase/motion.css",
      "./website-showcase/responsive.css",
    ]);

    for (const partial of imports) {
      const fullPath = join(stylesDir, partial);
      expect(existsSync(fullPath)).toBe(true);
      const lineCount = readFileSync(fullPath, "utf8").split("\n").length;
      expect(lineCount).toBeLessThan(220);
    }

    for (const partial of sectionPartials) {
      const css = readFileSync(join(stylesDir, partial), "utf8");
      expect(css).not.toMatch(/@media\s*\(\s*max-width:/);
    }

    const responsiveCss = readFileSync(join(stylesDir, "website-showcase/responsive.css"), "utf8");
    expect(responsiveCss).toContain("@media (max-width: 850px)");
    expect(responsiveCss).toContain("@media (max-width: 800px)");
    expect(responsiveCss).toContain("@media (max-width: 650px)");
    expect(responsiveCss).toContain("@media (max-width: 600px)");
  });
});
