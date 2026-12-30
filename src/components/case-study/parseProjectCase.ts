import { frontmatter, keyValue, slugify } from "../shared/contentFormat";
import type {
  CaseAction,
  CaseChapter,
  CaseDemo,
  CaseFlowStep,
  CaseMetric,
  CaseOverviewItem,
  CasePanel,
  CaseStudyCopy,
  ProjectCaseDetail,
} from "./caseStudyTypes";

const REQUIRED_COPY_KEYS: readonly (keyof CaseStudyCopy)[] = [
  "backToProjectsLabel",
  "backToWorkLabel",
  "overviewHeading",
  "tocAriaLabel",
  "tocHeading",
  "nextProjectLabel",
  "nextWorkLabel",
  "defaultProjectLabel",
  "defaultRoleLabel",
  "defaultDeliveryLabel",
  "defaultTechLabel",
  "defaultContextChapterLabel",
  "defaultApproachChapterLabel",
  "defaultWorkCategory",
  "defaultWorkRole",
  "defaultGithubLabel",
  "defaultVisitSiteLabel",
];

const STANDALONE_LINK_PATTERN = /^\[([^\]]+)\]\(([^)]+)\)$/;

function isExternalHref(href: string): boolean {
  return href.startsWith("https://") || href.startsWith("http://");
}

function buildAction(label: string, href: string): CaseAction {
  return { label, href, external: isExternalHref(href) };
}

function extractTrailingLink(markdown: string): { body: string; link?: CaseAction } {
  const lines = markdown.trim().split("\n");
  const lastNonEmptyIndex = lines.findLastIndex((line) => line.trim().length > 0);
  if (lastNonEmptyIndex === -1) return { body: "" };

  const match = (lines[lastNonEmptyIndex] ?? "").trim().match(STANDALONE_LINK_PATTERN);
  if (!match?.[1] || !match[2]) {
    return { body: markdown.trim() };
  }

  return {
    body: lines.slice(0, lastNonEmptyIndex).join("\n").trim(),
    link: buildAction(match[1].trim(), match[2].trim()),
  };
}

function parseListPairs(block: string): { key: string; value: string }[] {
  return block
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "))
    .map((line) => keyValue(line.slice(2)));
}

function parseChapterHeading(rawHeading: string): {
  eyebrow: string;
  id: string;
  tocLabel: string;
} {
  const anchorMatch = rawHeading.match(/^(.*?)\s*\{#([^}|]+)(?:\s*\|\s*([^}]+))?\}\s*$/);
  const eyebrow = (anchorMatch?.[1] ?? rawHeading).trim();
  const labelFromEyebrow = eyebrow.replace(/^\d+\s*\/\s*/, "").trim() || eyebrow;
  const id = slugify((anchorMatch?.[2] ?? labelFromEyebrow).trim());
  const tocLabel = (anchorMatch?.[3] ?? labelFromEyebrow).trim();
  return { eyebrow, id, tocLabel };
}

function parseDemoBlock(heading: string, content: string): CaseDemo {
  const idMatch = heading.match(/\{#([^}]+)\}/);
  const id = slugify(idMatch?.[1] ?? "ancora");
  const meta: Record<string, string> = {};
  const paragraphLines: string[] = [];

  for (const rawLine of content.split("\n")) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("- ")) {
      const { key, value } = keyValue(trimmed.slice(2));
      meta[key] = value;
    } else {
      paragraphLines.push(rawLine);
    }
  }

  const paragraphs = paragraphLines
    .join("\n")
    .trim()
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return {
    id,
    triggerLabel: meta.gatilho ?? "",
    summary: meta.titulo ?? "",
    paragraphs,
  };
}

function parsePanelsBlock(
  heading: string,
  content: string,
): { panelsHeading?: string; panels: CasePanel[] } {
  const headingMatch = heading.match(/^Pain[eé]is(?::\s*(.+))?$/i);
  const panelsHeading = headingMatch?.[1]?.trim() || undefined;
  const rawPanels = content
    .trim()
    .split(/\n(?=#####\s+)/)
    .filter((chunk) => chunk.trim().startsWith("##### "));

  const panels: CasePanel[] = rawPanels.map((chunk) => {
    const [titleLine = "", ...restLines] = chunk.split("\n");
    const rawSummary = titleLine.replace(/^#####\s+/, "").trim();
    const defaultOpen = /\[open\]\s*$/i.test(rawSummary);
    const summary = rawSummary.replace(/\s*\[open\]\s*$/i, "").trim();
    const { body, link } = extractTrailingLink(restLines.join("\n"));
    return {
      summary,
      body,
      defaultOpen,
      ...(link ? { link } : {}),
    };
  });

  return { panelsHeading, panels };
}

function parseChapter(rawHeading: string, rawBody: string): CaseChapter {
  const { eyebrow, id, tocLabel } = parseChapterHeading(rawHeading);
  const { body: withoutTrailingLink, link } = extractTrailingLink(rawBody);

  const lines = withoutTrailingLink.split("\n");
  const titleIndex = lines.findIndex((line) => /^###\s+/.test(line.trim()));
  const title =
    titleIndex >= 0 ? (lines[titleIndex] ?? "").replace(/^###\s+/, "").trim() : tocLabel;
  const remaining =
    titleIndex >= 0
      ? [...lines.slice(0, titleIndex), ...lines.slice(titleIndex + 1)].join("\n").trim()
      : withoutTrailingLink;

  const subBlocks = remaining.split(/\n(?=####\s+)/);
  const body = (subBlocks[0] ?? "").trim();

  let flow: CaseFlowStep[] | undefined;
  let demo: CaseDemo | undefined;
  let panelsHeading: string | undefined;
  let panels: CasePanel[] | undefined;

  for (const subBlock of subBlocks.slice(1)) {
    const [subHeadingLine = "", ...subContentLines] = subBlock.split("\n");
    const subHeading = subHeadingLine.replace(/^####\s+/, "").trim();
    const subContent = subContentLines.join("\n").trim();

    if (/^Fluxo$/i.test(subHeading)) {
      flow = parseListPairs(subContent).map(({ key, value }) => ({ title: key, detail: value }));
    } else if (/^Demo\b/i.test(subHeading)) {
      demo = parseDemoBlock(subHeading, subContent);
    } else if (/^Pain[eé]is\b/i.test(subHeading)) {
      const parsed = parsePanelsBlock(subHeading, subContent);
      panelsHeading = parsed.panelsHeading;
      panels = parsed.panels;
    }
  }

  return {
    id,
    tocLabel,
    eyebrow,
    title,
    body,
    ...(flow ? { flow } : {}),
    ...(demo ? { demo } : {}),
    ...(panelsHeading ? { panelsHeading } : {}),
    ...(panels ? { panels } : {}),
    ...(link ? { link } : {}),
  };
}

export function parseCaseStudyCopy(source: string): CaseStudyCopy {
  const { meta } = frontmatter(source);
  const result: Record<string, string> = {};

  for (const key of REQUIRED_COPY_KEYS) {
    const value = meta[key];
    if (!value) {
      throw new Error(`Missing case study copy key: ${key}`);
    }
    result[key] = value;
  }

  return result as CaseStudyCopy;
}

export function parseProjectCaseMarkdown(source: string, projectId: string): ProjectCaseDetail {
  const { meta, body } = frontmatter(source);
  const requiredFields = [
    "category",
    "titleLead",
    "lead",
    "artworkAlt",
    "primaryLabel",
    "primaryHref",
    "endMeta",
  ] as const;

  for (const field of requiredFields) {
    if (!meta[field]) {
      throw new Error(`Missing project case metadata: ${projectId} (${field})`);
    }
  }

  const rawSections = body
    .trim()
    .split(/\n(?=##\s+)/)
    .filter((chunk) => chunk.trim().startsWith("## "));

  const overview: CaseOverviewItem[] = [];
  let metrics: CaseMetric[] | undefined;
  const chapters: CaseChapter[] = [];

  for (const section of rawSections) {
    const [headingLine = "", ...bodyLines] = section.split("\n");
    const heading = headingLine.replace(/^##\s+/, "").trim();
    const sectionBody = bodyLines.join("\n").trim();

    if (/^Vis[aã]o geral$/i.test(heading)) {
      for (const { key, value } of parseListPairs(sectionBody)) {
        overview.push({ label: key, value });
      }
    } else if (/^Indicadores$/i.test(heading)) {
      metrics = parseListPairs(sectionBody).map(({ key, value }) => ({ value: key, label: value }));
    } else {
      chapters.push(parseChapter(heading, sectionBody));
    }
  }

  const primaryAction = buildAction(meta.primaryLabel ?? "", meta.primaryHref ?? "");
  const secondaryAction =
    meta.secondaryLabel && meta.secondaryHref
      ? buildAction(meta.secondaryLabel, meta.secondaryHref)
      : undefined;

  return {
    category: meta.category ?? "",
    titleLead: meta.titleLead ?? "",
    titleEmphasis: meta.titleEmphasis || undefined,
    lead: meta.lead ?? "",
    artworkAlt: meta.artworkAlt ?? "",
    primaryAction,
    secondaryAction,
    endPrimaryLabel: meta.endPrimaryLabel || undefined,
    overview,
    metrics,
    chapters,
    endMeta: meta.endMeta ?? "",
  };
}
