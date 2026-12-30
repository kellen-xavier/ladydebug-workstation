import type { CaseAction, CaseOverviewItem } from "../case-study/caseStudyTypes";
import { frontmatter, type MarkdownSection, markdownSections } from "../shared/contentFormat";
import {
  isExternalHref,
  parseMarkdownImage,
  splitParagraphs,
  unwrapHref,
} from "./markdownPrimitives";
import { parseChapterSection } from "./parseChapter";
import {
  classifyShowcaseSection,
  collectGalleryShots,
  parseBreakSection,
  parseKeyValuePairs,
  parseScopeSection,
  parseStageSection,
  parseTimelineSection,
} from "./parseWebsiteSections";
import type {
  WebsiteBreak,
  WebsiteChapter,
  WebsiteDocument,
  WebsiteMilestone,
  WebsiteRole,
  WebsiteScope,
  WebsiteStage,
} from "./websiteShowcaseTypes";

export type RequiredShowcaseMetadata = {
  category: string;
  titleLead: string;
  lead: string;
  endMeta: string;
};

type ParsedDocumentSections = {
  readonly coverImage?: string;
  readonly summary: readonly CaseOverviewItem[];
  readonly scope?: WebsiteScope;
  readonly stage?: WebsiteStage;
  readonly leadParagraphs: readonly string[];
  readonly breakBanner?: WebsiteBreak;
  readonly chapters: readonly WebsiteChapter[];
  readonly roles: readonly WebsiteRole[];
  readonly timeline: readonly WebsiteMilestone[];
};

const EMPTY_SECTIONS: ParsedDocumentSections = {
  summary: [],
  leadParagraphs: [],
  chapters: [],
  roles: [],
  timeline: [],
};

function readRequiredField(
  meta: Readonly<Record<string, string>>,
  field: keyof RequiredShowcaseMetadata,
  studyId: string,
): string {
  const value = meta[field]?.trim();
  if (!value) {
    throw new Error(`Missing website showcase metadata: ${studyId} (${field})`);
  }
  return value;
}

export function parseRequiredMetadata(
  meta: Readonly<Record<string, string>>,
  studyId: string,
): RequiredShowcaseMetadata {
  return {
    category: readRequiredField(meta, "category", studyId),
    titleLead: readRequiredField(meta, "titleLead", studyId),
    lead: readRequiredField(meta, "lead", studyId),
    endMeta: readRequiredField(meta, "endMeta", studyId),
  };
}

export function parseLiveAction(meta: Readonly<Record<string, string>>): CaseAction | undefined {
  const rawUrl = meta.liveUrl?.trim();
  const label = meta.liveLabel?.trim();
  if (!rawUrl && !label) return undefined;
  if (!rawUrl) {
    throw new Error("Missing website showcase metadata: liveUrl is required when liveLabel is set");
  }
  if (!label) {
    throw new Error("Missing website showcase metadata: liveLabel is required when liveUrl is set");
  }
  const href = unwrapHref(rawUrl);
  return { label, href, external: isExternalHref(href) };
}

function reduceSection(
  current: ParsedDocumentSections,
  section: MarkdownSection,
  meta: Readonly<Record<string, string>>,
  studyId: string,
): ParsedDocumentSections {
  switch (classifyShowcaseSection(section.heading)) {
    case "cover":
      return { ...current, coverImage: parseMarkdownImage(section.body)?.src };
    case "summary":
      return {
        ...current,
        summary: [
          ...current.summary,
          ...parseKeyValuePairs(section.body, (label, value) => ({ label, value })),
        ],
      };
    case "scope":
      return { ...current, scope: parseScopeSection(section.body, meta) };
    case "stage":
      return { ...current, stage: parseStageSection(section.body) };
    case "lead":
      return {
        ...current,
        leadParagraphs: [...current.leadParagraphs, ...splitParagraphs(section.body)],
      };
    case "break":
      return { ...current, breakBanner: parseBreakSection(section.body) };
    case "roles":
      return {
        ...current,
        roles: [
          ...current.roles,
          ...parseKeyValuePairs(section.body, (title, description) => ({ title, description })),
        ],
      };
    case "timeline":
      return { ...current, timeline: parseTimelineSection(section.body) };
    case "chapter":
      return {
        ...current,
        chapters: [
          ...current.chapters,
          parseChapterSection(section.heading, section.body, studyId),
        ],
      };
    case "unknown":
      throw new Error(`Unknown website showcase section in ${studyId}: ${section.heading}`);
  }
}

export function parseWebsiteDocument(source: string, studyId: string): WebsiteDocument {
  const { meta, body } = frontmatter(source);
  const required = parseRequiredMetadata(meta, studyId);
  const parsed = markdownSections(body).reduce(
    (state, section) => reduceSection(state, section, meta, studyId),
    EMPTY_SECTIONS,
  );

  const breakBanner = parsed.breakBanner
    ? {
        ...parsed.breakBanner,
        phrase: parsed.breakBanner.phrase ?? (meta.breakPhrase || undefined),
      }
    : undefined;

  return {
    id: studyId,
    ...required,
    titleEmphasis: meta.titleEmphasis || undefined,
    coverImage: parsed.coverImage,
    artName: meta.art || undefined,
    tint: meta.tint || undefined,
    summary: [...parsed.summary],
    scope: parsed.scope,
    stage: parsed.stage,
    leadParagraphs: [...parsed.leadParagraphs],
    processLabel: meta.processLabel || undefined,
    processHeading: meta.processHeading || undefined,
    breakPhrase: meta.breakPhrase || undefined,
    breakBanner,
    chapters: [...parsed.chapters],
    rolesHeading: meta.rolesHeading || undefined,
    roles: [...parsed.roles],
    timelineHeading: meta.timelineHeading || undefined,
    timeline: [...parsed.timeline],
    liveAction: parseLiveAction(meta),
    galleryShots: collectGalleryShots(parsed.stage, parsed.chapters, breakBanner?.photos),
  };
}
