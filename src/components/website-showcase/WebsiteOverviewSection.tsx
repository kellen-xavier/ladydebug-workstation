import { MarkdownContent } from "../shared/MarkdownContent";
import { ShotTrigger } from "./ShotTrigger";
import type { WebsiteShowcaseCopy, WebsiteShowcaseData } from "./websiteShowcaseTypes";

export function WebsiteOverviewSection({
  study,
  copy,
  onOpenShot,
}: {
  study: WebsiteShowcaseData;
  copy: WebsiteShowcaseCopy;
  onOpenShot: (shotSrc: string, trigger: HTMLButtonElement) => void;
}) {
  return (
    <>
      <section className="ws-summary-band" id={study.summarySectionId}>
        <div className="ws-summary ws-observe">
          <small>{copy.summaryLabel}</small>
          <dl>
            {study.summary.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {study.scope && study.scope.stats.length > 0 && (
        <section className="ws-band ws-numbers">
          {study.scope.eyebrow && <small>{study.scope.eyebrow}</small>}
          {study.scope.heading && <h2 className="ws-observe">{study.scope.heading}</h2>}
          <div className="ws-stats ws-observe">
            {study.scope.stats.map((stat, index) => (
              <div key={stat.label} style={{ ["--i" as string]: index }}>
                <b data-final={stat.value}>{stat.value}</b>
                {stat.label}
                {stat.detail && <span>{stat.detail}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {study.stage && (
        <figure className="ws-stage" data-ws-stage>
          <div className="ws-devices">
            <ShotTrigger
              shot={study.stage.desktop}
              zoomPrefix={copy.zoomPrefix}
              className="ws-shot ws-shot--home"
              onOpenShot={onOpenShot}
            />
            {study.stage.mobile && (
              <ShotTrigger
                shot={study.stage.mobile}
                zoomPrefix={copy.zoomPrefix}
                className="ws-shot ws-shot--mobile"
                onOpenShot={onOpenShot}
              />
            )}
          </div>
        </figure>
      )}

      {study.leadParagraphs.length > 0 && (
        <section className="ws-lead">
          {study.leadParagraphs.map((paragraph) => (
            <div key={paragraph} className="ws-lead-item ws-observe">
              <MarkdownContent>{paragraph}</MarkdownContent>
            </div>
          ))}
        </section>
      )}

      {study.chapters.length > 1 && (
        <section className="ws-band ws-process">
          <small>{study.processLabel}</small>
          <h2>{study.processHeading}</h2>
          <nav className="ws-steps ws-observe" aria-label={study.processLabel}>
            {study.chapters.map((chapter) => (
              <a key={chapter.sectionId} href={`#${chapter.sectionId}`}>
                {chapter.stepLabel}
              </a>
            ))}
          </nav>
        </section>
      )}
    </>
  );
}
