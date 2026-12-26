import { useEffect, useState } from "react";
import archiveSource from "../content/arquivo-projetos.md" with { type: "text" };
import pageSource from "../content/page-projetos-e-estudos.md" with { type: "text" };
import { pageHref, site } from "../content/site";
import { ClickSpark } from "./ClickSpark";
import { frontmatter, keyValue, sections } from "./contentFormat";
import { ExternalLink } from "./ExternalLink";
import { MarkdownContent } from "./MarkdownContent";
import { MiniWindowThumb } from "./MiniWindowThumb";
import { PageLayout } from "./PageLayout";
import { ProjectArt, type ProjectArtKind } from "./ProjectArt";
import type { ProjectType } from "./ProjectCard";
import { projects } from "./Projects";

type ProjectFilter = "all" | ProjectType;

type CatalogEntry = {
  id: string;
  title: string;
  type: ProjectType;
  art: ProjectArtKind;
  tint?: string;
  year?: string;
  description: string;
  tags: string[];
  href: string;
  actionLabel: string;
  isProjectCase: boolean;
};

const { meta, body } = frontmatter(pageSource);

const validTypes = new Set<ProjectType>(["software", "quality", "study"]);
const validArts = new Set<ProjectArtKind>([
  "workstation",
  "bot",
  "book",
  "web",
  "backend",
  "mobile",
  "site-web",
  "cadastro",
  "unity",
  "wiki",
  "skills",
]);

function parseWorkArchive(source: string): CatalogEntry[] {
  const { body: archiveBody } = frontmatter(source);
  return sections(archiveBody).map((section) => {
    const fields: Record<string, string> = {};
    for (const line of section.lines) {
      const { key, value } = keyValue(line);
      fields[key] = value;
    }
    const rawType = (fields.tipo ?? "software") as ProjectType;
    const rawArt = (fields.arte ?? "web") as ProjectArtKind;
    const caseId = fields.caso ?? "";
    return {
      id: `work-${caseId}`,
      title: section.heading,
      type: validTypes.has(rawType) ? rawType : "software",
      art: validArts.has(rawArt) ? rawArt : "web",
      tint: fields.tint || "#e6d7cd",
      year: fields.ano || undefined,
      description: fields.descricao ?? "",
      tags: fields.tags ? fields.tags.split("|").map((tag) => tag.trim()) : [],
      href: `${pageHref.pratica}#${caseId}`,
      actionLabel: meta.caseStudyLabel || "Ver estudo de caso",
      isProjectCase: false,
    };
  });
}

const workArchiveEntries = parseWorkArchive(archiveSource);

const featuredEntries: CatalogEntry[] = projects
  .filter((project) => project.featured)
  .map((project) => ({
    id: project.id,
    title: project.title,
    type: project.type,
    art: project.art ?? "workstation",
    tint: project.tint,
    year: project.year,
    description: project.description,
    tags: project.tags,
    href: `#${project.id}`,
    actionLabel: meta.projectCaseLabel || "Ver caso",
    isProjectCase: true,
  }));

const archiveProjectEntries: CatalogEntry[] = projects
  .filter((project) => !project.featured)
  .map((project) => ({
    id: project.id,
    title: project.title,
    type: project.type,
    art: project.art ?? "skills",
    tint: project.tint,
    year: project.year,
    description: project.description,
    tags: project.tags,
    href: `#${project.id}`,
    actionLabel: meta.projectCaseLabel || "Ver caso",
    isProjectCase: true,
  }));

const allArchiveEntries: CatalogEntry[] = [...workArchiveEntries, ...archiveProjectEntries];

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

function CatalogCard({ entry, archive = false }: { entry: CatalogEntry; archive?: boolean }) {
  return (
    <ClickSpark
      className={archive ? "card catalog-card catalog-card--archive" : "card catalog-card"}
    >
      <ProjectArt kind={entry.art} tint={entry.tint} year={entry.year} />
      <div className={archive ? "catalog-copy catalog-copy--archive" : "catalog-copy"}>
        <h3>{entry.title}</h3>
        <p>{entry.description}</p>
        <div className="tags">
          {entry.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <a className={entry.isProjectCase ? "more-link case-link" : "more-link"} href={entry.href}>
          {entry.actionLabel}
        </a>
      </div>
    </ClickSpark>
  );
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

  const visibleFeatured =
    filter === "all" ? featuredEntries : featuredEntries.filter((entry) => entry.type === filter);
  const visibleArchive =
    filter === "all"
      ? allArchiveEntries
      : allArchiveEntries.filter((entry) => entry.type === filter);

  return (
    <PageLayout current="projetos">
      <div className="catalog-page" id="projetos" hidden={selectedId !== null}>
        <div className="page-head catalog-head">
          <a className="back-link" href={pageHref.home}>
            {meta.backLabel || "← Início"}
          </a>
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
            <a className="more-link" href={pageHref.pratica}>
              {meta.workLinkLabel || "Ver todos os trabalhos"}
            </a>
          </div>
        </div>

        {visibleFeatured.length > 0 && (
          <section className="catalog-section" aria-labelledby="featured-heading">
            <h2 className="catalog-heading catalog-heading--spot" id="featured-heading">
              {meta.featuredHeading || "Destaques"}
            </h2>
            <div className="deck catalog-deck">
              {visibleFeatured.map((entry) => (
                <CatalogCard key={entry.id} entry={entry} />
              ))}
            </div>
          </section>
        )}

        {visibleArchive.length > 0 && (
          <section className="catalog-section" aria-labelledby="archive-heading">
            <h2 className="catalog-heading" id="archive-heading">
              {meta.archiveHeading || "Arquivo completo"}
            </h2>
            <div className="deck catalog-archive">
              {visibleArchive.map((entry) => (
                <CatalogCard key={entry.id} entry={entry} archive />
              ))}
            </div>
          </section>
        )}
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
                {project.art ? (
                  <div className="detail-art-frame">
                    <ProjectArt kind={project.art} tint={project.tint} year={project.year} />
                  </div>
                ) : (
                  <MiniWindowThumb
                    color={project.color}
                    file={project.file}
                    preview={project.preview}
                    tall
                  />
                )}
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
