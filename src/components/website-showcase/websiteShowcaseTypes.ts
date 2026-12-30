import type { CaseAction, CaseNextItem, CaseOverviewItem } from "../case-study/caseStudyTypes";
import type { ProjectArtKind } from "../projects/ProjectArt";

export type WebsiteShowcaseCopy = {
  backToProjectsLabel: string;
  backToWorkLabel: string;
  summaryLabel: string;
  downAriaLabel: string;
  processLabel: string;
  processHeading: string;
  rolesHeading: string;
  timelineHeading: string;
  nextProjectLabel: string;
  nextWorkLabel: string;
  themeLightLabel: string;
  themeDarkLabel: string;
  galleryAriaLabel: string;
  galleryPrevLabel: string;
  galleryNextLabel: string;
  galleryZoomLabel: string;
  galleryCloseLabel: string;
  zoomPrefix: string;
};

export type WebsiteShot = {
  src: string;
  alt: string;
  caption?: string;
};

export type WebsiteScopeStat = {
  value: string;
  label: string;
  detail: string;
};

export type WebsiteScope = {
  eyebrow: string;
  heading: string;
  stats: WebsiteScopeStat[];
};

export type WebsiteStage = {
  desktop: WebsiteShot;
  mobile?: WebsiteShot;
};

export type WebsiteColumn = {
  title: string;
  body: string;
  link?: CaseAction;
};

export type WebsiteFinding = {
  title: string;
  body: string;
  href: string;
  external: boolean;
};

export type WebsiteComparisonGroup = {
  title: string;
  body: string;
  layout: "wide" | "equal";
  shots: WebsiteShot[];
};

export type WebsiteChapter = {
  id: string;
  sectionId: string;
  stepLabel: string;
  eyebrow: string;
  titleLead: string;
  titleMuted?: string;
  subtitle?: string;
  introParagraphs: string[];
  quote?: string;
  closingParagraphs: string[];
  columns?: WebsiteColumn[];
  findings?: WebsiteFinding[];
  comparisons?: WebsiteComparisonGroup[];
  note?: string;
  figure?: WebsiteShot;
};

export type WebsiteRole = {
  title: string;
  description: string;
};

export type WebsiteMilestone = {
  isoDate: string;
  dateLabel: string;
  description: string;
  href?: string;
};

export type WebsiteBreak = {
  phrase?: string;
  background?: string;
  photos: WebsiteShot[];
};

export type WebsiteDocument = {
  id: string;
  category: string;
  titleLead: string;
  titleEmphasis?: string;
  lead: string;
  coverImage?: string;
  artName?: string;
  tint?: string;
  summary: CaseOverviewItem[];
  scope?: WebsiteScope;
  stage?: WebsiteStage;
  leadParagraphs: string[];
  processLabel?: string;
  processHeading?: string;
  breakPhrase?: string;
  breakBanner?: WebsiteBreak;
  chapters: WebsiteChapter[];
  rolesHeading?: string;
  roles: WebsiteRole[];
  timelineHeading?: string;
  timeline: WebsiteMilestone[];
  liveAction?: CaseAction;
  endMeta: string;
  galleryShots: WebsiteShot[];
};

export type WebsiteShowcaseData = {
  template: "website";
  id: string;
  backHref: string;
  backLabel: string;
  summarySectionId: string;
  category: string;
  titleLead: string;
  titleEmphasis?: string;
  lead: string;
  coverImage?: string;
  art?: ProjectArtKind;
  tint?: string;
  summary: CaseOverviewItem[];
  scope?: WebsiteScope;
  stage?: WebsiteStage;
  leadParagraphs: string[];
  processLabel: string;
  processHeading: string;
  breakPhrase?: string;
  breakBanner?: WebsiteBreak;
  chapters: WebsiteChapter[];
  rolesHeading: string;
  roles: WebsiteRole[];
  timelineHeading: string;
  timeline: WebsiteMilestone[];
  liveAction?: CaseAction;
  endMeta: string;
  next?: CaseNextItem;
  galleryShots: WebsiteShot[];
};
