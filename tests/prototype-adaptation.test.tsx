import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FocusArea, focusArea } from "../src/components/FocusArea";
import { Footer } from "../src/components/Footer";
import { Header } from "../src/components/Header";
import { HomePage } from "../src/components/HomePage";
import { LabPage } from "../src/components/LabPage";
import { projects } from "../src/components/Projects";
import { ProjectsAndStudiesPage } from "../src/components/ProjectsAndStudiesPage";
import { ResumePage } from "../src/components/ResumePage";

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
    expect(html).toContain('href="#sobre"');
    expect(html).toContain('href="./contato.html"');
    expect(html).toContain('href="./trajetoria.html"');
    expect(html).toContain('href="./resumo.html"');
  });

  test("renders the streamlined header with Lab modal and footer with SVG social links", () => {
    const headerHtml = renderToStaticMarkup(<Header current="home" />);
    expect(headerHtml).toContain("ladydebug");
    expect(headerHtml).toContain('href="./index.html"');
    expect(headerHtml).toContain('href="./resumo.html"');
    expect(headerHtml).toContain('href="./projetos-e-estudos.html"');
    expect(headerHtml).toContain("LadyDebug Lab");
    expect(headerHtml).toContain("<dialog");
    expect(headerHtml).toContain('href="./lab.html"');

    const footerHtml = renderToStaticMarkup(<Footer />);
    expect(footerHtml).toContain("Kellen Xavier");
    expect(footerHtml).toContain('aria-label="GitHub"');
    expect(footerHtml).toContain('aria-label="LinkedIn"');
    expect(footerHtml).toContain('aria-label="Blog"');
    expect(footerHtml).toContain("<svg");
  });

  test("loads Focus Area cards from Markdown and links to workflow and work cases", () => {
    expect(focusArea.items).toHaveLength(3);
    const html = renderToStaticMarkup(<FocusArea />);
    expect(html).toContain("Focus Área");
    for (const item of focusArea.items) {
      expect(html).toContain(item.title);
    }
    expect(html).toContain('href="./workflow.html"');
    expect(html).toContain('href="./pratica.html"');
  });

  test("enriches projects from Markdown with filters, mini-window metadata, and case details", () => {
    expect(projects.length).toBeGreaterThanOrEqual(4);
    for (const project of projects) {
      expect(project.id).toBeTruthy();
      expect(["software", "quality", "study"]).toContain(project.type);
      expect(project.file).toBeTruthy();
      expect(project.preview.length).toBeGreaterThan(0);
      expect(project.context).toBeTruthy();
      expect(project.approach).toBeTruthy();
    }

    const html = renderToStaticMarkup(<ProjectsAndStudiesPage />);
    expect(html).toContain("mini-window");
    expect(html).toContain('data-filter="all"');
    expect(html).toContain('data-filter="software"');
    expect(html).toContain('data-filter="quality"');
    expect(html).toContain('data-filter="study"');
    expect(html).toContain('href="./pratica.html"');
  });

  test("renders dedicated Resume and Lab pages with their expected destinations", () => {
    const resumeHtml = renderToStaticMarkup(<ResumePage />);
    expect(resumeHtml).toContain("Currículo");
    expect(resumeHtml).toContain("./cv-kellen-xavier-pt-br.pdf");
    expect(resumeHtml).toContain('type="application/pdf"');

    const labHtml = renderToStaticMarkup(<LabPage />);
    expect(labHtml).toContain("LadyDebug Lab");
    expect(labHtml).toContain('href="./setup.html"');
    expect(labHtml).toContain('href="./ferramentas.html"');
    expect(labHtml).toContain('href="./games.html"');
  });
});
