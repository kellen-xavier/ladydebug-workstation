import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { ResumePage } from "../src/components/resume/ResumePage";
import { resumeContent } from "../src/content/resumo";

const ROOT = join(import.meta.dir, "..");
const SHEET_CSS_PATH = join(ROOT, "src/styles/resume/sheet.css");
const CONTROLS_CSS_PATH = join(ROOT, "src/styles/resume/controls.css");

describe("ResumePage", () => {
  it("renders language and PDF controls without the theme toggle button", () => {
    // Arrange & Act
    const html = renderToStaticMarkup(<ResumePage />);

    // Assert
    expect(html).toContain('class="resume-shell"');
    expect(html).not.toContain("is-light");
    expect(html).not.toContain('id="theme"');
    expect(html).toContain('lang="pt-BR"');
    expect(html).toContain('lang="en"');
    expect(html).toContain('id="pdf"');
  });

  it("uses the light canvas as the sole default theme in resume stylesheets", () => {
    // Arrange
    const sheetCss = readFileSync(SHEET_CSS_PATH, "utf8");
    const controlsCss = readFileSync(CONTROLS_CSS_PATH, "utf8");

    // Act
    const hasLightDefault = /--resume-bg:\s*#faf7ef\s*;/i.test(sheetCss);
    const hasDarkDefault = /--resume-bg:\s*#111011\s*;/i.test(sheetCss);

    // Assert
    expect(hasLightDefault).toBe(true);
    expect(hasDarkDefault).toBe(false);
    expect(sheetCss).not.toContain(".resume-shell.is-light");
    expect(controlsCss).not.toContain("#theme");
  });

  it("omits unused theme toggle copy from resume translations", () => {
    // Arrange
    const locales = Object.values(resumeContent);

    // Act & Assert
    for (const copy of locales) {
      expect("themeAriaLabel" in copy).toBe(false);
    }
  });
});
