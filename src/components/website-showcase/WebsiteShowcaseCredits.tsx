import { CaseActionLink } from "../case-study/CaseActionLink";
import { ExternalLink } from "../shared/ExternalLink";
import type { WebsiteShowcaseData } from "./websiteShowcaseTypes";

export function WebsiteShowcaseCredits({ study }: { study: WebsiteShowcaseData }) {
  const hasRoles = study.roles.length > 0;
  const hasTimeline = study.timeline.length > 0;

  return (
    <>
      {(hasRoles || hasTimeline) && (
        <section className="ws-credits">
          <div className={hasRoles && hasTimeline ? "ws-wrap ws-credits-grid" : "ws-wrap"}>
            {hasRoles && (
              <div>
                <h2 className="ws-observe">{study.rolesHeading}</h2>
                {study.roles.map((role, index) => (
                  <div
                    key={role.title}
                    className="ws-role ws-observe"
                    style={{ ["--delay" as string]: `${Math.min(5, index) * 65}ms` }}
                  >
                    <h3>{role.title}</h3>
                    <p>{role.description}</p>
                  </div>
                ))}
              </div>
            )}

            {hasTimeline && (
              <div>
                <h2 className="ws-observe">{study.timelineHeading}</h2>
                <ol className="ws-timeline">
                  {study.timeline.map((milestone, index) => {
                    const inner = (
                      <>
                        <time dateTime={milestone.isoDate}>{milestone.dateLabel}</time>
                        <span>{milestone.description}</span>
                      </>
                    );
                    return (
                      <li
                        key={`${milestone.isoDate}-${milestone.description}`}
                        className="ws-observe"
                        style={{ ["--delay" as string]: `${Math.min(5, index) * 65}ms` }}
                      >
                        {milestone.href ? (
                          <ExternalLink href={milestone.href}>{inner}</ExternalLink>
                        ) : (
                          <div className="ws-timeline-entry">{inner}</div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        </section>
      )}

      <div className="ws-end ws-observe">
        {study.liveAction && (
          <div className="ws-end-actions">
            <CaseActionLink action={study.liveAction} className="ws-btn ws-btn--primary" />
          </div>
        )}
        <p className="ws-end-meta">{study.endMeta}</p>
        <a className="ws-btn" href={study.backHref}>
          {study.backLabel}
        </a>
      </div>
    </>
  );
}
