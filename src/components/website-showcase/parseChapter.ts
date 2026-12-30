import { slugify } from "../shared/contentFormat";
import { parseMarkdownImage, splitParagraphs, splitTwoLineTitle } from "./markdownPrimitives";
import {
  parseColumnSubBlock,
  parseComparisonSubBlock,
  parseFindingSubBlock,
} from "./parseChapterBlocks";
import type {
  WebsiteChapter,
  WebsiteColumn,
  WebsiteComparisonGroup,
  WebsiteFinding,
  WebsiteShot,
} from "./websiteShowcaseTypes";

const ANCHOR_HEADING_PATTERN = /^(.*?)\s*\{#([^}|]+)(?:\s*\|\s*([^}]+))?\}\s*$/;

export function parseChapterHeading(rawHeading: string): {
  eyebrow: string;
  id: string;
  stepLabel: string;
} {
  const match = rawHeading.match(ANCHOR_HEADING_PATTERN);
  const eyebrow = (match?.[1] ?? rawHeading).trim();
  const fallbackLabel = eyebrow.replace(/^\d+\s*\/\s*/, "").trim() || eyebrow;
  const id = slugify((match?.[2] ?? fallbackLabel).trim());
  const stepLabel = (match?.[3] ?? fallbackLabel).trim();
  return { eyebrow, id, stepLabel };
}

function parseChapterProse(proseChunk: string): {
  introParagraphs: string[];
  closingParagraphs: string[];
  quote?: string;
  figure?: WebsiteShot;
  note?: string;
} {
  const introParagraphs: string[] = [];
  const closingParagraphs: string[] = [];
  let quote: string | undefined;
  let figure: WebsiteShot | undefined;
  let note: string | undefined;

  for (const part of splitParagraphs(proseChunk)) {
    if (part.startsWith("> ")) {
      quote = part
        .split("\n")
        .map((line) => line.replace(/^>\s?/, "").trim())
        .join(" ");
    } else if (/^Nota:\s*/i.test(part)) {
      note = part.replace(/^Nota:\s*/i, "").trim();
    } else {
      const image = parseMarkdownImage(part);
      if (image) {
        figure = image;
      } else if (quote) {
        closingParagraphs.push(part);
      } else {
        introParagraphs.push(part);
      }
    }
  }

  return { introParagraphs, closingParagraphs, quote, figure, note };
}

function splitChapterBody(rawBody: string, fallbackTitle: string) {
  const lines = rawBody.trim().split("\n");
  const titleIndex = lines.findIndex((line) => /^###\s+/.test(line.trim()));
  const rawTitle =
    titleIndex >= 0 ? (lines[titleIndex] ?? "").replace(/^###\s+/, "").trim() : fallbackTitle;
  const remaining =
    titleIndex >= 0
      ? [...lines.slice(0, titleIndex), ...lines.slice(titleIndex + 1)].join("\n").trim()
      : rawBody.trim();

  const rawSubBlocks = remaining.split(/\n(?=####\s+)/);
  const startsWithSubBlock = remaining.startsWith("#### ");
  return {
    rawTitle,
    proseChunk: startsWithSubBlock ? "" : (rawSubBlocks[0] ?? "").trim(),
    subBlocks: startsWithSubBlock ? rawSubBlocks : rawSubBlocks.slice(1),
  };
}

export function parseChapterSection(
  rawHeading: string,
  rawBody: string,
  studyId: string,
): WebsiteChapter {
  const { eyebrow, id, stepLabel } = parseChapterHeading(rawHeading);
  const { rawTitle, proseChunk, subBlocks } = splitChapterBody(rawBody, stepLabel);
  const { titleLead, titleMuted } = splitTwoLineTitle(rawTitle);
  const prose = parseChapterProse(proseChunk);

  let subtitle: string | undefined;
  let note = prose.note;
  const columns: WebsiteColumn[] = [];
  const findings: WebsiteFinding[] = [];
  const comparisons: WebsiteComparisonGroup[] = [];

  for (const block of subBlocks) {
    const [headingLine = "", ...restLines] = block.split("\n");
    const subHeading = headingLine.replace(/^####\s+/, "").trim();
    const subContent = restLines.join("\n").trim();

    if (/^Subt[ií]tulo:/i.test(subHeading)) {
      subtitle = subHeading.replace(/^Subt[ií]tulo:\s*/i, "").trim();
      if (subContent) prose.introParagraphs.push(subContent);
    } else if (/^Coluna:/i.test(subHeading)) {
      columns.push(parseColumnSubBlock(subHeading, subContent, studyId));
    } else if (/^Cart[aã]o:/i.test(subHeading)) {
      findings.push(parseFindingSubBlock(subHeading, subContent, studyId));
    } else if (/^Compara[cç][aã]o:/i.test(subHeading)) {
      const parsed = parseComparisonSubBlock(subHeading, subContent);
      comparisons.push(parsed.group);
      if (parsed.note) note = parsed.note;
    }
  }

  return {
    id,
    sectionId: `${studyId}-${id}`,
    stepLabel,
    eyebrow,
    titleLead,
    ...(titleMuted ? { titleMuted } : {}),
    ...(subtitle ? { subtitle } : {}),
    introParagraphs: prose.introParagraphs,
    ...(prose.quote ? { quote: prose.quote } : {}),
    closingParagraphs: prose.closingParagraphs,
    ...(columns.length > 0 ? { columns } : {}),
    ...(findings.length > 0 ? { findings } : {}),
    ...(comparisons.length > 0 ? { comparisons } : {}),
    ...(note ? { note } : {}),
    ...(prose.figure ? { figure: prose.figure } : {}),
  };
}
