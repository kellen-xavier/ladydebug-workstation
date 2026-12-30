import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { parseProjects } from "../src/components/home/Projects";
import { ProjectArt, parseProjectCover } from "../src/components/projects/ProjectArt";
import { ProjectCard } from "../src/components/projects/ProjectCard";
import { parseWorkArchive } from "../src/components/projects/ProjectsAndStudiesPage";
import archiveSource from "../src/content/arquivo-projetos.md" with { type: "text" };

describe("parseProjectCover", () => {
  it("extracts src and alt from a Markdown image value", () => {
    // Arrange
    const raw = "![Capa personalizada do projeto](../assets/cases/site-web/home-desktop.webp)";

    // Act
    const cover = parseProjectCover(raw);

    // Assert
    expect(cover).toEqual({
      src: "../assets/cases/site-web/home-desktop.webp",
      alt: "Capa personalizada do projeto",
    });
  });

  it.each([undefined, "", "   ", "not-an-image"])(
    "returns undefined when capa is missing or invalid (%s)",
    (raw) => {
      // Arrange & Act
      const cover = parseProjectCover(raw);

      // Assert
      expect(cover).toBeUndefined();
    },
  );
});

describe("ProjectArt", () => {
  it("renders a custom cover image with year badge instead of fallback SVG when cover is provided", () => {
    // Arrange
    const cover = { src: "./cover-site.webp", alt: "Tela inicial do site" };

    // Act
    const html = renderToStaticMarkup(
      <ProjectArt kind="site-web" cover={cover} tint="#f4cbb2" year="2026" />,
    );

    // Assert
    expect(html).toContain('class="project-art project-art--cover"');
    expect(html).toContain('src="./cover-site.webp"');
    expect(html).toContain('alt="Tela inicial do site"');
    expect(html).toContain('class="project-year">2026<');
    expect(html).not.toContain("<svg");
  });

  it("falls back to the named SVG artwork when cover is omitted", () => {
    // Arrange & Act
    const html = renderToStaticMarkup(<ProjectArt kind="site-web" tint="#f4cbb2" year="2026" />);

    // Assert
    expect(html).toContain('class="project-art project-art--tinted"');
    expect(html).toContain("<svg");
    expect(html).not.toContain("<img");
  });
});

describe("parseProjects", () => {
  it("parses optional Markdown capa field and renders it inside ProjectCard", () => {
    // Arrange
    const source = `---
title: Projetos
seeAllLabel: Ver todos
---

## Projeto com Capa

- id: projeto-capa
- tipo: software
- capa: ![Prévia do projeto](./preview.webp)
- resumo: Resumo curto.
`;

    // Act
    const { projects } = parseProjects(source);
    const first = projects[0];
    if (!first) throw new Error("Expected parsed project");
    const html = renderToStaticMarkup(<ProjectCard project={first} />);

    // Assert
    expect(first.cover).toEqual({ src: "./preview.webp", alt: "Prévia do projeto" });
    expect(html).toContain('class="project-art project-art--cover"');
    expect(html).toContain('src="./preview.webp"');
  });
});

describe("parseWorkArchive", () => {
  it("reads the editable capa image and full description for Site E-lementar Projetos", () => {
    // Arrange & Act
    const entries = parseWorkArchive(archiveSource);
    const elementar = entries.find((entry) => entry.id === "work-site-web");

    // Assert
    expect(elementar).toBeDefined();
    expect(elementar?.cover?.src).toContain("home-desktop");
    expect(elementar?.cover?.alt.length).toBeGreaterThan(0);
    expect(elementar?.description).not.toMatch(/,\s*$/);
  });

  it("reads the editable capa image and internal link for Salgados da Jacque", () => {
    // Arrange & Act
    const entries = parseWorkArchive(archiveSource);
    const salgados = entries.find((entry) => entry.id === "work-menu-salgados");

    // Assert
    expect(salgados).toBeDefined();
    expect(salgados?.href).toBe("#menu-salgados");
    expect(salgados?.cover?.src).toContain("cozinha-desktop");
    expect(salgados?.cover?.alt.length).toBeGreaterThan(0);
  });
});
