import { describe, expect, it } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const STYLES_DIR = join(import.meta.dir, "..", "src", "styles");

const EXPECTED_HOME_IMPORTS: string[] = [
  "./home/hero.css",
  "./home/projects-deck.css",
  "./home/focus-area.css",
  "./home/about.css",
  "./home/responsive.css",
];

const EXPECTED_RESUME_IMPORTS: string[] = [
  "./resume/sheet.css",
  "./resume/controls.css",
  "./resume/responsive-print.css",
];

const EXPECTED_CORE_FILES: string[] = [
  "foundation.css",
  "layout/header.css",
  "layout/footer.css",
  "shared/primitives.css",
  "shared/project-art.css",
  "animations/transitions.css",
  "animations/click-spark.css",
  "animations/snowfall.css",
  "pages/catalog.css",
  "pages/career.css",
  "pages/lab.css",
  "pages/workflow.css",
  "pages/contact.css",
];

const REMOVED_LEGACY_FILES: string[] = [
  "editorial-layout.css",
  "internal-pages.css",
  "sections.css",
  "theme.css",
  "responsive.css",
  "workflow.css",
  "contact.css",
  "click-spark.css",
  "snowfall.css",
];

function collectCssFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      results.push(...collectCssFiles(fullPath));
    } else if (entry.endsWith(".css")) {
      results.push(fullPath);
    }
  }
  return results;
}

function readImports(relativeFile: string): string[] {
  const css = readFileSync(join(STYLES_DIR, relativeFile), "utf8");
  return Array.from(css.matchAll(/@import\s+"([^"]+)";/g))
    .map((match) => match[1])
    .filter((file): file is string => Boolean(file));
}

describe("src/styles modular architecture", () => {
  it("mantém todos os arquivos CSS do projeto abaixo de 210 linhas", () => {
    // Arrange
    const cssFiles = collectCssFiles(STYLES_DIR);

    // Act
    const oversized = cssFiles
      .map((filePath) => ({
        file: relative(STYLES_DIR, filePath),
        lines: readFileSync(filePath, "utf8").split("\n").length,
      }))
      .filter(({ lines }) => lines >= 210);

    // Assert
    expect(oversized).toEqual([]);
  });

  it("organiza home.css como manifesto das seções da Home e responsivo separado", () => {
    // Arrange & Act
    const imports = readImports("home.css");

    // Assert
    expect(imports).toEqual(EXPECTED_HOME_IMPORTS);
  });

  it.each([
    "./home/hero.css",
    "./home/projects-deck.css",
    "./home/focus-area.css",
    "./home/about.css",
  ])("mantém %s da Home livre de media queries max-width", (partial) => {
    // Arrange
    const css = readFileSync(join(STYLES_DIR, partial), "utf8");

    // Act & Assert
    expect(css).not.toMatch(/@media\s*\(\s*max-width:/);
  });

  it("organiza resume.css como manifesto de folha, controles e responsivo/impressão", () => {
    // Arrange & Act
    const imports = readImports("resume.css");

    // Assert
    expect(imports).toEqual(EXPECTED_RESUME_IMPORTS);
  });

  it.each(EXPECTED_CORE_FILES)("mantém o módulo dedicado src/styles/%s presente", (file) => {
    // Arrange & Act
    const exists = existsSync(join(STYLES_DIR, file));

    // Assert
    expect(exists).toBe(true);
  });

  it.each(REMOVED_LEGACY_FILES)(
    "remove o arquivo acoplado/legado src/styles/%s após reorganização",
    (file) => {
      // Arrange & Act
      const exists = existsSync(join(STYLES_DIR, file));

      // Assert
      expect(exists).toBe(false);
    },
  );
});
