import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const STYLES_DIR = join(import.meta.dir, "..", "src", "styles");
const ENTRY_PATH = join(STYLES_DIR, "case-study.css");

const EXPECTED_IMPORTS: string[] = [
  "./case-study/base.css",
  "./case-study/hero.css",
  "./case-study/story.css",
  "./case-study/blocks.css",
  "./case-study/ending.css",
  "./case-study/responsive.css",
  "./case-study/print.css",
];

function readEntryImports(): string[] {
  const entryCss = readFileSync(ENTRY_PATH, "utf8");
  return Array.from(entryCss.matchAll(/@import\s+"([^"]+)";/g))
    .map((match) => match[1])
    .filter((file): file is string => Boolean(file));
}

describe("case-study.css modular architecture", () => {
  it("declara um manifesto enxuto importando seções, responsivo e impressão na ordem de cascata", () => {
    // Arrange & Act
    const imports = readEntryImports();

    // Assert
    expect(imports).toEqual(EXPECTED_IMPORTS);
  });

  it.each(EXPECTED_IMPORTS)(
    "mantém o módulo %s existente e abaixo de 180 linhas",
    (relativePath) => {
      // Arrange
      const fullPath = join(STYLES_DIR, relativePath);

      // Act
      const exists = existsSync(fullPath);
      const lineCount = exists
        ? readFileSync(fullPath, "utf8").split("\n").length
        : Number.POSITIVE_INFINITY;

      // Assert
      expect(exists).toBe(true);
      expect(lineCount).toBeLessThan(180);
    },
  );

  it.each([
    "./case-study/base.css",
    "./case-study/hero.css",
    "./case-study/story.css",
    "./case-study/blocks.css",
    "./case-study/ending.css",
  ])("mantém %s livre de regras responsivas e de impressão", (relativePath) => {
    // Arrange
    const css = readFileSync(join(STYLES_DIR, relativePath), "utf8");

    // Act & Assert
    expect(css).not.toMatch(/@media\s*\(\s*max-width:/);
    expect(css).not.toMatch(/@media\s+print/);
  });

  it.each(["950px", "760px", "560px", "510px"])(
    "isola o breakpoint de %s em case-study/responsive.css",
    (breakpoint) => {
      // Arrange
      const css = readFileSync(join(STYLES_DIR, "case-study/responsive.css"), "utf8");

      // Act & Assert
      expect(css).toContain(`@media (max-width: ${breakpoint})`);
    },
  );

  it("isola as regras de impressão em case-study/print.css", () => {
    // Arrange
    const css = readFileSync(join(STYLES_DIR, "case-study/print.css"), "utf8");

    // Act & Assert
    expect(css).toContain("@media print");
  });
});
