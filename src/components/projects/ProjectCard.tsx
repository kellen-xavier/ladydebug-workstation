import { pageHref, site } from "../../content/site";
import { ClickSpark } from "../shared/ClickSpark";
import { MiniWindowThumb, type ThumbColor } from "../shared/MiniWindowThumb";
import { ProjectArt, type ProjectArtKind } from "./ProjectArt";

export type ProjectType = "software" | "quality" | "study";

export type Project = {
  id: string;
  title: string;
  type: ProjectType;
  color: ThumbColor;
  art?: ProjectArtKind;
  tint?: string;
  year?: string;
  featured: boolean;
  file: string;
  preview: string[];
  icon: string;
  badge: string;
  summary: string;
  description: string;
  context: string;
  approach: string;
  tags: string[];
  url: string;
};

export function ProjectCard({ project }: { project: Project }) {
  const detailHref = `${pageHref.projetos}#${project.id}`;

  return (
    <ClickSpark className="card deck-card">
      {project.art ? (
        <ProjectArt kind={project.art} tint={project.tint} />
      ) : (
        <MiniWindowThumb color={project.color} file={project.file} preview={project.preview} />
      )}
      <div className="deck-copy">
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <a className="more-link case-link" href={detailHref}>
          {site.projectCaseLabel.replace(/\s*→$/, "")}
        </a>
      </div>
    </ClickSpark>
  );
}
