import { describe, expect, it } from "bun:test";
import { markdownSections } from "../src/components/shared/contentFormat";

describe("markdownSections", () => {
  it("separa seções iniciadas por título nível 2 preservando cabeçalho e corpo", () => {
    // Arrange
    const body = `# Título principal

## Visão geral

- Projeto: Site institucional

## 01 / Contexto {#contexto}

Parágrafo explicativo.`;

    // Act
    const result = markdownSections(body);

    // Assert
    expect(result).toEqual([
      { heading: "Visão geral", body: "- Projeto: Site institucional" },
      { heading: "01 / Contexto {#contexto}", body: "Parágrafo explicativo." },
    ]);
  });

  it("ignora linhas com ## dentro de blocos de código cercados", () => {
    // Arrange
    const body = `## Exemplo

\`\`\`md
## Não é uma seção
\`\`\`

Texto final.`;

    // Act
    const result = markdownSections(body);

    // Assert
    expect(result).toEqual([
      {
        heading: "Exemplo",
        body: "```md\n## Não é uma seção\n```\n\nTexto final.",
      },
    ]);
  });

  it("retorna lista vazia quando não existem seções nível 2", () => {
    // Arrange
    const body = "# Apenas título\n\nParágrafo solto.";

    // Act
    const result = markdownSections(body);

    // Assert
    expect(result).toEqual([]);
  });
});
