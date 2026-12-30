import type { CaseNextItem } from "../case-study/caseStudyTypes";
import { isProjectArtKind, type ProjectArtKind } from "../projects/ProjectArt";
import type {
  WebsiteDocument,
  WebsiteShowcaseCopy,
  WebsiteShowcaseData,
} from "./websiteShowcaseTypes";

export type ShowcaseViewConfig = {
  backHref: string;
  backLabel?: string;
  copy: WebsiteShowcaseCopy;
  next?: CaseNextItem;
  art?: ProjectArtKind;
  tint?: string;
};

export function buildWebsiteShowcase(
  document: WebsiteDocument,
  config: ShowcaseViewConfig,
): WebsiteShowcaseData {
  const { copy, backHref, backLabel, next, art, tint } = config;
  const { artName, ...content } = document;

  return {
    ...content,
    template: "website",
    backHref,
    backLabel: backLabel ?? copy.backToProjectsLabel,
    summarySectionId: `${document.id}-resumo`,
    art: isProjectArtKind(artName) ? artName : art,
    tint: document.tint || tint,
    processLabel: document.processLabel || copy.processLabel,
    processHeading: document.processHeading || copy.processHeading,
    rolesHeading: document.rolesHeading || copy.rolesHeading,
    timelineHeading: document.timelineHeading || copy.timelineHeading,
    next,
  };
}
