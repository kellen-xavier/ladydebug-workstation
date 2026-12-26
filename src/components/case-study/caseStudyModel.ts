import caseStudySource from "../../content/case-study.md" with { type: "text" };
import {
  type CaseAction,
  type CaseChapter,
  type CaseMetric,
  type CaseOverviewItem,
  projectCaseDetails,
} from "../../content/projetos";
import type { WorkCase } from "../../content/trabalhos";
import type { ProjectArtKind } from "../projects/ProjectArt";
import type { Project } from "../projects/ProjectCard";
import { frontmatter } from "../shared/contentFormat";

const { meta } = frontmatter(caseStudySource);

export const caseStudyCopy = {
  backToProjectsLabel: meta.backToProjectsLabel ?? "← Voltar aos projetos",
  backToWorkLabel: meta.backToWorkLabel ?? "← Voltar aos trabalhos",
  savePdfTopLabel: meta.savePdfTopLabel ?? "Salvar em PDF",
  savePdfEndLabel: meta.savePdfEndLabel ?? "Salvar estudo em PDF",
  overviewHeading: meta.overviewHeading ?? "Visão geral",
  tocAriaLabel: meta.tocAriaLabel ?? "Índice",
  tocHeading: meta.tocHeading ?? "Neste estudo",
  nextProjectLabel: meta.nextProjectLabel ?? "Próximo projeto",
  nextWorkLabel: meta.nextWorkLabel ?? "Próximo trabalho",
  defaultProjectLabel: meta.defaultProjectLabel ?? "Projeto",
  defaultRoleLabel: meta.defaultRoleLabel ?? "Minha atuação",
  defaultDeliveryLabel: meta.defaultDeliveryLabel ?? "Entrega",
  defaultTechLabel: meta.defaultTechLabel ?? "Tecnologias",
  defaultContextChapterLabel: meta.defaultContextChapterLabel ?? "Contexto",
  defaultWorkCategory: meta.defaultWorkCategory ?? "Estudo de caso",
  defaultWorkRole: meta.defaultWorkRole ?? "Engenharia de software e qualidade",
};

export type CaseNextItem = {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  external?: boolean;
};

export type CaseStudyChapter = CaseChapter & {
  sectionId: string;
  numberLabel: string;
  provenanceSummary?: string;
};

export type CaseStudyData = {
  id: string;
  backHref: string;
  backLabel: string;
  category: string;
  titleLead: string;
  titleEmphasis?: string;
  lead: string;
  art?: ProjectArtKind;
  tint?: string;
  artworkAlt?: string;
  fallbackStack?: string;
  fallbackTitle?: string;
  primaryAction?: CaseAction;
  secondaryAction?: CaseAction;
  endPrimaryAction?: CaseAction;
  overview: CaseOverviewItem[];
  metrics?: CaseMetric[];
  chapters: CaseStudyChapter[];
  endMeta: string;
  next?: CaseNextItem;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function padIndex(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function splitTitle(title: string): { lead: string; emphasis?: string } {
  const colonIndex = title.indexOf(":");
  if (colonIndex > 0) {
    return {
      lead: `${title.slice(0, colonIndex + 1).trim()}`,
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

export function buildProjectCaseStudy(project: Project, nextProject?: Project): CaseStudyData {
  const detail = projectCaseDetails[project.id];
  const fallbackSplit = splitTitle(project.title);
  const rawChapters: CaseChapter[] = detail?.chapters ?? [
    {
      id: "contexto",
      tocLabel: caseStudyCopy.defaultContextChapterLabel,
      eyebrow: `01 / ${caseStudyCopy.defaultContextChapterLabel}`,
      title: project.title,
      body: project.context,
    },
    {
      id: "abordagem",
      tocLabel: "Abordagem",
      eyebrow: "02 / Abordagem",
      title: project.badge || project.title,
      body: project.approach,
      link: project.url
        ? { label: "Ver no GitHub ↗", href: project.url, external: true }
        : undefined,
    },
  ];

  const primaryAction =
    detail?.primaryAction ??
    (project.url ? { label: "Ver no GitHub ↗", href: project.url, external: true } : undefined);

  const endPrimaryAction = primaryAction
    ? {
        ...primaryAction,
        label: detail?.endPrimaryLabel ?? primaryAction.label,
      }
    : undefined;

  return {
    id: project.id,
    backHref: "#projetos",
    backLabel: caseStudyCopy.backToProjectsLabel,
    category:
      detail?.category ??
      [project.badge || caseStudyCopy.defaultProjectLabel, project.year]
        .filter(Boolean)
        .join(" · "),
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
      { label: caseStudyCopy.defaultProjectLabel, value: project.summary },
      { label: caseStudyCopy.defaultRoleLabel, value: project.context },
      { label: caseStudyCopy.defaultDeliveryLabel, value: project.approach },
      { label: caseStudyCopy.defaultTechLabel, value: project.tags.join(", ") },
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
            eyebrow: caseStudyCopy.nextProjectLabel,
            title: nextProject.title,
            description: nextProject.description,
            href: `#${nextProject.id}`,
          }
        : undefined,
  };
}

const provenanceHeadingPattern =
  /^(sobre este relato|origem e refer[eê]ncias|refer[eê]ncias|references)/i;

function extractWorkTitle(markdown: string): { title: string; rest: string } {
  const lines = markdown.trim().split("\n");
  const titleIndex = lines.findIndex((line) => /^#\s+/.test(line.trim()));
  if (titleIndex === -1) return { title: "", rest: markdown.trim() };
  const title = (lines[titleIndex] ?? "").replace(/^#\s+/, "").trim();
  const rest = [...lines.slice(0, titleIndex), ...lines.slice(titleIndex + 1)].join("\n").trim();
  return { title, rest };
}

export function buildWorkCaseStudy(work: WorkCase, nextWork?: WorkCase): CaseStudyData {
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
    const id = uniqueSlug(caseStudyCopy.defaultContextChapterLabel, "contexto");
    chapters.push({
      id,
      sectionId: `${work.id}-${id}`,
      numberLabel,
      tocLabel: caseStudyCopy.defaultContextChapterLabel,
      eyebrow: `${numberLabel} / ${caseStudyCopy.defaultContextChapterLabel}`,
      title: title || caseStudyCopy.defaultContextChapterLabel,
      body: introMarkdown,
    });
  }

  for (const section of sectionBlocks) {
    const idx = chapters.length;
    const numberLabel = padIndex(idx);
    const id = uniqueSlug(section.heading, `secao-${idx + 1}`);
    const isProvenance = provenanceHeadingPattern.test(section.heading);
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
        label: work.liveLabel ?? "Visitar site ↗",
        href: work.liveUrl,
        external: true,
      }
    : undefined;

  return {
    id: work.id,
    backHref: "#pratica",
    backLabel: caseStudyCopy.backToWorkLabel,
    category: [work.category || caseStudyCopy.defaultWorkCategory, work.period]
      .filter(Boolean)
      .join(" · "),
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
      { label: caseStudyCopy.defaultProjectLabel, value: work.project || work.summary },
      { label: caseStudyCopy.defaultRoleLabel, value: work.role || caseStudyCopy.defaultWorkRole },
      { label: caseStudyCopy.defaultDeliveryLabel, value: work.delivery || work.summary },
      { label: caseStudyCopy.defaultTechLabel, value: work.stack },
    ],
    chapters,
    endMeta: [work.category || caseStudyCopy.defaultWorkCategory, work.period]
      .filter(Boolean)
      .join(" · "),
    next:
      nextWork && nextWork.id !== work.id
        ? {
            eyebrow: caseStudyCopy.nextWorkLabel,
            title: nextTitle,
            description: nextWork.summary,
            href: `#${nextWork.id}`,
          }
        : undefined,
  };
}

export function resolveStudyHash(
  rawHash: string,
  studies: readonly CaseStudyData[],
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
    for (const chapter of study.chapters) {
      if (normalized === chapter.sectionId) {
        return { studyId: study.id, targetId: chapter.sectionId };
      }
      if (chapter.demo && normalized === chapter.demo.id) {
        return { studyId: study.id, targetId: chapter.demo.id };
      }
    }
  }

  return { studyId: null, targetId: null };
}
