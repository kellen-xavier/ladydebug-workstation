import type { CaseAction } from "../case-study/caseStudyTypes";
import {
  isExternalHref,
  parseMarkdownImage,
  parseMarkdownLink,
  scopeInternalAnchor,
  unwrapHref,
} from "./markdownPrimitives";
import type {
  WebsiteColumn,
  WebsiteComparisonGroup,
  WebsiteFinding,
  WebsiteShot,
} from "./websiteShowcaseTypes";

const COLUMN_LINK_PATTERN = /^-\s*link:\s*(.+?)\s*\|\s*(\S+)\s*$/i;
const FINDING_DEST_PATTERN = /^-\s*destino:\s*(\S+)\s*$/i;
const COMPARISON_HEADING_PATTERN = /^Compara[cç][aã]o:\s*(.*?)\s*(?:\[(wide|equal)\])?\s*$/i;

function parseColumnAction(line: string, studyId: string): CaseAction | undefined {
  const itemMatch = line.match(COLUMN_LINK_PATTERN);
  if (itemMatch?.[1] && itemMatch[2]) {
    const href = scopeInternalAnchor(unwrapHref(itemMatch[2]), studyId);
    return { label: itemMatch[1].trim(), href, external: isExternalHref(href) };
  }
  const link = parseMarkdownLink(line);
  if (!link) return undefined;
  const href = scopeInternalAnchor(link.href, studyId);
  return { label: link.label, href, external: isExternalHref(href) };
}

function parseFindingHref(line: string, studyId: string): string | undefined {
  const itemMatch = line.match(FINDING_DEST_PATTERN);
  if (itemMatch?.[1]) {
    return scopeInternalAnchor(unwrapHref(itemMatch[1]), studyId);
  }
  const link = parseMarkdownLink(line);
  return link ? scopeInternalAnchor(link.href, studyId) : undefined;
}

export function parseColumnSubBlock(
  heading: string,
  content: string,
  studyId: string,
): WebsiteColumn {
  const title = heading.replace(/^Coluna:\s*/i, "").trim();
  const lines = content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const link = parseColumnAction(lines.at(-1) ?? "", studyId);
  if (link) lines.pop();

  return { title, body: lines.join("\n"), ...(link ? { link } : {}) };
}

export function parseFindingSubBlock(
  heading: string,
  content: string,
  studyId: string,
): WebsiteFinding {
  const title = heading.replace(/^Cart[aã]o:\s*/i, "").trim();
  const bodyLines: string[] = [];
  let href = "#";

  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;
    const parsedHref = href === "#" ? parseFindingHref(line, studyId) : undefined;
    if (parsedHref) {
      href = parsedHref;
    } else {
      bodyLines.push(line);
    }
  }

  return { title, body: bodyLines.join("\n"), href, external: isExternalHref(href) };
}

export function parseComparisonSubBlock(
  heading: string,
  content: string,
): { group: WebsiteComparisonGroup; note?: string } {
  const match = heading.match(COMPARISON_HEADING_PATTERN);
  const title = (match?.[1] ?? heading).trim();
  const layout: "wide" | "equal" = match?.[2]?.toLowerCase() === "equal" ? "equal" : "wide";

  const shots: WebsiteShot[] = [];
  const textLines: string[] = [];
  let note: string | undefined;

  for (const rawLine of content.split("\n")) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("- ")) {
      const shot = parseMarkdownImage(trimmed.slice(2));
      if (shot) shots.push(shot);
    } else if (/^Nota:\s*/i.test(trimmed)) {
      note = trimmed.replace(/^Nota:\s*/i, "").trim();
    } else {
      textLines.push(trimmed);
    }
  }

  return { group: { title, body: textLines.join("\n"), layout, shots }, note };
}
