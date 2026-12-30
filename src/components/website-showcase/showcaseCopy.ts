import websiteShowcaseCopySource from "../../content/website-showcase.md" with { type: "text" };
import { frontmatter } from "../shared/contentFormat";
import type { WebsiteShowcaseCopy } from "./websiteShowcaseTypes";

const REQUIRED_COPY_KEYS: readonly (keyof WebsiteShowcaseCopy)[] = [
  "backToProjectsLabel",
  "backToWorkLabel",
  "summaryLabel",
  "downAriaLabel",
  "processLabel",
  "processHeading",
  "rolesHeading",
  "timelineHeading",
  "nextProjectLabel",
  "nextWorkLabel",
  "themeLightLabel",
  "themeDarkLabel",
  "galleryAriaLabel",
  "galleryPrevLabel",
  "galleryNextLabel",
  "galleryZoomLabel",
  "galleryCloseLabel",
  "zoomPrefix",
];

export function parseWebsiteShowcaseCopy(source: string): WebsiteShowcaseCopy {
  const { meta } = frontmatter(source);
  const copy: Record<string, string> = {};

  for (const key of REQUIRED_COPY_KEYS) {
    const value = meta[key];
    if (!value) {
      throw new Error(`Missing website showcase copy key: ${key}`);
    }
    copy[key] = value;
  }

  return copy as WebsiteShowcaseCopy;
}

export const WEBSITE_SHOWCASE_COPY: Readonly<WebsiteShowcaseCopy> = Object.freeze(
  parseWebsiteShowcaseCopy(websiteShowcaseCopySource),
);
