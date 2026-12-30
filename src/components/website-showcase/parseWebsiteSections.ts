import { keyValue } from "../shared/contentFormat";
import { parseListItems, parseMarkdownImage, unwrapHref } from "./markdownPrimitives";
import type {
  WebsiteBreak,
  WebsiteChapter,
  WebsiteMilestone,
  WebsiteScope,
  WebsiteShot,
  WebsiteStage,
} from "./websiteShowcaseTypes";

export type ShowcaseSectionKind =
  | "cover"
  | "summary"
  | "scope"
  | "stage"
  | "lead"
  | "break"
  | "roles"
  | "timeline"
  | "chapter"
  | "unknown";

const SECTION_MATCHERS: readonly (readonly [
  pattern: RegExp,
  kind: Exclude<ShowcaseSectionKind, "unknown">,
])[] = [
  [/^Capa$/i, "cover"],
  [/^Vis[aã]o geral$/i, "summary"],
  [/^(Escopo|Indicadores)$/i, "scope"],
  [/^Demonstra[cç][aã]o$/i, "stage"],
  [/^Introdu[cç][aã]o$/i, "lead"],
  [/^(Transi[cç][aã]o|Parallax)$/i, "break"],
  [/^Minha atua[cç][aã]o$/i, "roles"],
  [/^Linha do tempo$/i, "timeline"],
  [/^(\d+\s*\/|.*\{#[^}]+\}\s*$)/, "chapter"],
];

export function classifyShowcaseSection(heading: string): ShowcaseSectionKind {
  const normalized = heading.trim();
  const matched = SECTION_MATCHERS.find(([pattern]) => pattern.test(normalized));
  return matched ? matched[1] : "unknown";
}

export function parseKeyValuePairs<T>(
  body: string,
  mapItem: (key: string, value: string) => T,
): T[] {
  return parseListItems(body).map((item) => {
    const { key, value } = keyValue(item);
    return mapItem(key, value);
  });
}

export function parseScopeSection(
  body: string,
  meta: Record<string, string>,
): WebsiteScope | undefined {
  const stats = parseListItems(body)
    .map((item) => item.split("|").map((part) => part.trim()))
    .filter((parts) => parts.length >= 2 && Boolean(parts[0]) && Boolean(parts[1]))
    .map(([value = "", label = "", detail = ""]) => ({ value, label, detail }));

  if (stats.length === 0) return undefined;
  return { eyebrow: meta.scopeLabel ?? "", heading: meta.scopeHeading ?? "", stats };
}

export function parseStageSection(body: string): WebsiteStage | undefined {
  let desktop: WebsiteShot | undefined;
  let mobile: WebsiteShot | undefined;

  for (const item of parseListItems(body)) {
    const { key, value } = keyValue(item);
    const shot = parseMarkdownImage(value);
    if (!shot) continue;
    if (key.toLowerCase() === "desktop") desktop = shot;
    if (key.toLowerCase() === "mobile") mobile = shot;
  }

  return desktop ? { desktop, mobile } : undefined;
}

export function parseBreakSection(body: string): WebsiteBreak {
  let background: string | undefined;
  const photos: WebsiteShot[] = [];
  const phraseLines: string[] = [];

  for (const rawLine of body.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("- ")) {
      const item = line.slice(2).trim();
      const { key, value } = keyValue(item);
      if (/^(fundo|background)$/i.test(key)) {
        background = parseMarkdownImage(value)?.src ?? unwrapHref(value);
        continue;
      }
      const shot = parseMarkdownImage(item);
      if (shot) {
        photos.push(shot);
        continue;
      }
    }

    const standaloneShot = parseMarkdownImage(line);
    if (standaloneShot) {
      photos.push(standaloneShot);
    } else {
      phraseLines.push(line);
    }
  }

  return {
    phrase: phraseLines.length > 0 ? phraseLines.join(" ") : undefined,
    background: background ?? photos[0]?.src,
    photos,
  };
}

export function parseTimelineSection(body: string): WebsiteMilestone[] {
  return parseListItems(body)
    .map((item) => item.split("|").map((part) => part.trim()))
    .filter((parts) => parts.length >= 3 && Boolean(parts[0]) && Boolean(parts[2]))
    .map(([isoDate = "", dateLabel = "", description = "", href]) => ({
      isoDate,
      dateLabel,
      description,
      href: href ? unwrapHref(href) : undefined,
    }));
}

export function collectGalleryShots(
  stage: WebsiteStage | undefined,
  chapters: readonly WebsiteChapter[],
  breakPhotos: readonly WebsiteShot[] = [],
): WebsiteShot[] {
  const seen = new Set<string>();
  const shots: WebsiteShot[] = [];
  const add = (shot: WebsiteShot | undefined) => {
    if (!shot || seen.has(shot.src)) return;
    seen.add(shot.src);
    shots.push(shot);
  };

  add(stage?.desktop);
  add(stage?.mobile);
  for (const photo of breakPhotos) add(photo);
  for (const chapter of chapters) {
    for (const group of chapter.comparisons ?? []) {
      for (const shot of group.shots) add(shot);
    }
    add(chapter.figure);
  }
  return shots;
}
