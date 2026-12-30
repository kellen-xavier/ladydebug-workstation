import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FocusArea, focusArea } from "../src/components/home/FocusArea";
import { HomePage } from "../src/components/home/HomePage";
import { projects } from "../src/components/home/Projects";
import { LabPage } from "../src/components/lab/LabPage";
import { Footer } from "../src/components/layout/Footer";
import { Header } from "../src/components/layout/Header";
import { ProjectsAndStudiesPage } from "../src/components/projects/ProjectsAndStudiesPage";
import { ResumePage } from "../src/components/resume/ResumePage";

describe("adapted workstation prototype", () => {
  test("composes the home page with the four sections in order", () => {
    const html = renderToStaticMarkup(<HomePage />);
    const startIndex = html.indexOf('id="inicio"');
    const projectsIndex = html.indexOf('id="projetos"');
    const focusIndex = html.indexOf('id="focus-area"');
    const aboutIndex = html.indexOf('id="sobre"');

    expect(startIndex).toBeGreaterThan(-1);
    expect(projectsIndex).toBeGreaterThan(startIndex);
    expect(focusIndex).toBeGreaterThan(projectsIndex);
    expect(aboutIndex).toBeGreaterThan(focusIndex);

    expect(html).not.toContain('id="como-trabalho"');
    expect(html).not.toContain('id="cv"');
    expect(html).not.toContain('class="closing"');
    expect(html).toContain('class="hero-portrait"');
    expect(html).toContain('class="about-card"');
    expect(html).toContain('href="./contato.html"');
    expect(html).toContain('href="./projetos-e-estudos.html"');
    expect(html).toContain('href="./trajetoria.html"');
    expect(html).toContain('href="./resumo.html"');
  });

  test("renders the streamlined header with Lab modal and footer with SVG social links", () => {
    const headerHtml = renderToStaticMarkup(<Header current="home" />);
    expect(headerHtml).toContain("lady<span>debug</span>");
    expect(headerHtml).toContain('href="./index.html"');
    expect(headerHtml).toContain('href="./resumo.html"');
    expect(headerHtml).toContain('href="./projetos-e-estudos.html"');
    expect(headerHtml).toContain("LadyDebug Lab");
    expect(headerHtml).toContain("<dialog");
    expect(headerHtml).toContain('href="./lab.html"');

    const footerHtml = renderToStaticMarkup(<Footer />);
    expect(footerHtml).not.toContain('class="brand"');
    expect(footerHtml).toContain("Kellen Xavier");
    expect(footerHtml).toContain('aria-label="GitHub"');
    expect(footerHtml).toContain('aria-label="LinkedIn"');
    expect(footerHtml).toContain('aria-label="Blog"');
    expect(footerHtml).toContain("<svg");
  });

  test("loads Focus Area accordion items from Markdown and links to workflow and work cases", () => {
    expect(focusArea.items).toHaveLength(3);
    const html = renderToStaticMarkup(<FocusArea />);
    expect(html).toContain("Focus Área");
    expect(html).toContain("<details");
    expect(html).toContain("<summary");
    for (const item of focusArea.items) {
      expect(html).toContain(item.number);
      expect(html).toContain(item.title);
      expect(html).toContain(item.subtitle);
      expect(item.tags.length).toBeGreaterThan(0);
    }
    expect(html).toContain('href="./workflow.html"');
    expect(html).toContain('href="./projetos-e-estudos.html"');
  });

  test("enriches projects from Markdown with artwork, filters, and case details", () => {
    expect(projects.length).toBeGreaterThanOrEqual(4);
    for (const project of projects) {
      expect(project.id).toBeTruthy();
      expect(["software", "quality", "study"]).toContain(project.type);
      expect(project.file).toBeTruthy();
      expect(project.preview.length).toBeGreaterThan(0);
      expect(project.context).toBeTruthy();
      expect(project.approach).toBeTruthy();
    }

    const homeHtml = renderToStaticMarkup(<HomePage />);
    expect(homeHtml).toContain('class="deck"');
    expect(homeHtml).toContain('class="project-art');

    const html = renderToStaticMarkup(<ProjectsAndStudiesPage />);
    expect(html).toContain("catalog-deck");
    expect(html).toContain("catalog-archive");
    expect(html).toContain("project-year");
    expect(html).toContain('data-filter="all"');
    expect(html).toContain('data-filter="software"');
    expect(html).toContain('data-filter="quality"');
    expect(html).toContain('data-filter="study"');
    expect(html).toContain('href="#web"');
    expect(html).toContain("website-showcase");
    expect(html).toContain('class="ws-cover"');
    expect(html).toContain('class="ws-summary');
    expect(html).toContain('class="ws-stats');
    expect(html).toContain('class="ws-steps');
    expect(html).toContain('class="ws-findings"');
    expect(html).toContain('class="ws-compare"');
    expect(html).toContain('class="ws-credits"');
    expect(html).toContain('class="ws-end');
    expect(html).toContain('class="case-row"');
    expect(html).toContain('class="case-hero"');
    expect(html).toContain('class="case-overview"');
    expect(html).toContain('class="case-story"');
    expect(html).toContain('class="case-toc"');
    expect(html).toContain('class="case-flow"');
    expect(html).toContain('class="case-end"');
  });

  test("renders dedicated Resume and Lab pages with their expected destinations", () => {
    const resumeHtml = renderToStaticMarkup(<ResumePage />);
    expect(resumeHtml).toContain('class="site-header"');
    expect(resumeHtml).toContain("<footer");
    expect(resumeHtml).toContain("Kellen Xavier");
    expect(resumeHtml).toContain("Perfil profissional");
    expect(resumeHtml).toContain("Experiência profissional");
    expect(resumeHtml).toContain("Formação acadêmica");
    expect(resumeHtml).toContain('lang="pt-BR"');
    expect(resumeHtml).toContain('lang="en"');
    expect(resumeHtml).not.toContain('id="theme"');
    expect(resumeHtml).toContain('id="pdf"');
    expect(resumeHtml).toContain("./cv-kellen-xavier-pt-br.pdf");

    const labHtml = renderToStaticMarkup(<LabPage />);
    expect(labHtml).toContain("LadyDebug Lab");
    expect(labHtml).toContain('href="./setup.html"');
    expect(labHtml).toContain('href="./ferramentas.html"');
    expect(labHtml).toContain('href="./games.html"');
  });
});
