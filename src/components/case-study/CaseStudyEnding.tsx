import { ExternalLink } from "../shared/ExternalLink";
import { CaseActionLink } from "./CaseActionLink";
import type { CaseNextItem, CaseStudyData } from "./caseStudyTypes";

export function CaseStudyEnding({ study }: { study: CaseStudyData }) {
  return (
    <div className="case-end">
      {study.endPrimaryAction && (
        <div className="case-actions">
          <CaseActionLink action={study.endPrimaryAction} className="case-btn case-btn--primary" />
        </div>
      )}
      <p className="case-end-meta">{study.endMeta}</p>
      <a className="case-btn case-end-back" href={study.backHref}>
        {study.backLabel}
      </a>
    </div>
  );
}

export function CaseNextStrip({ next }: { next?: CaseNextItem }) {
  if (!next) return null;
  const content = (
    <div className="wrap case-next-inner">
      <small>{next.eyebrow}</small>
      <h2>{next.title}</h2>
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path d="M3 16H28M17 5L28 16L17 27" />
      </svg>
      <p>{next.description}</p>
    </div>
  );

  if (next.external) {
    return (
      <ExternalLink className="case-next" href={next.href}>
        {content}
      </ExternalLink>
    );
  }

  return (
    <a className="case-next" href={next.href}>
      {content}
    </a>
  );
}
