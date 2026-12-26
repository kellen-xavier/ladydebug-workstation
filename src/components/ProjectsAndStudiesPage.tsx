import { useEffect, useState } from "react";
import pageSource from "../content/page-projetos-e-estudos.md" with { type: "text" };
import { pageHref, site } from "../content/site";
import { frontmatter } from "./contentFormat";
import { ExternalLink } from "./ExternalLink";
import { MarkdownContent } from "./MarkdownContent";
import { MiniWindowThumb } from "./MiniWindowThumb";
import { PageLayout } from "./PageLayout";
import type { ProjectType } from "./ProjectCard";
import { Projects, projects } from "./Projects";

type ProjectFilter = "all" | ProjectType;

const { meta, body } = frontmatter(pageSource);

const filterOptions: { key: ProjectFilter; label: string }[] = [
  { key: "all", label: meta.allLabel || "Todos" },
  { key: "software", label: meta.softwareLabel || "Software" },
  { key: "quality", label: meta.qualityLabel || "Qualidade" },
  { key: "study", label: meta.studyLabel || "Estudos" },
];

function selectedFromHash(): string | null {
  if (typeof window === "undefined") return null;
  const id = decodeURIComponent(window.location.hash.slice(1)).replace(/^project\//, "");
  return projects.some((project) => project.id === id) ? id : null;
}

export function ProjectsAndStudiesPage() {
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(selectedFromHash);

  useEffect(() => {
    const update = () => {
      const next = selectedFromHash();
      setSelectedId(next);
      if (next) {
        requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
      }
    };
    window.addEventListener("hashchange", update);
    if (window.location.hash) update();
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const filteredProjects =
    filter === "all" ? projects : projects.filter((project) => project.type === filter);

  return (
    <PageLayout current="projetos">
      <div hidden={selectedId !== null}>
        <div className="page-head projects-page-intro">
          <a className="back-link" href={pageHref.home}>
            {meta.backLabel || "← Início"}
          </a>
          {meta.eyebrow && <p className="eyebrow">{meta.eyebrow}</p>}
          <MarkdownContent>{body}</MarkdownContent>
          <div className="projects-page-controls">
            {/* biome-ignore lint/a11y/useSemanticElements: button group for category filtering */}
            <div
              className="filters"
              role="group"
              aria-label={meta.filterLabel || "Filtrar projetos"}
            >
              {filterOptions.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className="filter"
                  data-filter={option.key}
                  aria-pressed={filter === option.key}
                  onClick={() => setFilter(option.key)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <a className="text-link" href={pageHref.pratica}>
              {meta.workLinkLabel || "Ver trabalhos na prática →"}
            </a>
          </div>
        </div>
        <Projects showHeading={false} items={filteredProjects} inPageDetail />
      </div>

      {projects.map((project, index) => {
        const next = projects[(index + 1) % projects.length] ?? project;
        const isCurrent = selectedId === project.id;
        return (
          <article className="project-detail" id={project.id} key={project.id} hidden={!isCurrent}>
            <a className="back-link" href="#projetos">
              {meta.backToListLabel || "← Todos os projetos"}
            </a>
            <p className="eyebrow">{project.badge}</p>
            <h1>{project.title}</h1>
            <p className="section-intro">{project.description}</p>
            <div className="detail-layout">
              <div>
                <MiniWindowThumb
                  color={project.color}
                  file={project.file}
                  preview={project.preview}
                  tall
                />
                <h2>{meta.contextTitle || "Contexto"}</h2>
                <p>{project.context}</p>
                <h2>{meta.approachTitle || "Abordagem"}</h2>
                <p>{project.approach}</p>
                <h2>{meta.evidenceTitle || "Contribuição e evidências"}</h2>
                <p>{meta.evidenceNote}</p>
                <ExternalLink className="text-link" href={project.url}>
                  {site.projectLinkLabel}
                </ExternalLink>
              </div>
              <aside className="card detail-aside">
                <h3>{meta.techTitle || "Tecnologias"}</h3>
                <div className="tags">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <ExternalLink className="button button--secondary" href={project.url}>
                  {meta.githubLabel || "GitHub ↗"}
                </ExternalLink>
              </aside>
            </div>
            <nav className="detail-nav" aria-label="Navegação entre projetos">
              <a className="text-link" href="#projetos">
                {meta.backToListLabel || "← Todos os projetos"}
              </a>
              <a className="text-link" href={`#${next.id}`}>
                {meta.nextPrefix || "Próximo:"} {next.title} →
              </a>
            </nav>
          </article>
        );
      })}
    </PageLayout>
  );
}
