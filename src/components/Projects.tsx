import projectsSource from "../content/projetos.md" with { type: "text" };
import { links, pageHref } from "../content/site";
import { frontmatter, keyValue, sections } from "./contentFormat";
import { ExternalLink } from "./ExternalLink";
import type { ThumbColor } from "./MiniWindowThumb";
import type { ProjectArtKind } from "./ProjectArt";
import { type Project, ProjectCard, type ProjectType } from "./ProjectCard";

const validTypes = new Set<ProjectType>(["software", "quality", "study"]);
const validColors = new Set<ThumbColor>(["rose", "green", "sand", "plum"]);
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

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Reads src/content/projetos.md: front matter (section labels) plus one
 * "## Project name" section with structured metadata for cards and detail views.
 */
function parseProjects(source: string) {
  const { meta, body } = frontmatter(source);
  const projects: Project[] = sections(body).map((section) => {
    const fields: Record<string, string> = {};
    for (const line of section.lines) {
      const { key, value } = keyValue(line);
      fields[key] = value;
    }
    const rawType = (fields.tipo ?? "software") as ProjectType;
    const rawColor = (fields.cor ?? "rose") as ThumbColor;
    const rawArt = fields.arte as ProjectArtKind | undefined;
    const preview = fields.preview
      ? fields.preview
          .split("|")
          .map((line) => line.trim())
          .filter(Boolean)
      : [section.heading];
    return {
      id: fields.id || slugify(section.heading),
      title: section.heading,
      type: validTypes.has(rawType) ? rawType : "software",
      color: validColors.has(rawColor) ? rawColor : "rose",
      art: rawArt && validArts.has(rawArt) ? rawArt : undefined,
      tint: fields.tint || undefined,
      year: fields.ano || undefined,
      featured: fields.destaque === "sim",
      file: fields.arquivo || `${slugify(section.heading)}.md`,
      preview,
      icon: fields.icon ?? "",
      badge: fields.badge ?? "",
      summary: fields.resumo ?? fields.descricao ?? "",
      description: fields.descricao ?? "",
      context: fields.contexto ?? fields.descricao ?? "",
      approach: fields.abordagem ?? fields.descricao ?? "",
      tags: fields.tags ? fields.tags.split("|").map((tag) => tag.trim()) : [],
      url: fields.url ?? "",
    };
  });
  return {
    projects,
    projectSection: {
      eyebrow: meta.eyebrow ?? "",
      title: meta.title ?? "",
      description: meta.description ?? "",
      linkLabel: meta.linkLabel ?? "",
    },
  };
}

export const { projects, projectSection } = parseProjects(projectsSource);

/** Lists open projects; `limit` renders the 3-card Home deck panel. */
export function Projects({
  limit,
  showHeading = true,
  items = projects,
  inPageDetail = false,
}: {
  limit?: number;
  showHeading?: boolean;
  items?: Project[];
  inPageDetail?: boolean;
}) {
  const preview = limit !== undefined;
  const sectionClass = preview
    ? "projects projects--preview home-panel"
    : showHeading
      ? "projects"
      : "projects projects--page";

  return (
    <section
      className={sectionClass}
      id="projetos"
      aria-labelledby={showHeading ? "projects-title" : undefined}
      aria-label={showHeading ? undefined : projectSection.title}
    >
      <div className={preview ? "section-head section-head--deck" : "section-head"}>
        {showHeading && (
          <div>
            <h2 id="projects-title">{projectSection.title}</h2>
          </div>
        )}
        {preview ? (
          <a className="more-link" href={pageHref.projetos}>
            Ver todos
          </a>
        ) : (
          <ExternalLink className="text-link" href={links.repositories}>
            {projectSection.linkLabel}
          </ExternalLink>
        )}
      </div>
      <div className={preview ? "deck" : "grid"}>
        {items.slice(0, limit).map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            headingLevel={showHeading ? 3 : 2}
            inPageDetail={inPageDetail}
            variant={preview ? "deck" : "full"}
          />
        ))}
      </div>
    </section>
  );
}
