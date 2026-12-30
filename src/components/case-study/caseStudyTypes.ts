import type { ProjectArtKind } from "../projects/ProjectArt";

export type CaseAction = {
  label: string;
  href: string;
  external?: boolean;
};

export type CaseOverviewItem = {
  label: string;
  value: string;
};

export type CaseMetric = {
  value: string;
  label: string;
};

export type CaseFlowStep = {
  title: string;
  detail: string;
};

export type CaseDemo = {
  id: string;
  triggerLabel: string;
  summary: string;
  paragraphs: string[];
};

export type CasePanel = {
  summary: string;
  body: string;
  defaultOpen?: boolean;
  link?: CaseAction;
};

export type CaseChapter = {
  id: string;
  tocLabel: string;
  eyebrow: string;
  title: string;
  body: string;
  flow?: CaseFlowStep[];
  demo?: CaseDemo;
  panelsHeading?: string;
  panels?: CasePanel[];
  link?: CaseAction;
};

export type ProjectCaseDetail = {
  category: string;
  titleLead: string;
  titleEmphasis?: string;
  lead: string;
  artworkAlt: string;
  primaryAction: CaseAction;
  secondaryAction?: CaseAction;
  endPrimaryLabel?: string;
  overview: CaseOverviewItem[];
  metrics?: CaseMetric[];
  chapters: CaseChapter[];
  endMeta: string;
};

export type CaseStudyCopy = {
  backToProjectsLabel: string;
  backToWorkLabel: string;
  overviewHeading: string;
  tocAriaLabel: string;
  tocHeading: string;
  nextProjectLabel: string;
  nextWorkLabel: string;
  defaultProjectLabel: string;
  defaultRoleLabel: string;
  defaultDeliveryLabel: string;
  defaultTechLabel: string;
  defaultContextChapterLabel: string;
  defaultApproachChapterLabel: string;
  defaultWorkCategory: string;
  defaultWorkRole: string;
  defaultGithubLabel: string;
  defaultVisitSiteLabel: string;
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
  template?: "case-study";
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
