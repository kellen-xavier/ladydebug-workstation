import { frontmatter } from "../shared/contentFormat";
import type { WebsiteShot } from "./websiteShowcaseTypes";

const MARKDOWN_IMAGE_PATTERN = /^!\[([^\]]*)\]\((?:<([^>]+)>|([^)\s]+))(?:\s+"([^"]*)")?\)$/;
const MARKDOWN_LINK_PATTERN = /^\[([^\]]+)\]\(([^)]+)\)$/;

export function isWebsiteTemplate(source: string): boolean {
  const { meta } = frontmatter(source);
  return meta.template?.toLowerCase() === "website";
}

export function unwrapHref(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("<") && trimmed.endsWith(">")) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function isExternalHref(href: string): boolean {
  return href.startsWith("https://") || href.startsWith("http://");
}

export function scopeInternalAnchor(href: string, studyId: string): string {
  if (!href.startsWith("#")) return href;
  const raw = href.slice(1);
  if (!raw || raw.startsWith(`${studyId}-`)) return href;
  return `#${studyId}-${raw}`;
}

export function parseMarkdownImage(raw: string): WebsiteShot | null {
  const match = raw.trim().match(MARKDOWN_IMAGE_PATTERN);
  if (!match) return null;
  const alt = (match[1] ?? "").trim();
  const src = (match[2] ?? match[3] ?? "").trim();
  if (!src) return null;
  const caption = match[4]?.trim() || undefined;
  return { src, alt, caption };
}

export function parseMarkdownLink(line: string): { label: string; href: string } | null {
  const match = line.trim().match(MARKDOWN_LINK_PATTERN);
  if (!match?.[1] || !match[2]) return null;
  return { label: match[1].trim(), href: unwrapHref(match[2]) };
}

export function parseListItems(block: string): string[] {
  return block
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2).trim());
}

export function splitParagraphs(block: string): string[] {
  return block
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function splitTwoLineTitle(rawTitle: string): { titleLead: string; titleMuted?: string } {
  const [lead = "", muted] = rawTitle.split("|").map((part) => part.trim());
  return { titleLead: lead, titleMuted: muted || undefined };
}
