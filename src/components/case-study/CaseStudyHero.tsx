import { ProjectArt } from "../projects/ProjectArt";
import { CaseActionLink } from "./CaseActionLink";
import type { CaseStudyCopy, CaseStudyData } from "./caseStudyTypes";

export function CaseStudyHero({ study, copy }: { study: CaseStudyData; copy: CaseStudyCopy }) {
  return (
    <>
      <div className="case-row">
        <a className="case-back" href={study.backHref}>
          {study.backLabel}
        </a>
      </div>

      <section className="case-hero">
        <div className="case-hero-copy">
          <div className="case-label">{study.category}</div>
          <h1>
            {study.titleLead}
            {study.titleEmphasis ? <em>{study.titleEmphasis}</em> : null}
          </h1>
          <p className="case-lead">{study.lead}</p>
          {(study.primaryAction || study.secondaryAction) && (
            <div className="case-actions">
              {study.primaryAction && (
                <CaseActionLink
                  action={study.primaryAction}
                  className="case-btn case-btn--primary"
                />
              )}
              {study.secondaryAction && (
                <CaseActionLink action={study.secondaryAction} className="case-btn" />
              )}
            </div>
          )}
        </div>

        <div className="case-hero-media">
          {study.art ? (
            <ProjectArt kind={study.art} tint={study.tint} alt={study.artworkAlt} />
          ) : (
            <div className="case-fallback-cover" aria-hidden="true">
              <div className="work-cover-window">
                <small>{study.fallbackStack}</small>
                <strong>{study.fallbackTitle}</strong>
                <span className="work-cover-lines" />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="case-overview" aria-labelledby={`${study.id}-overview-title`}>
        <h2 id={`${study.id}-overview-title`}>{copy.overviewHeading}</h2>
        <dl className="case-overview-list">
          {study.overview.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {study.metrics && study.metrics.length > 0 && (
        <div className="case-metrics">
          {study.metrics.map((metric) => (
            <div key={metric.label}>
              <b>{metric.value}</b>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
