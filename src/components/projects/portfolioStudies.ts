import type { WorkCase } from "../../content/trabalhos";
import {
  buildProjectCaseStudy,
  buildWorkCaseStudy,
  type PortfolioStudy,
} from "../case-study/caseStudyModel";
import type { CaseNextItem, CaseStudyCopy } from "../case-study/caseStudyTypes";
import {
  buildWebsiteShowcase,
  isWebsiteTemplate,
  parseWebsiteDocument,
  type WebsiteShowcaseCopy,
} from "../website-showcase";
import type { Project } from "./ProjectCard";
import type { ProjectCaseEntry } from "./projectCaseRegistry";

export type UnifiedStudiesParams = {
  projects: readonly Project[];
  projectEntries: ReadonlyMap<string, ProjectCaseEntry>;
  workCases: readonly WorkCase[];
  caseCopy: CaseStudyCopy;
  websiteCopy: WebsiteShowcaseCopy;
};

type StudyTarget = {
  id: string;
  title: string;
  description: string;
  source: "project" | "work";
};

function extractWorkTitle(markdown: string, fallback: string): string {
  const heading = markdown
    .trim()
    .split("\n")
    .find((line) => /^#\s+/.test(line.trim()));
  return heading ? heading.replace(/^#\s+/, "").trim() : fallback;
}

function buildNextItem(
  currentId: string,
  nextTarget: StudyTarget | undefined,
  labels: { project: string; work: string },
): CaseNextItem | undefined {
  if (!nextTarget || nextTarget.id === currentId) return undefined;
  return {
    eyebrow: nextTarget.source === "project" ? labels.project : labels.work,
    title: nextTarget.title,
    description: nextTarget.description,
    href: `#${nextTarget.id}`,
  };
}

export function buildUnifiedStudies(params: UnifiedStudiesParams): PortfolioStudy[] {
  const { projects, projectEntries, workCases, caseCopy, websiteCopy } = params;

  const targets: StudyTarget[] = [
    ...projects.map((project) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      source: "project" as const,
    })),
    ...workCases.map((work) => ({
      id: work.id,
      title: extractWorkTitle(work.content, work.id),
      description: work.summary,
      source: "work" as const,
    })),
  ];

  const nextTargetFor = (index: number): StudyTarget | undefined =>
    targets.length > 1 ? targets[(index + 1) % targets.length] : undefined;

  const projectStudies: PortfolioStudy[] = projects.map((project, index) => {
    const next = buildNextItem(project.id, nextTargetFor(index), {
      project: websiteCopy.nextProjectLabel,
      work: websiteCopy.nextWorkLabel,
    });
    const entry = projectEntries.get(project.id);
    if (entry?.kind === "website") {
      return buildWebsiteShowcase(entry.document, {
        backHref: "#projetos",
        copy: websiteCopy,
        art: project.art,
        tint: project.tint,
        next,
      });
    }
    const study = buildProjectCaseStudy(project, {
      detail: entry?.detail,
      copy: caseCopy,
    });
    return { ...study, next };
  });

  const workStudies: PortfolioStudy[] = workCases.map((work, index) => {
    const targetIndex = projects.length + index;
    const next = buildNextItem(work.id, nextTargetFor(targetIndex), {
      project: websiteCopy.nextProjectLabel,
      work: websiteCopy.nextWorkLabel,
    });
    if (work.rawSource && isWebsiteTemplate(work.rawSource)) {
      const document = parseWebsiteDocument(work.rawSource, work.id);
      return buildWebsiteShowcase(document, {
        backHref: "#projetos",
        backLabel: websiteCopy.backToProjectsLabel,
        copy: websiteCopy,
        art: work.art,
        tint: work.tint,
        next,
      });
    }
    const study = buildWorkCaseStudy(work, { copy: caseCopy });
    return { ...study, next };
  });

  return [...projectStudies, ...workStudies];
}
