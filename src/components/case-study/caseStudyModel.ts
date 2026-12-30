import caseStudySource from "../../content/case-study.md" with { type: "text" };
import type { WorkCase } from "../../content/trabalhos";
import type { Project } from "../projects/ProjectCard";
import { slugify } from "../shared/contentFormat";
import type { WebsiteShowcaseData } from "../website-showcase";
import type {
  CaseChapter,
  CaseStudyChapter,
  CaseStudyCopy,
  CaseStudyData,
  ProjectCaseDetail,
} from "./caseStudyTypes";

export type PortfolioStudy = CaseStudyData | WebsiteShowcaseData;

import { parseCaseStudyCopy } from "./parseProjectCase";

export const CASE_STUDY_COPY: Readonly<CaseStudyCopy> = Object.freeze(
  parseCaseStudyCopy(caseStudySource),
);

const PROVENANCE_HEADING_PATTERN =
  /^(sobre este relato|origem e refer[eê]ncias|refer[eê]ncias|references)/i;

function padIndex(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function splitTitle(title: string): { lead: string; emphasis?: string } {
  const colonIndex = title.indexOf(":");
  if (colonIndex > 0) {
    return {
      lead: title.slice(0, colonIndex + 1).trim(),
      emphasis: title.slice(colonIndex + 1).trim(),
    };
  }
  const words = title.trim().split(/\s+/);
  if (words.length >= 2) {
    return {
      lead: words[0] ?? title,
      emphasis: words.slice(1).join(" "),
    };
  }
  return { lead: title };
}

export function buildProjectCaseStudy(
  project: Project,
  options: {
    detail?: ProjectCaseDetail;
    nextProject?: Project;
    copy?: CaseStudyCopy;
  } = {},
): CaseStudyData {
  const { detail, nextProject, copy = CASE_STUDY_COPY } = options;
  const fallbackSplit = splitTitle(project.title);

  const rawChapters: CaseChapter[] = detail?.chapters ?? [
    {
      id: "contexto",
      tocLabel: copy.defaultContextChapterLabel,
      eyebrow: `01 / ${copy.defaultContextChapterLabel}`,
      title: project.title,
      body: project.context,
    },
    {
      id: "abordagem",
      tocLabel: copy.defaultApproachChapterLabel,
      eyebrow: `02 / ${copy.defaultApproachChapterLabel}`,
      title: project.badge || project.title,
      body: project.approach,
      link: project.url
        ? { label: copy.defaultGithubLabel, href: project.url, external: true }
        : undefined,
    },
  ];

  const primaryAction =
    detail?.primaryAction ??
    (project.url
      ? { label: copy.defaultGithubLabel, href: project.url, external: true }
      : undefined);

  const endPrimaryAction = primaryAction
    ? {
        ...primaryAction,
        label: detail?.endPrimaryLabel ?? primaryAction.label,
      }
    : undefined;

  return {
    id: project.id,
    backHref: "#projetos",
    backLabel: copy.backToProjectsLabel,
    category:
      detail?.category ??
      [project.badge || copy.defaultProjectLabel, project.year].filter(Boolean).join(" · "),
    titleLead: detail?.titleLead ?? fallbackSplit.lead,
    titleEmphasis: detail?.titleEmphasis ?? fallbackSplit.emphasis,
    lead: detail?.lead ?? project.description,
    art: project.art ?? "workstation",
    tint: project.tint,
    artworkAlt: detail?.artworkAlt ?? "",
    primaryAction,
    secondaryAction: detail?.secondaryAction,
    endPrimaryAction,
    overview: detail?.overview ?? [
      { label: copy.defaultProjectLabel, value: project.summary },
      { label: copy.defaultRoleLabel, value: project.context },
      { label: copy.defaultDeliveryLabel, value: project.approach },
      { label: copy.defaultTechLabel, value: project.tags.join(", ") },
    ],
    metrics: detail?.metrics,
    chapters: rawChapters.map((chapter, index) => ({
      ...chapter,
      numberLabel: padIndex(index),
      sectionId: `${project.id}-${chapter.id}`,
    })),
    endMeta:
      detail?.endMeta ??
      ([project.badge, project.year].filter(Boolean).join(" · ") || project.title),
    next:
      nextProject && nextProject.id !== project.id
        ? {
            eyebrow: copy.nextProjectLabel,
            title: nextProject.title,
            description: nextProject.description,
            href: `#${nextProject.id}`,
          }
        : undefined,
  };
}

function extractWorkTitle(markdown: string): { title: string; rest: string } {
  const lines = markdown.trim().split("\n");
  const titleIndex = lines.findIndex((line) => /^#\s+/.test(line.trim()));
  if (titleIndex === -1) return { title: "", rest: markdown.trim() };
  const title = (lines[titleIndex] ?? "").replace(/^#\s+/, "").trim();
  const rest = [...lines.slice(0, titleIndex), ...lines.slice(titleIndex + 1)].join("\n").trim();
  return { title, rest };
}

export function buildWorkCaseStudy(
  work: WorkCase,
  options: {
    nextWork?: WorkCase;
    copy?: CaseStudyCopy;
  } = {},
): CaseStudyData {
  const { nextWork, copy = CASE_STUDY_COPY } = options;
  const { title, rest } = extractWorkTitle(work.content);
  const parts = rest.split(/\n(?=##\s+)/);
  const introMarkdown = (parts[0] ?? "").trim();
  const sectionBlocks = parts.slice(1).map((block) => {
    const [headingLine = "", ...bodyLines] = block.split("\n");
    return {
      heading: headingLine.replace(/^##\s+/, "").trim(),
      body: bodyLines.join("\n").trim(),
    };
  });

  const chapters: CaseStudyChapter[] = [];
  const usedIds = new Set<string>();
  const uniqueSlug = (raw: string, fallback: string) => {
    const base = slugify(raw) || fallback;
    let candidate = base;
    let count = 2;
    while (usedIds.has(candidate)) {
      candidate = `${base}-${count}`;
      count += 1;
    }
    usedIds.add(candidate);
    return candidate;
  };

  if (introMarkdown && !introMarkdown.startsWith("## ")) {
    const idx = chapters.length;
    const numberLabel = padIndex(idx);
    const id = uniqueSlug(copy.defaultContextChapterLabel, "contexto");
    chapters.push({
      id,
      sectionId: `${work.id}-${id}`,
      numberLabel,
      tocLabel: copy.defaultContextChapterLabel,
      eyebrow: `${numberLabel} / ${copy.defaultContextChapterLabel}`,
      title: title || copy.defaultContextChapterLabel,
      body: introMarkdown,
    });
  }

  for (const section of sectionBlocks) {
    const idx = chapters.length;
    const numberLabel = padIndex(idx);
    const id = uniqueSlug(section.heading, `secao-${idx + 1}`);
    const isProvenance = PROVENANCE_HEADING_PATTERN.test(section.heading);
    chapters.push({
      id,
      sectionId: `${work.id}-${id}`,
      numberLabel,
      tocLabel: section.heading,
      eyebrow: `${numberLabel} / ${section.heading}`,
      title: section.heading,
      body: section.body,
      provenanceSummary: isProvenance ? section.heading : undefined,
    });
  }

  const titleParts = splitTitle(title || work.id);
  const nextTitle = nextWork ? extractWorkTitle(nextWork.content).title || nextWork.id : "";
  const primaryAction = work.liveUrl
    ? {
        label: work.liveLabel ?? copy.defaultVisitSiteLabel,
        href: work.liveUrl,
        external: true,
      }
    : undefined;

  return {
    id: work.id,
    backHref: "#projetos",
    backLabel: copy.backToProjectsLabel,
    category: [work.category || copy.defaultWorkCategory, work.period].filter(Boolean).join(" · "),
    titleLead: titleParts.lead,
    titleEmphasis: titleParts.emphasis,
    lead: work.summary,
    art: work.art,
    tint: work.tint,
    artworkAlt: work.artworkAlt ?? "",
    fallbackStack: work.stack,
    fallbackTitle: title || work.id,
    primaryAction,
    endPrimaryAction: primaryAction,
    overview: [
      { label: copy.defaultProjectLabel, value: work.project || work.summary },
      { label: copy.defaultRoleLabel, value: work.role || copy.defaultWorkRole },
      { label: copy.defaultDeliveryLabel, value: work.delivery || work.summary },
      { label: copy.defaultTechLabel, value: work.stack },
    ],
    chapters,
    endMeta: [work.category || copy.defaultWorkCategory, work.period].filter(Boolean).join(" · "),
    next:
      nextWork && nextWork.id !== work.id
        ? {
            eyebrow: copy.nextWorkLabel,
            title: nextTitle,
            description: nextWork.summary,
            href: `#${nextWork.id}`,
          }
        : undefined,
  };
}

export function resolveStudyHash(
  rawHash: string,
  studies: readonly PortfolioStudy[],
  prefixes: readonly string[] = [],
): { studyId: string | null; targetId: string | null } {
  const cleaned = decodeURIComponent(rawHash.replace(/^#/, ""));
  if (!cleaned) return { studyId: null, targetId: null };

  let normalized = cleaned;
  for (const prefix of prefixes) {
    if (normalized.startsWith(prefix)) {
      normalized = normalized.slice(prefix.length);
      break;
    }
  }

  for (const study of studies) {
    if (normalized === study.id) {
      return { studyId: study.id, targetId: null };
    }
    if (study.template === "website" && normalized === study.summarySectionId) {
      return { studyId: study.id, targetId: study.summarySectionId };
    }
    for (const chapter of study.chapters) {
      if (normalized === chapter.sectionId) {
        return { studyId: study.id, targetId: chapter.sectionId };
      }
      if ("demo" in chapter && chapter.demo && normalized === chapter.demo.id) {
        return { studyId: study.id, targetId: chapter.demo.id };
      }
    }
  }

  return { studyId: null, targetId: null };
}
