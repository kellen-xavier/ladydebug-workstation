import { pageHref, site } from "../content/site";
import { ClickSpark } from "./ClickSpark";
import { MiniWindowThumb, type ThumbColor } from "./MiniWindowThumb";

export type ProjectType = "software" | "quality" | "study";

export type Project = {
  id: string;
  title: string;
  type: ProjectType;
  color: ThumbColor;
  file: string;
  preview: string[];
  icon: string;
  badge: string;
  description: string;
  context: string;
  approach: string;
  tags: string[];
  url: string;
};

export function ProjectCard({
  project,
  headingLevel = 3,
  inPageDetail = false,
}: {
  project: Project;
  headingLevel?: 2 | 3;
  inPageDetail?: boolean;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const detailHref = inPageDetail ? `#${project.id}` : `${pageHref.projetos}#${project.id}`;

  return (
    <ClickSpark className="card project-card">
      <MiniWindowThumb color={project.color} file={project.file} preview={project.preview} />
      <p className="kicker">{project.badge}</p>
      <Heading>{project.title}</Heading>
      <p>{project.description}</p>
      <div className="tags">
        {project.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <a className="text-link case-link" href={detailHref}>
        {site.projectCaseLabel}
      </a>
    </ClickSpark>
  );
}
