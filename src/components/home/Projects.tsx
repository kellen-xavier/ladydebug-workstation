import projectsSource from "../../content/projetos.md" with { type: "text" };
import { pageHref } from "../../content/site";
import { isProjectArtKind } from "../projects/ProjectArt";
import { type Project, ProjectCard, type ProjectType } from "../projects/ProjectCard";
import { frontmatter, keyValue, sections } from "../shared/contentFormat";
import type { ThumbColor } from "../shared/MiniWindowThumb";

const validTypes = new Set<ProjectType>(["software", "quality", "study"]);
const validColors = new Set<ThumbColor>(["rose", "green", "sand", "plum"]);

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
      art: isProjectArtKind(fields.arte) ? fields.arte : undefined,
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
      title: meta.title ?? "",
      seeAllLabel: meta.seeAllLabel ?? "Ver todos",
    },
  };
}

export const { projects, projectSection } = parseProjects(projectsSource);

/** Renders the featured 3-card project deck panel on the Home page. */
export function Projects({ limit = 3 }: { limit?: number }) {
  return (
    <section
      className="projects projects--preview home-panel"
      id="projetos"
      aria-labelledby="projects-title"
    >
      <div className="section-head section-head--deck">
        <div>
          <h2 id="projects-title">{projectSection.title}</h2>
        </div>
        <a className="more-link" href={pageHref.projetos}>
          {projectSection.seeAllLabel}
        </a>
      </div>
      <div className="deck">
        {projects.slice(0, limit).map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}
