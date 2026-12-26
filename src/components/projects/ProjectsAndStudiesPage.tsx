import { useEffect, useState } from "react";
import archiveSource from "../../content/arquivo-projetos.md" with { type: "text" };
import pageSource from "../../content/page-projetos-e-estudos.md" with { type: "text" };
import { pageHref } from "../../content/site";
import { CaseNextStrip, CaseStudyView } from "../case-study/CaseStudyView";
import { buildProjectCaseStudy, resolveStudyHash } from "../case-study/caseStudyModel";
import { projects } from "../home/Projects";
import { PageLayout } from "../layout/PageLayout";
import { ClickSpark } from "../shared/ClickSpark";
import { frontmatter, keyValue, sections } from "../shared/contentFormat";
import { MarkdownContent } from "../shared/MarkdownContent";
import { isProjectArtKind, ProjectArt, type ProjectArtKind } from "./ProjectArt";
import type { ProjectType } from "./ProjectCard";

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

function parseWorkArchive(source: string): CatalogEntry[] {
  const { body: archiveBody } = frontmatter(source);
  return sections(archiveBody).map((section) => {
    const fields: Record<string, string> = {};
    for (const line of section.lines) {
      const { key, value } = keyValue(line);
      fields[key] = value;
    }
    const rawType = (fields.tipo ?? "software") as ProjectType;
    const caseId = fields.caso ?? "";
    return {
      id: `work-${caseId}`,
      title: section.heading,
      type: validTypes.has(rawType) ? rawType : "software",
      art: isProjectArtKind(fields.arte) ? fields.arte : "web",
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

const projectStudies = projects.map((project, index) =>
  buildProjectCaseStudy(project, projects[(index + 1) % projects.length]),
);

const filterOptions: { key: ProjectFilter; label: string }[] = [
  { key: "all", label: meta.allLabel || "Todos" },
  { key: "software", label: meta.softwareLabel || "Software" },
  { key: "quality", label: meta.qualityLabel || "Qualidade" },
  { key: "study", label: meta.studyLabel || "Estudos" },
];

function initialSelectedProject(): string | null {
  if (typeof window === "undefined") return null;
  return resolveStudyHash(window.location.hash, projectStudies, ["project/"]).studyId;
}

function revealTargetElement(targetId: string) {
  const target = document.getElementById(targetId);
  if (!target) return;
  if (target instanceof HTMLDetailsElement) {
    target.open = true;
    target.scrollIntoView();
    const summary = target.querySelector("summary");
    if (summary instanceof HTMLElement) {
      summary.focus({ preventScroll: true });
    }
    return;
  }
  target.scrollIntoView();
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
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedProject);

  useEffect(() => {
    const syncFromHash = () => {
      const { studyId, targetId } = resolveStudyHash(window.location.hash, projectStudies, [
        "project/",
      ]);
      setSelectedId(studyId);
      if (targetId) {
        requestAnimationFrame(() => revealTargetElement(targetId));
      } else if (studyId) {
        requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
      }
    };
    window.addEventListener("hashchange", syncFromHash);
    if (window.location.hash) syncFromHash();
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const visibleFeatured =
    filter === "all" ? featuredEntries : featuredEntries.filter((entry) => entry.type === filter);
  const visibleArchive =
    filter === "all"
      ? allArchiveEntries
      : allArchiveEntries.filter((entry) => entry.type === filter);

  const activeStudy = selectedId
    ? projectStudies.find((study) => study.id === selectedId)
    : undefined;

  return (
    <PageLayout
      current="projetos"
      afterMain={activeStudy ? <CaseNextStrip next={activeStudy.next} /> : null}
    >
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

      {projectStudies.map((study) => (
        <CaseStudyView
          key={study.id}
          study={study}
          active={selectedId === study.id}
          className="project-detail"
        />
      ))}
    </PageLayout>
  );
}
